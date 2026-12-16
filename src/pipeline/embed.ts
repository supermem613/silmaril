import MarkdownIt from "markdown-it";
import { basename, extname, isAbsolute, resolve } from "node:path";
import { createAsyncImageResolver, normalizeImageDataUri, resolveAssetInDirectories, type FetchImageOptions } from "./inline.js";
import { parseFrontmatter } from "./parse.js";

const MARKDOWN_PARSER = new MarkdownIt({ html: false });

export interface EmbeddedReferenceInfo {
  readonly id: string;
  readonly source: string;
  readonly mimeType: string;
  readonly bytes: number;
}

export interface EmbedMarkdownOptions {
  readonly baseDirectory?: string;
  readonly assetDirs?: readonly string[];
  readonly resolveImage?: (source: string) => Promise<string>;
  readonly resolveWikiImage?: (reference: string) => string;
  readonly fetchOptions?: FetchImageOptions;
}

export interface EmbedMarkdownResult {
  readonly markdown: string;
  readonly embeddedCount: number;
  readonly skippedCount: number;
  readonly references: readonly EmbeddedReferenceInfo[];
}

function slugifyRefId(raw: string): string {
  const stem = basename(raw.split("?")[0].split("#")[0], extname(raw.split("?")[0].split("#")[0]));
  const slug = stem
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "img";
}

function allocateRefId(base: string, usedIds: Set<string>): string {
  const normalizedBase = base.toLowerCase();
  if (!usedIds.has(normalizedBase)) {
    usedIds.add(normalizedBase);
    return normalizedBase;
  }
  let counter = 2;
  while (usedIds.has(`${normalizedBase}-${counter}`)) {
    counter += 1;
  }
  const id = `${normalizedBase}-${counter}`;
  usedIds.add(id);
  return id;
}

function parseDataUriMeta(dataUri: string): { mimeType: string; bytes: number } {
  const match = dataUri.match(/^data:([^;]+);base64,([a-z\d+/=]+)$/i);
  if (!match) {
    return { mimeType: "application/octet-stream", bytes: Buffer.byteLength(dataUri, "utf8") };
  }
  const payload = match[2];
  const padding = payload.endsWith("==") ? 2 : payload.endsWith("=") ? 1 : 0;
  return {
    mimeType: match[1].toLowerCase(),
    bytes: Math.max(0, Math.floor((payload.length * 3) / 4) - padding),
  };
}

interface ParsedMarkdownBlocks {
  readonly codeLineMask: boolean[];
  readonly inlineLineMask: boolean[];
  readonly inlineBlocks: ReadonlyArray<readonly [number, number]>;
}

/**
 * Uses markdown-it's CommonMark parser to partition document lines into protected code/frontmatter
 * lines and multiline inline blocks (paragraphs, headings, blockquotes, lists, table rows) so
 * inline backtick code spans that cross line breaks are masked accurately.
 */
function parseMarkdownBlocks(
  lines: readonly string[],
  bodyStartLine: number,
): ParsedMarkdownBlocks {
  const lineCount = lines.length;
  const codeLineMask = new Array<boolean>(lineCount).fill(false);
  const inlineLineMask = new Array<boolean>(lineCount).fill(false);
  const inlineBlocks: Array<readonly [number, number]> = [];

  for (let line = 0; line < Math.min(bodyStartLine, lineCount); line += 1) {
    codeLineMask[line] = true;
  }

  const bodyMarkdown = lines.slice(bodyStartLine).join("\n");
  const tokens = MARKDOWN_PARSER.parse(bodyMarkdown, {});
  for (const token of tokens) {
    if (!token.map) {
      continue;
    }
    const start = Math.max(bodyStartLine, Math.min(lineCount, token.map[0] + bodyStartLine));
    const end = Math.max(start, Math.min(lineCount, token.map[1] + bodyStartLine));
    if (token.type === "fence" || token.type === "code_block") {
      for (let line = start; line < end; line += 1) {
        codeLineMask[line] = true;
      }
    } else if (token.type === "inline" || token.type === "tr_open") {
      inlineBlocks.push([start, end]);
      for (let line = start; line < end; line += 1) {
        inlineLineMask[line] = true;
      }
    }
  }

  return { codeLineMask, inlineLineMask, inlineBlocks };
}

