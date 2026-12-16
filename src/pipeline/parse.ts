import { parse as parseYaml } from "yaml";
import type { BoardIR, PresentationTheme, SlideIR } from "./types.js";

export interface FrontmatterData {
  readonly theme?: PresentationTheme;
  readonly title?: string;
  readonly subtitle?: string;
  readonly assets?: readonly string[];
  readonly footer?: {
    readonly left?: string;
    readonly right?: string;
  };
}

function asNonEmptyString(value: unknown): string | undefined {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  }
  return undefined;
}

const FRONTMATTER_OPEN_RE = /^---[ \t]*$/;
const FRONTMATTER_CLOSE_RE = /^(?:---|\.\.\.)[ \t]*$/;

export function parseFrontmatter(markdown: string): { frontmatter: FrontmatterData; bodyStartLine: number } {
  const lines = markdown.split(/\r?\n/);
  if (lines.length < 2 || !FRONTMATTER_OPEN_RE.test(lines[0].replace(/^\uFEFF/, ""))) {
    return { frontmatter: {}, bodyStartLine: 0 };
  }

  let endIndex = -1;
  for (let index = 1; index < lines.length; index += 1) {
    if (FRONTMATTER_CLOSE_RE.test(lines[index])) {
      endIndex = index;
      break;
    }
  }
  if (endIndex === -1) {
    return { frontmatter: {}, bodyStartLine: 0 };
  }

  const yamlSource = lines.slice(1, endIndex).join("\n");
  let parsed: unknown;
  try {
    parsed = parseYaml(yamlSource);
  } catch (error) {
    throw new Error(
      `Invalid YAML frontmatter: ${error instanceof Error ? error.message : String(error)}`,
      { cause: error },
    );
  }

  if (parsed === null || parsed === undefined) {
    return { frontmatter: {}, bodyStartLine: endIndex + 1 };
  }
  if (typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Invalid YAML frontmatter: expected a key-value mapping.");
  }

  const record = parsed as Record<string, unknown>;
  const lookup = new Map<string, unknown>();
  for (const [key, value] of Object.entries(record)) {
    lookup.set(key.toLowerCase(), value);
  }

  let theme: PresentationTheme | undefined;
  const rawTheme = asNonEmptyString(lookup.get("theme"));
  if (rawTheme) {
    const normalized = rawTheme.toLowerCase();
    if (normalized === "dark" || normalized === "light") {
      theme = normalized;
    }
  }

  const title = asNonEmptyString(lookup.get("title"));
  const subtitle = asNonEmptyString(lookup.get("subtitle"));

  const assets: string[] = [];
  const rawAssets = lookup.get("assets");
  if (typeof rawAssets === "string") {
    const cleaned = asNonEmptyString(rawAssets);
    if (cleaned) {
      assets.push(cleaned);
    }
  } else if (Array.isArray(rawAssets)) {
    for (const item of rawAssets) {
      const cleaned = asNonEmptyString(item);
      if (cleaned) {
        assets.push(cleaned);
      }
    }
  }

  const footer: { left?: string; right?: string } = {};
  const rawFooter = lookup.get("footer");
  if (rawFooter && typeof rawFooter === "object" && !Array.isArray(rawFooter)) {
    const footerRecord = rawFooter as Record<string, unknown>;
    const left = asNonEmptyString(footerRecord.left);
    const right = asNonEmptyString(footerRecord.right);
    if (left) {
      footer.left = left;
    }
    if (right) {
      footer.right = right;
    }
  }
  const footerLeft = asNonEmptyString(lookup.get("footer-left"));
  const footerRight = asNonEmptyString(lookup.get("footer-right"));
  if (footerLeft) {
    footer.left = footerLeft;
  }
  if (footerRight) {
    footer.right = footerRight;
  }

  return {
    frontmatter: {
      ...(theme ? { theme } : {}),
      ...(title ? { title } : {}),
      ...(subtitle ? { subtitle } : {}),
      ...(assets.length > 0 ? { assets } : {}),
      ...(footer.left || footer.right ? { footer } : {}),
    },
    bodyStartLine: endIndex + 1,
  };
}

