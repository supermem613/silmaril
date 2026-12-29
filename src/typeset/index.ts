import { parse } from "yaml";
import { z } from "zod";
import { defaults, documentArt, ornaments, slideArt } from "./ornaments.js";
import { type Box, outlines, place, typeface } from "./shaping.js";
import { textureMask, textures } from "./textures.js";

const text = z.string().trim().min(1).transform(value => value.replace(/\s+/gu, " ").normalize("NFC"))
  .refine(value => !/\p{Cc}/u.test(value), "Remove control characters.");
const inks = {
  galena: "#374254", sodalite: "#3649A0", turquoise: "#007E80", opal: "#37397D",
  garnet: "#8B233F", jade: "#147761", citrine: "#D3990D", lapis: "#284BB6",
  tanzanite: "#5E54AD", carnelian: "#B75A3D", graphite: "#262623", malachite: "#08765B",
  obsidian: "#201D29", azurite: "#2574B9", ochre: "#C67C12", serpentine: "#337962",
  amethyst: "#7450B4", rhodonite: "#D33969", cinnabar: "#D54826", jasper: "#A43A26",
  carbon: "#252931", indigo: "#304D9E", teal: "#007E80", vermilion: "#CB4425", plum: "#86395F",
};
const paintHint = 'Use a named ink such as jade or a quoted hex color such as "#FFB347".';
const paint = z.string({ invalid_type_error: paintHint })
  .transform(value => Object.hasOwn(inks, value) ? inks[value as keyof typeof inks] : value)
  .pipe(z.string().regex(/^#[\da-f]{6}$/i, paintHint));
const texture = z.preprocess(value => typeof value === "string" ? { kind: value } : value, z.object({
  kind: z.enum(textures),
  apply: z.enum(["title", "ornament", "both"]).default("both"),
  // The original 1200 x 675 proofs cover 60% through 200% mark size.
  scale: z.number().finite().min(.6).max(2).default(1),
}).strict());
const schema = z.object({
  style: z.enum(["title", "section", "subsection", "fullscreen", "editorial", "poster", "folio", "plain"]).default("editorial"),
  target: z.literal("heading").optional(),
  text: text.optional(),
  subtitle: text.optional(),
  number: z.union([text, z.number().finite().transform(String)]).optional(),
  ornament: z.enum(ornaments).optional(),
  texture: texture.optional(),
  color: paint.optional(),
  accent: paint.optional(),
  font: z.enum(["Fraunces", "Space Grotesk"]).optional(),
  weight: z.number().finite().optional(),
  axes: z.record(z.number().finite()).optional(),
  fit: z.enum(["single", "balance"]).optional(),
  kerning: z.boolean().optional(),
  ligatures: z.boolean().optional(),
}).strict();
type Style = z.infer<typeof schema>["style"];

const boxes: Record<Style, Box> = {
  title: { x: 78, y: 95, width: 690, height: 485, em: 155 },
  // The wave reaches y=495. Keep the ink above it even with stacked accents.
  section: { x: 82, y: 139, width: 1036, height: 343, em: 143 },
  subsection: { x: 84, y: 250, width: 1032, height: 220, em: 86 },
  fullscreen: { x: 66, y: 54, width: 1068, height: 567, em: Infinity, center: true },
  editorial: { x: 76, y: 100, width: 695, height: 475, em: 158 },
  poster: { x: 70, y: 116, width: 1060, height: 446, em: 244, center: true },
  folio: { x: 157, y: 30, width: 983, height: 143, em: 108 },
  plain: { x: 16, y: 16, width: 1168, height: 460, em: 206, alignTop: true },
};

function isSlide(style: Style): style is keyof typeof defaults {
  return Object.hasOwn(defaults, style);
}

export function typeset(source: string, heading?: string, nextScope?: () => string) {
  const result = schema.safeParse(parse(source, { maxAliasCount: 0 }));
  if (!result.success) {
    const issue = result.error.issues[0];
    throw new Error(`${issue.path.join(".") || "typeset"}: ${issue.message}`);
  }
  const spec = result.data;
  const { style, number, subtitle } = spec;
  if (spec.target === "heading" && (!heading || spec.text !== undefined)) {
    throw new Error("Use target: heading immediately after a ## heading, without text:.");
  }
  const title = spec.target === "heading" ? text.parse(heading) : spec.text;
  if (!title) {
    throw new Error("Supply text: or target: heading.");
  }
  if (subtitle && style !== "title") {
    throw new Error("Use subtitle: with style: title.");
  }
  if (number && style !== "section" && style !== "subsection") {
    throw new Error("Use number: with section or subsection.");
  }
  if (spec.ornament && !isSlide(style)) {
    throw new Error("Use ornament: with a presentation style.");
  }
  const family = spec.font ?? (style === "subsection" || style === "poster" ? "Space Grotesk" : "Fraunces");
  const face = typeface(family, spec);
  const box = { ...boxes[style] };
  if (style === "section" && number) {
    box.x += 366;
    box.width -= 366;
  }
  const subtitleGap = 48, subtitleHeight = 58;
  if (subtitle) {
    box.height -= subtitleGap + subtitleHeight;
  }
  const fit = spec.fit ?? (["folio", "plain", "fullscreen"].includes(style) ? "single" : "balance");
  const rows = place(title, box, face, fit === "balance");
  const last = rows[rows.length - 1].ink;
  for (const [index, row] of rows.entries()) {
    row.accent = (style === "fullscreen" && spec.color === undefined)
      || (index > 0 && ["title", "editorial", "poster", "plain"].includes(style));
  }
  const ink = spec.color ?? "currentColor", accent = spec.accent ?? "var(--accent, currentColor)";
  let caption = "";
  if (subtitle) {
    const sub = { x: 80, y: last.y + last.height + subtitleGap, width: 690, height: subtitleHeight, em: 32, alignTop: true };
    const subFace = typeface("Space Grotesk", { weight: 450, kerning: spec.kerning, ligatures: spec.ligatures });
    caption = outlines(place(subtitle, sub, subFace), ink, accent);
  }
  let prefix = "", numberWidth = 0;
  if (number) {
    const numberBox = style === "section"
      ? { x: 82, y: 155, width: 285, height: 311, em: 310 }
      : { x: 84, y: 160, width: 154, height: 56, em: 48 };
    const [label] = place(number, numberBox, face);
    label.accent = true;
    prefix = outlines([label], ink, accent);
    numberWidth = label.ink.width;
  }

  const width = style === "plain" ? Math.ceil(Math.max(...rows.map(row => row.ink.width)) + 2 * box.x) : 1200;
  const height = style === "plain" ? Math.ceil(last.y + last.height + box.y) : style === "folio" ? 212 : 675;
  let art = isSlide(style)
    ? slideArt(style, spec.ornament ?? defaults[style], accent, rows[0].ink.y, numberWidth)
    : documentArt(style, ink, accent);
  const finish = spec.texture;
  let defs = "";
  let lettering = outlines(rows, ink, accent);
  if (finish && finish.kind !== "flat-color") {
    if (finish.apply === "ornament" && !art) {
      throw new Error("texture.apply: Choose a visible ornament or apply the texture to the title.");
    }
    const id = `typeset-${nextScope?.() ?? "single"}`;
    defs = textureMask(id, finish.kind, finish.scale, width, height);
    const mask = (content: string) => `<g mask="url(#${id})">${content}</g>`;
    if (finish.apply !== "title" && art) {
      art = mask(art);
    }
    if (finish.apply !== "ornament") {
      lettering = mask(lettering);
    }
  }
  const label = [number, title, subtitle].filter(Boolean).join(" - ")
    .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${label}">`
    + `<title>${label}</title>${defs}${art}${prefix}${lettering}${caption}</svg>`;
  return { svg, style, slide: isSlide(style), fromHeading: spec.target === "heading" };
}