function collectExistingDefinitionIds(markdown: string): Set<string> {
  const ids = new Set<string>();
  const lines = markdown.split(/\r?\n/);
  const { bodyStartLine } = parseFrontmatter(markdown);
  const { codeLineMask, inlineLineMask } = parseMarkdownBlocks(lines, bodyStartLine);

  for (let index = 0; index < lines.length; index += 1) {
    if (codeLineMask[index] || inlineLineMask[index]) {
      continue;
    }
    const def = lines[index].match(/^\s{0,3}\[([^\]]+)\]:\s*\S+/);
    if (def) {
      ids.add(def[1].trim().toLowerCase());
    }
  }
  return ids;
}

function isEscapedAt(text: string, index: number): boolean {
  let backslashes = 0;
  for (let i = index - 1; i >= 0 && text[i] === "\\"; i -= 1) {
    backslashes += 1;
  }
  return backslashes % 2 === 1;
}

// Rewrites non-code segments of a single line by splitting on CommonMark inline backtick code spans.
function mapOutsideInlineCode(line: string, transform: (segment: string) => string): string {
  const parts: string[] = [];
  let index = 0;
  let plainStart = 0;

  while (index < line.length) {
    if (line[index] !== "`" || isEscapedAt(line, index)) {
      index += 1;
      continue;
    }
    let ticks = 1;
    while (index + ticks < line.length && line[index + ticks] === "`") {
      ticks += 1;
    }
    let search = index + ticks;
    let closeIndex = -1;
    while (search < line.length) {
      const candidate = line.indexOf("`", search);
      if (candidate === -1) {
        break;
      }
      let run = 1;
      while (candidate + run < line.length && line[candidate + run] === "`") {
        run += 1;
      }
      if (run === ticks) {
        closeIndex = candidate;
        break;
      }
      search = candidate + run;
    }
    if (closeIndex === -1) {
      index += ticks;
      continue;
    }
    if (index > plainStart) {
      parts.push(transform(line.slice(plainStart, index)));
    }
    parts.push(line.slice(index, closeIndex + ticks));
    index = closeIndex + ticks;
    plainStart = index;
  }

  if (plainStart < line.length) {
    parts.push(transform(line.slice(plainStart)));
  }
  return parts.join("");
}

export function insertEmbeddedReference(
  markdown: string,
  options: {
    readonly id?: string;
    readonly alt?: string;
    readonly dataUri: string;
    readonly size?: string;
  },
): { readonly markdown: string; readonly refId: string; readonly inlineTag: string } {
  const normalizedDataUri = normalizeImageDataUri(options.dataUri);
  if (!normalizedDataUri) {
    throw new Error("Unsupported image data URI.");
  }
  const usedIds = collectExistingDefinitionIds(markdown);
  const baseId = slugifyRefId(options.id ?? options.alt ?? "img");
  const refId = allocateRefId(baseId, usedIds);
  const altBase = (options.alt ?? "").trim();
  const altPart = options.size ? (altBase ? `${altBase}|${options.size}` : `|${options.size}`) : altBase;
  const inlineTag = `![${altPart}][${refId}]`;
  const trimmedEnd = markdown.replace(/\s+$/, "");
  const separator = trimmedEnd.length === 0 ? "" : "\n\n";
  const updatedMarkdown = `${trimmedEnd}${separator}[${refId}]: ${normalizedDataUri}\n`;
  return { markdown: updatedMarkdown, refId, inlineTag };
}

