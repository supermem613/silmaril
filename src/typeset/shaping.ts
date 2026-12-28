import * as hb from "harfbuzzjs";
import { fontData } from "./fontData.js";

const files = { Fraunces: "Fraunces.ttf", "Space Grotesk": "SpaceGrotesk.ttf" } as const;
const faces = new Map<string, hb.Face>();

function faceFor(family: keyof typeof files): hb.Face {
  let face = faces.get(family);
  if (!face) {
    face = new hb.Face(new hb.Blob(fontData(files[family])));
    faces.set(family, face);
  }
  return face;
}

interface FontOptions {
  weight?: number;
  axes?: Record<string, number>;
  kerning?: boolean;
  ligatures?: boolean;
}

export function typeface(family: keyof typeof files, options: FontOptions) {
  const face = faceFor(family);
  const font = new hb.Font(face);
  const axes = face.getAxisInfos();
  if (options.axes && Object.hasOwn(options.axes, "wght")) {
    throw new Error("Use weight: for the wght axis.");
  }
  const variations: Record<string, number> = { ...options.axes, wght: options.weight ?? (family === "Fraunces" ? 540 : 680) };
  if (family === "Fraunces") {
    variations.opsz ??= 96;
  }
  font.setVariations(Object.entries(variations).map(([tag, value]) => {
    if (!Object.hasOwn(axes, tag)) {
      throw new Error(`${family} does not support the ${tag} axis.`);
    }
    const { min, max } = axes[tag];
    if (value < min || value > max) {
      throw new Error(`${tag} must be between ${min} and ${max} for ${family}.`);
    }
    return new hb.Variation(tag, value);
  }));
  const features: hb.Feature[] = [];
  if (options.kerning === false) {
    features.push(new hb.Feature("kern", 0));
  }
  if (options.ligatures === false) {
    features.push(new hb.Feature("liga", 0), new hb.Feature("clig", 0));
  }
  return { font, features, upem: face.upem };
}

type Typeface = ReturnType<typeof typeface>;

function shape({ font, features }: Typeface, text: string) {
  const buffer = new hb.Buffer();
  buffer.addText(text);
  buffer.guessSegmentProperties();
  hb.shape(font, buffer, features);
  const positions = buffer.getGlyphPositions();
  let pen = 0, left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
  const glyphs = buffer.getGlyphInfos().map(({ codepoint: id, cluster }, i) => {
    if (!id) {
      throw new Error(`No glyph for "${String.fromCodePoint(text.codePointAt(cluster) ?? 0xfffd)}". Choose a different font.`);
    }
    const { xOffset, yOffset, xAdvance } = positions[i];
    const x = pen + xOffset, y = -yOffset;
    const ext = font.glyphExtents(id);
    if (ext && ext.width && ext.height) {
      const l = x + ext.xBearing, t = y - ext.yBearing;
      left = Math.min(left, l);
      top = Math.min(top, t);
      right = Math.max(right, l + ext.width);
      bottom = Math.max(bottom, t - ext.height);
    }
    pen += xAdvance;
    return { id, cluster, x, y, advance: xAdvance };
  });
  if (!(right > left && bottom > top)) {
    throw new Error("No visible letter outlines in this line.");
  }
  return { glyphs, left, top, width: right - left, height: bottom - top, advance: pen };
}

function lines(face: Typeface, text: string, available: number) {
  const full = shape(face, text);
  if (full.width <= available) {
    return [full];
  }
  // Break at the space nearest the shaped midpoint. Reshape both sides for contextual forms.
  let split = 0, distance = Infinity;
  for (const glyph of full.glyphs) {
    if (text[glyph.cluster] === " ") {
      const delta = Math.abs(2 * glyph.x + glyph.advance - full.advance);
      if (delta < distance) {
        distance = delta;
        split = glyph.cluster;
      }
    }
  }
  return split ? [shape(face, text.slice(0, split)), shape(face, text.slice(split + 1))] : [full];
}

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
  em: number;
  center?: boolean;
  alignTop?: boolean;
}

export function place(text: string, box: Box, face: Typeface, balance = false) {
  const { font, upem } = face;
  const rows = lines(face, text, balance ? box.width * upem / box.em : Infinity);
  const gap = upem * 0.12;
  const height = rows.reduce((sum, row) => sum + row.height + gap, -gap);
  const width = Math.max(...rows.map(row => row.width));
  const scale = Math.min(box.em / upem, box.height / height, box.width / width);
  let y = box.y + (box.alignTop ? 0 : (box.height - height * scale) / 2);
  return rows.map(row => {
    const x = box.x + (box.center ? (box.width - row.width * scale) / 2 : 0);
    const ink = { x, y, width: row.width * scale, height: row.height * scale };
    const baseline = y - row.top * scale;
    y += (row.height + gap) * scale;
    return { ink, baseline, x: x - row.left * scale, scale, font, glyphs: row.glyphs, accent: false };
  });
}

const round = (value: number) => Number(value.toFixed(4));

export function outlines(rows: ReturnType<typeof place>, ink: string, accent: string): string {
  return rows.map(row => {
    const shapes = row.glyphs.map(({ id, x, y }) => {
      const path = row.font.glyphToPath(id);
      const d = path.replace(/\d+\.\d+/g, value => String(round(Number(value))));
      return d ? `<path transform="translate(${x} ${y}) scale(1 -1)" d="${d}"/>` : "";
    });
    return `<g fill="${row.accent ? accent : ink}" transform="translate(${round(row.x)} ${round(row.baseline)}) scale(${row.scale})">${shapes.join("")}</g>`;
  }).join("");
}