export function parseBoard(markdown: string, fallbackTitle = "Presentation"): BoardIR {
  const { frontmatter, bodyStartLine } = parseFrontmatter(markdown);
  const bodyMarkdown = bodyStartLine > 0 ? markdown.split(/\r?\n/).slice(bodyStartLine).join("\n") : markdown;
  const title = parseTitle(bodyMarkdown) ?? frontmatter.title ?? fallbackTitle;
  const type = parseSilmarilType(bodyMarkdown);
  const blockFooter = parseFooter(bodyMarkdown);
  const mergedFooter = (blockFooter || frontmatter.footer)
    ? {
      left: blockFooter?.left ?? frontmatter.footer?.left,
      right: blockFooter?.right ?? frontmatter.footer?.right,
    }
    : undefined;
  const { subtitle: preambleSubtitle, intro } = parsePreamble(bodyMarkdown, type);
  const subtitle = preambleSubtitle ?? frontmatter.subtitle;

  return {
    id: slugify(title),
    rawMarkdown: markdown,
    title,
    type,
    subtitle,
    ...(intro ? { intro } : {}),
    ...(frontmatter.theme ? { theme: frontmatter.theme } : {}),
    ...(frontmatter.assets ? { assets: [...frontmatter.assets] } : {}),
    footer: mergedFooter,
    slides: parseSlides(markdown),
  };
}

function parseSilmarilType(markdown: string): "presentation" | "document" {
  const lines = markdown.split(/\r?\n/);
  const contentStart = 0;
  let slideIndex = lines.length;
  let inFence = false;
  let fenceCharacter: string | null = null;

  for (let index = contentStart; index < lines.length; index += 1) {
    const fence = lines[index].trim().match(/^(`{3,}|~{3,})/);
    if (fence) {
      const character = fence[1][0];
      if (!inFence) {
        inFence = true;
        fenceCharacter = character;
      } else if (fenceCharacter === character) {
        inFence = false;
        fenceCharacter = null;
      }
      continue;
    }
    if (inFence) {
      continue;
    }
    if (/^##\s+/.test(lines[index])) {
      slideIndex = index;
      break;
    }
  }

  let found: "presentation" | "document" | undefined;
  inFence = false;
  fenceCharacter = null;

  for (let index = contentStart; index < slideIndex; index += 1) {
    const fence = lines[index].trim().match(/^(`{3,}|~{3,})/);
    if (fence) {
      const character = fence[1][0];
      if (!inFence) {
        inFence = true;
        fenceCharacter = character;
      } else if (fenceCharacter === character) {
        inFence = false;
        fenceCharacter = null;
      }
      continue;
    }
    if (inFence) {
      continue;
    }

    const opening = lines[index].trim().match(/^:::silmaril(?:\s+(.*))?\s*$/);
    if (!opening) {
      continue;
    }
    if (found) {
      throw new Error("duplicate silmaril directive");
    }

    const requestedType = (opening[1] ?? "").trim();
    if (!requestedType) {
      throw new Error("silmaril type is required");
    }
    if (requestedType !== "presentation" && requestedType !== "document") {
      throw new Error(`unknown silmaril type: ${requestedType}`);
    }

    let closingIndex = -1;
    for (let closingCandidate = index + 1; closingCandidate < slideIndex; closingCandidate += 1) {
      if (/^:::\s*$/.test(lines[closingCandidate].trim())) {
        closingIndex = closingCandidate;
        break;
      }
    }
    if (closingIndex === -1) {
      throw new Error(`unterminated silmaril ${requestedType} directive`);
    }
    const directiveBody = lines.slice(index + 1, closingIndex).filter((line) => line.trim() !== "");
    if (directiveBody.length > 0) {
      throw new Error(`silmaril ${requestedType} directive must be empty`);
    }
    found = requestedType;
  }

  return found ?? "presentation";
}

