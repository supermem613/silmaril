import { parse } from "yaml";
import { z } from "zod";
import { defaults, documentArt, ornaments, slideArt } from "./ornaments.js";
import { type Box, outlines, place, typeface } from "./shaping.js";

const text = z.string().trim().min(1).transform(value => value.replace(/\s+/gu, " ").normalize("NFC"))
  .refine(value => !/\p{Cc}/u.test(value), "Remove control characters.");
const paintHint = 'Use a quoted hex color, for example "#FFB347".';
const paint = z.string({ invalid_type_error: paintHint }).regex(/^#[\da-f]{6}$/i, paintHint);
const schema = z.object({
  style: z.enum(["title", "section", "subsection", "fullscreen", "editorial", "poster", "folio", "plain"]).default("editorial"),
  target: z.literal("heading").optional(),
  text: text.optional(),
  subtitle: text.optional(),
  number: z.union([text, z.number().finite().transform(String)]).optional(),
  ornament: z.enum(ornaments).optional(),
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

export function typeset(source: string, heading?: string) {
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
  if (subtitle) {
    const sub = { x: 80, y: last.y + last.height + subtitleGap, width: 690, height: subtitleHeight, em: 32, alignTop: true };
    rows.push(...place(subtitle, sub, typeface("Space Grotesk", { weight: 450, kerning: spec.kerning, ligatures: spec.ligatures })));
  }
  if (number) {
    const numberBox = style === "section"
      ? { x: 82, y: 155, width: 285, height: 311, em: 310 }
      : { x: 84, y: 160, width: 154, height: 56, em: 48 };
    const [label] = place(number, numberBox, face);
    label.accent = true;
    rows.unshift(label);
  }

  const width = style === "plain" ? Math.ceil(Math.max(...rows.map(row => row.ink.width)) + 2 * box.x) : 1200;
  const height = style === "plain" ? Math.ceil(last.y + last.height + box.y) : style === "folio" ? 212 : 675;
  const ink = spec.color ?? "currentColor", accent = spec.accent ?? "var(--accent, currentColor)";
  const art = isSlide(style)
    ? slideArt(style, spec.ornament ?? defaults[style], accent, rows[0].ink.y, number ? rows[0].ink.width : 0)
    : documentArt(style, ink, accent);
  const label = [number, title, subtitle].filter(Boolean).join(" - ")
    .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${label}">`
    + `<title>${label}</title>${art}${outlines(rows, ink, accent)}</svg>`;
  return { svg, style, slide: isSlide(style), fromHeading: spec.target === "heading" };
}