export async function embedMarkdownImages(
  markdown: string,
  options: EmbedMarkdownOptions = {},
): Promise<EmbedMarkdownResult> {
  const baseDirectory = options.baseDirectory ?? process.cwd();
  const { frontmatter, bodyStartLine } = parseFrontmatter(markdown);
  const frontmatterAssetDirs = (frontmatter.assets ?? []).map((dir) =>
    isAbsolute(dir) ? dir : resolve(baseDirectory, dir),
  );
  const assetDirs = [...(options.assetDirs ?? []), ...frontmatterAssetDirs];
  const resolveImage = options.resolveImage ?? createAsyncImageResolver(baseDirectory, {
    ...options.fetchOptions,
    assetDirs,
  });
  const resolveWiki = options.resolveWikiImage ?? ((reference: string) => {
    const found = resolveAssetInDirectories(reference, baseDirectory, assetDirs);
    return found ?? reference;
  });

  const usedIds = collectExistingDefinitionIds(markdown);
  const dataUriToRefId = new Map<string, string>();
  const newDefinitions: Array<{ id: string; dataUri: string; title?: string }> = [];
  const references: EmbeddedReferenceInfo[] = [];
  let embeddedCount = 0;
  let skippedCount = 0;

  const lines = markdown.split(/\r?\n/);
  const resolvedTasks: Array<() => Promise<void>> = [];

  // First pass: collect all image sources outside fences & inline code so async resolution runs deterministically.
  type PendingReplacement = {
    source: string;
    hintName: string;
    title?: string;
    dataUri?: string;
    refId?: string;
  };
  const pendingByKey = new Map<string, PendingReplacement>();

  const makePendingKey = (source: string, title?: string): string => `${source.trim()}\0${(title ?? "").trim()}`;

  const registerSource = (source: string, hintName: string, title?: string): PendingReplacement => {
    const trimmedSource = source.trim();
    const trimmedTitle = title?.trim() || undefined;
    const key = makePendingKey(trimmedSource, trimmedTitle);
    let entry = pendingByKey.get(key);
    if (!entry) {
      entry = { source: trimmedSource, hintName, title: trimmedTitle };
      pendingByKey.set(key, entry);
      resolvedTasks.push(async () => {
        const normalizedExisting = normalizeImageDataUri(trimmedSource);
        const dataUri = normalizedExisting ?? await resolveImage(trimmedSource);
        entry!.dataUri = dataUri;
        if (!normalizedExisting) {
          embeddedCount += 1;
        } else {
          skippedCount += 1;
        }
        const dedupeKey = `${dataUri}\0${trimmedTitle ?? ""}`;
        const existingRef = dataUriToRefId.get(dedupeKey);
        if (existingRef) {
          entry!.refId = existingRef;
        } else {
          const refId = allocateRefId(slugifyRefId(hintName), usedIds);
          dataUriToRefId.set(dedupeKey, refId);
          entry!.refId = refId;
          newDefinitions.push({ id: refId, dataUri, title: trimmedTitle });
          const meta = parseDataUriMeta(dataUri);
          references.push({ id: refId, source: trimmedSource, mimeType: meta.mimeType, bytes: meta.bytes });
        }
      });
    }
    return entry;
  };

  // Scan reference definitions pointing to images so we update them in place unless shared with links.
  const definitionLineIndices = new Map<number, { id: string; rawTarget: string; trailing: string }>();
  const imageRefIdsUsed = new Set<string>();
  const linkRefIdsUsed = new Set<string>();
  const { codeLineMask, inlineLineMask, inlineBlocks } = parseMarkdownBlocks(lines, bodyStartLine);

  const scanBlocks = (onPlainSegment: (segment: string) => void, onDefLine?: (line: string, lineIndex: number) => void) => {
    for (let index = 0; index < lines.length; index += 1) {
      if (codeLineMask[index] || inlineLineMask[index]) {
        continue;
      }
      const line = lines[index];
      const def = line.match(/^(\s{0,3}\[([^\]]+)\]:\s*)(\S+)(.*)$/);
      if (def && onDefLine) {
        onDefLine(line, index);
      }
    }
    for (const [startLine, endLine] of inlineBlocks) {
      const blockText = lines.slice(startLine, endLine).join("\n");
      mapOutsideInlineCode(blockText, (segment) => {
        onPlainSegment(segment);
        return segment;
      });
    }
  };

  const INLINE_IMAGE_RE = /!\[([^\]]*)\]\((<[^>]+>|[^)\s]+)(\s+(?:"[^"]*"|'[^']*'))?\)/g;
  const WIKI_IMAGE_RE = /!\[\[([^\]\n]+)\]\]/g;
  const REF_IMAGE_RE = /!\[([^\]]*)\]\[([^\]]*)\]/g;
  const SHORTCUT_REF_IMAGE_RE = /!\[([^\]]+)\](?!\s*[[(])/g;
  const REF_LINK_RE = /(?<!!)\[([^\]]+)\]\[([^\]]*)\]/g;
  const SHORTCUT_REF_LINK_RE = /(?<!!)\[([^\]]+)\](?!\s*[[(])/g;

  scanBlocks(
    (segment) => {
      for (const match of segment.matchAll(INLINE_IMAGE_RE)) {
        if (match.index !== undefined && isEscapedAt(segment, match.index)) {
          continue;
        }
        const rawSrc = match[2].replace(/^<|>$/g, "");
        const hint = rawSrc && !rawSrc.startsWith("data:") ? rawSrc : (match[1].split("|")[0] || rawSrc);
        registerSource(rawSrc, hint, match[3]);
      }
      for (const match of segment.matchAll(WIKI_IMAGE_RE)) {
        if (match.index !== undefined && isEscapedAt(segment, match.index)) {
          continue;
        }
        const embed = match[1];
        const pipeIndex = embed.indexOf("|");
        const ref = (pipeIndex === -1 ? embed : embed.slice(0, pipeIndex)).trim();
        if (/\.(?:png|jpe?g|gif|svg|webp|avif)$/i.test(ref)) {
          const resolved = resolveWiki(ref);
          registerSource(resolved, ref);
        }
      }
      for (const match of segment.matchAll(REF_IMAGE_RE)) {
        const refId = (match[2] || match[1]).trim().toLowerCase();
        if (!refId) {
          continue;
        }
        if (match.index !== undefined && isEscapedAt(segment, match.index)) {
          linkRefIdsUsed.add(refId);
        } else {
          imageRefIdsUsed.add(refId);
        }
      }
      for (const match of segment.matchAll(SHORTCUT_REF_IMAGE_RE)) {
        const refId = match[1].trim().toLowerCase();
        if (!refId) {
          continue;
        }
        if (match.index !== undefined && isEscapedAt(segment, match.index)) {
          linkRefIdsUsed.add(refId);
        } else {
          imageRefIdsUsed.add(refId);
        }
      }
      for (const match of segment.matchAll(REF_LINK_RE)) {
        if (match.index !== undefined && isEscapedAt(segment, match.index)) {
          continue;
        }
        const refId = (match[2] || match[1]).trim().toLowerCase();
        if (refId) {
          linkRefIdsUsed.add(refId);
        }
      }
      for (const match of segment.matchAll(SHORTCUT_REF_LINK_RE)) {
        if (match.index !== undefined && isEscapedAt(segment, match.index)) {
          continue;
        }
        const refId = match[1].trim().toLowerCase();
        if (refId) {
          linkRefIdsUsed.add(refId);
        }
      }
    },
    (line, lineIndex) => {
      const def = line.match(/^(\s{0,3}\[([^\]]+)\]:\s*)(<[^>]+>|\S+)(.*)$/);
      if (def) {
        const id = def[2].trim().toLowerCase();
        const rawTarget = def[3].replace(/^<|>$/g, "");
        definitionLineIndices.set(lineIndex, { id, rawTarget, trailing: def[4] ?? "" });
      }
    },
  );

  // Resolve reference definitions used by images. When a definition is shared with an ordinary
  // hyperlink, preserve the original link definition and allocate a dedicated image definition.
  const defReplacements = new Map<number, string>();
  const sharedImageRefRemap = new Map<string, string>();
  for (const [lineIndex, def] of definitionLineIndices) {
    if (!imageRefIdsUsed.has(def.id)) {
      continue;
    }
    const existingDataUri = normalizeImageDataUri(def.rawTarget);
    if (existingDataUri) {
      skippedCount += 1;
      continue;
    }
    const isSharedWithLink = linkRefIdsUsed.has(def.id);
    resolvedTasks.push(async () => {
      const dataUri = await resolveImage(def.rawTarget);
      embeddedCount += 1;
      const meta = parseDataUriMeta(dataUri);
      if (isSharedWithLink) {
        const dedicatedId = allocateRefId(`${def.id}-img`, usedIds);
        sharedImageRefRemap.set(def.id, dedicatedId);
        newDefinitions.push({
          id: dedicatedId,
          dataUri,
          title: def.trailing.trim() || undefined,
        });
        references.push({ id: dedicatedId, source: def.rawTarget, mimeType: meta.mimeType, bytes: meta.bytes });
      } else {
        references.push({ id: def.id, source: def.rawTarget, mimeType: meta.mimeType, bytes: meta.bytes });
        defReplacements.set(lineIndex, `[${def.id}]: ${dataUri}${def.trailing}`);
      }
    });
  }

  for (const task of resolvedTasks) {
    await task();
  }

  // Second pass: rewrite inline blocks across multiline code-span boundaries and update definitions.
  const outputLines = [...lines];
  for (const [lineIndex, replacedDef] of defReplacements) {
    outputLines[lineIndex] = replacedDef;
  }

  const descendingBlocks = [...inlineBlocks].sort((a, b) => b[0] - a[0]);
  for (const [startLine, endLine] of descendingBlocks) {
    const blockText = lines.slice(startLine, endLine).join("\n");
    const rewrittenBlock = mapOutsideInlineCode(blockText, (segment) => {
      let updated = segment.replace(
        INLINE_IMAGE_RE,
        (full, alt: string, rawUrl: string, titlePart: string | undefined, offset: number, source: string) => {
          if (isEscapedAt(source, offset)) {
            return full;
          }
          const key = makePendingKey(rawUrl.replace(/^<|>$/g, "").trim(), titlePart);
          const entry = pendingByKey.get(key);
          if (!entry?.refId) {
            return full;
          }
          return `![${alt}][${entry.refId}]`;
        },
      );
      updated = updated.replace(WIKI_IMAGE_RE, (full, embed: string, offset: number, source: string) => {
        if (isEscapedAt(source, offset)) {
          return full;
        }
        const pipeIndex = embed.indexOf("|");
        const ref = (pipeIndex === -1 ? embed : embed.slice(0, pipeIndex)).trim();
        const suffix = pipeIndex === -1 ? undefined : embed.slice(pipeIndex + 1).trim();
        if (!/\.(?:png|jpe?g|gif|svg|webp|avif)$/i.test(ref)) {
          return full;
        }
        const resolved = resolveWiki(ref).trim();
        const entry = pendingByKey.get(makePendingKey(resolved));
        if (!entry?.refId) {
          return full;
        }
        const altLabel = suffix ? `${ref}|${suffix}` : ref;
        return `![${altLabel}][${entry.refId}]`;
      });
      if (sharedImageRefRemap.size > 0) {
        updated = updated.replace(
          REF_IMAGE_RE,
          (full, alt: string, rawRef: string, offset: number, source: string) => {
            if (isEscapedAt(source, offset)) {
              return full;
            }
            const refKey = (rawRef || alt).trim().toLowerCase();
            const remapped = sharedImageRefRemap.get(refKey);
            return remapped ? `![${alt}][${remapped}]` : full;
          },
        );
        updated = updated.replace(
          SHORTCUT_REF_IMAGE_RE,
          (full, rawRef: string, offset: number, source: string) => {
            if (isEscapedAt(source, offset)) {
              return full;
            }
            const refKey = rawRef.trim().toLowerCase();
            const remapped = sharedImageRefRemap.get(refKey);
            return remapped ? `![${rawRef}][${remapped}]` : full;
          },
        );
      }
      return updated;
    });
    const rewrittenLines = rewrittenBlock.split("\n");
    outputLines.splice(startLine, endLine - startLine, ...rewrittenLines);
  }

  let finalMarkdown = outputLines.join("\n");
  if (newDefinitions.length > 0) {
    const trimmed = finalMarkdown.replace(/\s+$/, "");
    const block = newDefinitions
      .map((def) => (def.title ? `[${def.id}]: ${def.dataUri} ${def.title}` : `[${def.id}]: ${def.dataUri}`))
      .join("\n");
    finalMarkdown = `${trimmed}\n\n${block}\n`;
  }

  return {
    markdown: finalMarkdown,
    embeddedCount,
    skippedCount,
    references,
  };
}