function parseTitle(markdown: string): string | null {
  for (const line of linesOutsideFences(markdown)) {
    const match = line.match(/^#\s+(.*)$/);
    if (match) {
      return match[1].trim();
    }
  }
  return null;
}

function isSubtitleBlockStarter(rawLine: string): boolean {
  const trimmed = rawLine.trim();
  return (
    /^(?:>|[-+*]\s|\d+[.)]\s|#{1,6}\s|```|~~~|<!--|\||!\[|\[[^\]]+\]:\s)/.test(trimmed)
    || /^:::\S*/.test(trimmed)
    || /^ {4}\S/.test(rawLine)
    || /^(?:[*_-]\s*){3,}$/.test(trimmed)
  );
}

function trimBlankLines(lines: readonly string[]): string[] {
  let start = 0;
  let end = lines.length;
  while (start < end && lines[start].trim() === "") {
    start += 1;
  }
  while (end > start && lines[end - 1].trim() === "") {
    end -= 1;
  }
  return lines.slice(start, end);
}

function parsePreamble(
  markdown: string,
  type: "presentation" | "document",
): { subtitle?: string; intro?: string } {
  const lines = markdown.split(/\r?\n/);
  const contentStart = 0;
  let titleIndex = -1;
  let slideIndex = lines.length;
  let inFence = false;
  let fenceCharacter: string | null = null;

  for (let index = contentStart; index < lines.length; index += 1) {
    const fence = lines[index].trim().match(/^(`{3,}|~{3,})/);
    if (fence) {
      const character = fence[1][0];
      if (!inFence) {
        inFence = true;
        fenceCharacter = character;
      } else if (fenceCharacter === character) {
        inFence = false;
        fenceCharacter = null;
      }
      continue;
    }
    if (inFence) {
      continue;
    }
    if (/^##\s+/.test(lines[index])) {
      slideIndex = index;
      break;
    }
    if (titleIndex === -1 && /^#\s+/.test(lines[index])) {
      titleIndex = index;
    }
  }

  if (titleIndex === -1) {
    if (type !== "document") {
      return {};
    }
    const cleaned = trimBlankLines(stripDirectiveBlocks(lines.slice(contentStart, slideIndex)));
    return cleaned.length > 0 ? { intro: cleaned.join("\n") } : {};
  }

  const afterTitle = lines.slice(titleIndex + 1, slideIndex);
  let start = 0;
  while (start < afterTitle.length && afterTitle[start].trim() === "") {
    start += 1;
  }

  let subtitle: string | undefined;
  let remainingStart = start;

  if (start < afterTitle.length && !isSubtitleBlockStarter(afterTitle[start])) {
    const paragraph: string[] = [afterTitle[start]];
    let index = start + 1;
    for (; index < afterTitle.length; index += 1) {
      const line = afterTitle[index];
      if (line.trim() === "" || isSubtitleBlockStarter(line)) {
        break;
      }
      paragraph.push(line);
    }
    subtitle = paragraph.join("\n").trim() || undefined;
    remainingStart = index;
  }

  if (type !== "document") {
    return { subtitle };
  }

  const cleaned = trimBlankLines(stripDirectiveBlocks(afterTitle.slice(remainingStart)));
  const intro = cleaned.length > 0 ? cleaned.join("\n") : undefined;
  return { subtitle, intro };
}

function stripDirectiveBlocks(lines: readonly string[]): string[] {
  const cleaned: string[] = [];
  let inFooter = false;
  let inSilmaril = false;
  let inFence = false;
  let fenceCharacter: string | null = null;
  for (const line of lines) {
    const fence = line.trim().match(/^(`{3,}|~{3,})/);
    if (fence) {
      const character = fence[1][0];
      if (!inFence) {
        inFence = true;
        fenceCharacter = character;
      } else if (fenceCharacter === character) {
        inFence = false;
        fenceCharacter = null;
      }
      cleaned.push(line);
      continue;
    }
    if (inFence) {
      cleaned.push(line);
      continue;
    }
    if (/^:::silmaril(?:\s+.*)?\s*$/.test(line.trim())) {
      inSilmaril = true;
      continue;
    }
    if (inSilmaril && /^:::\s*$/.test(line.trim())) {
      inSilmaril = false;
      continue;
    }
    if (/^:::footer\s+(left|right)\s*$/.test(line.trim())) {
      inFooter = true;
      continue;
    }
    if (inFooter && /^:::\s*$/.test(line.trim())) {
      inFooter = false;
      continue;
    }
    if (!inFooter && !inSilmaril) {
      cleaned.push(line);
    }
  }
  return cleaned;
}

function parseFooter(markdown: string): BoardIR["footer"] {
  const lines = markdown.split(/\r?\n/);
  const contentStart = 0;
  let titleIndex = -1;
  let slideIndex = lines.length;
  let inFence = false;
  let fenceCharacter: string | null = null;

  for (let index = contentStart; index < lines.length; index += 1) {
    const fence = lines[index].trim().match(/^(`{3,}|~{3,})/);
    if (fence) {
      const character = fence[1][0];
      if (!inFence) {
        inFence = true;
        fenceCharacter = character;
      } else if (fenceCharacter === character) {
        inFence = false;
        fenceCharacter = null;
      }
      continue;
    }
    if (inFence) {
      continue;
    }
    if (titleIndex === -1 && /^#\s+/.test(lines[index])) {
      titleIndex = index;
    } else if (titleIndex !== -1 && /^##\s+/.test(lines[index])) {
      slideIndex = index;
      break;
    }
  }
  if (titleIndex === -1) {
    return undefined;
  }

  const footer: { left?: string; right?: string } = {};
  let side: "left" | "right" | undefined;
  const content: string[] = [];
  inFence = false;
  fenceCharacter = null;

  for (let index = titleIndex + 1; index < slideIndex; index += 1) {
    const fence = lines[index].trim().match(/^(`{3,}|~{3,})/);
    if (fence) {
      const character = fence[1][0];
      if (!inFence) {
        inFence = true;
        fenceCharacter = character;
      } else if (fenceCharacter === character) {
        inFence = false;
        fenceCharacter = null;
      }
      continue;
    }
    if (inFence) {
      continue;
    }
    const line = lines[index].trim();
    const opening = line.match(/^:::footer(?:\s+(.*))?\s*$/);
    if (opening) {
      if (side) {
        throw new Error("nested footer blocks are not allowed");
      }
      const requestedSide = (opening[1] ?? "").trim();
      if (requestedSide !== "left" && requestedSide !== "right") {
        throw new Error(`unknown footer side: ${requestedSide || "(missing)"}`);
      }
      if (footer[requestedSide]) {
        throw new Error(`duplicate footer block: ${requestedSide}`);
      }
      side = requestedSide;
      content.length = 0;
      continue;
    }
    if (side && /^:::\s*$/.test(line)) {
      const nonEmpty = content.filter((value) => value.trim() !== "");
      if (nonEmpty.length !== 1) {
        throw new Error(`footer ${side} must contain exactly one non-empty line`);
      }
      footer[side] = nonEmpty[0].trim();
      side = undefined;
      content.length = 0;
      continue;
    }
    if (side) {
      content.push(lines[index]);
    }
  }
  if (side) {
    throw new Error(`unterminated footer block: ${side}`);
  }

  return footer.left || footer.right ? footer : undefined;
}

export interface SlideRange {
  readonly id: string;
  readonly title: string;
  readonly headingIndex: number;
  readonly bodyStart: number;
  readonly contentEnd: number;
  readonly regionEnd: number;
}

// Single source of truth for how markdown splits into slides. Both the parsed
// board and the in-place editor write-back derive slide ids and boundaries from
// here so a slide id always maps back to the same source region.
export function slideRanges(markdown: string): SlideRange[] {
  const { bodyStartLine } = parseFrontmatter(markdown);
  const lines = markdown.split(/\r?\n/);
  const headings: Array<{ index: number; title: string }> = [];
  let inFence = false;
  let fenceCharacter: string | null = null;

  for (let index = bodyStartLine; index < lines.length; index += 1) {
    const line = lines[index];
    const fence = line.trim().match(/^(`{3,}|~{3,})/);
    if (fence) {
      const character = fence[1][0];
      if (!inFence) {
        inFence = true;
        fenceCharacter = character;
      } else if (fenceCharacter === character) {
        inFence = false;
        fenceCharacter = null;
      }
      continue;
    }

    if (inFence) {
      continue;
    }

    const heading = line.match(/^##\s+(.*)$/);
    if (heading) {
      headings.push({ index, title: heading[1].trim() });
    }
  }

  const usedIds = new Map<string, number>();
  return headings.map((heading, order) => {
    const baseId = slugify(heading.title || "slide");
    const count = usedIds.get(baseId) ?? 0;
    usedIds.set(baseId, count + 1);
    const id = count === 0 ? baseId : `${baseId}-${count + 1}`;

    const bodyStart = heading.index + 1;
    const regionEnd = order + 1 < headings.length ? headings[order + 1].index : lines.length;
    let contentEnd = bodyStart;
    for (let index = bodyStart; index < regionEnd; index += 1) {
      if (lines[index].trim() !== "") {
        contentEnd = index + 1;
      }
    }

    return { id, title: heading.title, headingIndex: heading.index, bodyStart, contentEnd, regionEnd };
  });
}

function extractSpeakerNotes(body: string): { body: string; notes?: string } {
  const lines = body.split(/\r?\n/);
  const kept: string[] = [];
  const notesParts: string[] = [];
  let inFence = false;
  let fenceCharacter: string | null = null;
  let inNotes = false;
  let currentNotes: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    const fence = trimmed.match(/^(`{3,}|~{3,})/);
    if (fence) {
      const character = fence[1][0];
      if (!inFence) {
        inFence = true;
        fenceCharacter = character;
      } else if (fenceCharacter === character) {
        inFence = false;
        fenceCharacter = null;
      }
      if (inNotes) {
        currentNotes.push(line);
      } else {
        kept.push(line);
      }
      continue;
    }

    if (inFence) {
      if (inNotes) {
        currentNotes.push(line);
      } else {
        kept.push(line);
      }
      continue;
    }

    if (!inNotes && trimmed === ":::notes") {
      inNotes = true;
      currentNotes = [];
      continue;
    }

    if (inNotes && /^:::\s*$/.test(trimmed)) {
      const text = currentNotes.join("\n").trim();
      if (text) {
        notesParts.push(text);
      }
      inNotes = false;
      currentNotes = [];
      continue;
    }

    if (inNotes) {
      currentNotes.push(line);
    } else {
      kept.push(line);
    }
  }

  if (inNotes) {
    throw new Error("unterminated notes block");
  }

  const cleanedBody = kept.join("\n").replace(/\n+$/, "");
  const notes = notesParts.length > 0 ? notesParts.join("\n\n") : undefined;
  return { body: cleanedBody, ...(notes ? { notes } : {}) };
}

function parseSlides(markdown: string): SlideIR[] {
  const lines = markdown.split(/\r?\n/);
  return slideRanges(markdown).map((range) => {
    const rawBody = lines.slice(range.bodyStart, range.regionEnd).join("\n").replace(/\n+$/, "");
    const { body, notes } = extractSpeakerNotes(rawBody);
    const section = parseSectionBlock(body);
    if (section) {
      return {
        id: range.id,
        title: range.title,
        body: "",
        kind: "section",
        ...(section.subtitle ? { subtitle: section.subtitle } : {}),
        ...(notes ? { notes } : {}),
      };
    }
    return {
      id: range.id,
      title: range.title,
      body,
      kind: "content",
      ...(notes ? { notes } : {}),
    };
  });
}

function parseSectionBlock(body: string): { subtitle?: string } | undefined {
  const lines = body.split(/\r?\n/);
  let opening = -1;
  for (let index = 0; index < lines.length; index += 1) {
    if (lines[index].trim() === "") {
      continue;
    }
    if (lines[index].trim() === ":::section") {
      opening = index;
    }
    break;
  }
  if (opening === -1) {
    return undefined;
  }

  let closing = -1;
  for (let index = opening + 1; index < lines.length; index += 1) {
    if (/^:::\s*$/.test(lines[index].trim())) {
      closing = index;
      break;
    }
  }
  if (closing === -1) {
    throw new Error("unterminated section block");
  }

  const remaining = lines.slice(closing + 1).filter((line) => line.trim() !== "");
  if (remaining.length > 0) {
    throw new Error("section block must be the entire slide body");
  }

  const subtitle = lines
    .slice(opening + 1, closing)
    .join("\n")
    .trim();
  return subtitle ? { subtitle } : {};
}

function linesOutsideFences(markdown: string): string[] {
  const lines: string[] = [];
  let inFence = false;
  let fenceCharacter: string | null = null;

  for (const line of markdown.split(/\r?\n/)) {
    const fence = line.trim().match(/^(`{3,}|~{3,})/);
    if (fence) {
      const character = fence[1][0];
      if (!inFence) {
        inFence = true;
        fenceCharacter = character;
      } else if (fenceCharacter === character) {
        inFence = false;
        fenceCharacter = null;
      }
      continue;
    }

    if (!inFence) {
      lines.push(line);
    }
  }

  return lines;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "presentation";
}
