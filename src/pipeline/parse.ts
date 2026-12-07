import type { BoardIR, SlideIR } from "./types.js";

export function parseBoard(markdown: string, fallbackTitle = "Presentation"): BoardIR {
  const title = parseTitle(markdown) ?? fallbackTitle;
  const type = parseSilmarilType(markdown);
  const footer = parseFooter(markdown);
  const { subtitle, intro } = parsePreamble(markdown, type);
  return {
    id: slugify(title),
    rawMarkdown: markdown,
    title,
    type,
    subtitle,
    ...(intro ? { intro } : {}),
    footer,
    slides: parseSlides(markdown),
  };
}

function leadingFrontmatterEnd(lines: readonly string[]): number {
  if (lines.length < 2) {
    return 0;
  }
  if (!/^---\s*$/.test(lines[0].replace(/^\uFEFF/, ""))) {
    return 0;
  }
  for (let index = 1; index < lines.length; index += 1) {
    if (/^(?:---|\.\.\.)\s*$/.test(lines[index])) {
      return index + 1;
    }
  }
  return 0;
}

function parseSilmarilType(markdown: string): "presentation" | "document" {
  const lines = markdown.split(/\r?\n/);
  const contentStart = leadingFrontmatterEnd(lines);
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
    /^(?:>|[-+*]\s|\d+[.)]\s|#{1,6}\s|```|~~~|<!--|\||!\[)/.test(trimmed)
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
  const contentStart = leadingFrontmatterEnd(lines);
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
  const contentStart = leadingFrontmatterEnd(lines);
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
  const lines = markdown.split(/\r?\n/);
  const contentStart = leadingFrontmatterEnd(lines);
  const headings: Array<{ index: number; title: string }> = [];
  let inFence = false;
  let fenceCharacter: string | null = null;

  for (let index = contentStart; index < lines.length; index += 1) {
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

function parseSlides(markdown: string): SlideIR[] {
  const lines = markdown.split(/\r?\n/);
  return slideRanges(markdown).map((range) => {
    const body = lines.slice(range.bodyStart, range.regionEnd).join("\n").replace(/\n+$/, "");
    const section = parseSectionBlock(body);
    if (section) {
      return {
        id: range.id,
        title: range.title,
        body: "",
        kind: "section",
        ...(section.subtitle ? { subtitle: section.subtitle } : {}),
      };
    }
    return {
      id: range.id,
      title: range.title,
      body,
      kind: "content",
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
  const rawLines = markdown.split(/\r?\n/);
  const lines: string[] = [];
  let inFence = false;
  let fenceCharacter: string | null = null;

  for (const line of rawLines.slice(leadingFrontmatterEnd(rawLines))) {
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
