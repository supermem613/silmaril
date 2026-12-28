import MarkdownIt from "markdown-it";
import type Token from "markdown-it/lib/token.mjs";
import hljs from "highlight.js";
import katex from "katex";
import { typeset } from "../typeset/index.js";
import { renderChartBlock } from "./chart.js";
import { parseMarkdownSegments } from "./columns.js";
import { normalizeImageDataUri } from "./inline.js";
import { renderIsoBlock } from "./iso.js";
import { renderMermaidBlock } from "./mermaid.js";
import { createMermaidSession } from "./mermaidReal.js";
import { decodeSvgDataUri, isThemeAwareSvg, renderInlineSvgBlock, renderInlineSvgImage } from "./svg.js";

const DEFAULT_RENDERER_OPTIONS = {
  html: false,
  linkify: false,
  typographer: false,
  xhtmlOut: false,
} as const;

export type MarkdownReferences = Readonly<Record<string, { readonly href: string; readonly title: string }>>;

interface RenderEnv {
  slideHeading?: string;
  references?: Record<string, { href: string; title: string }>;
  resolveImage?: (source: string) => string;
  resolveWikiImage?: (source: string) => string;
  resolveMermaid?: (source: string) => string;
  normalizedImageCache?: Map<string, string | null>;
  nextIsoScopeId?: () => string;
  linkCloseStack?: string[];
}

const REFERENCE_DEFINITION_PATTERN = /^[ \t]{0,3}\[[^\]]+\]:/m;
const EMPTY_REFERENCES: MarkdownReferences = Object.freeze({});

function createReferenceParser(): MarkdownIt {
  const parser = new MarkdownIt(DEFAULT_RENDERER_OPTIONS);
  const defaultValidateLink = parser.validateLink.bind(parser);
  parser.validateLink = (url: string) => defaultValidateLink(url) || normalizeImageDataUri(url) !== null;
  return parser;
}

const SHARED_REFERENCE_PARSER = createReferenceParser();

export function extractMarkdownReferences(markdown: string): MarkdownReferences {
  if (!REFERENCE_DEFINITION_PATTERN.test(markdown)) {
    return EMPTY_REFERENCES;
  }
  const environment: { references?: Record<string, { href: string; title: string }> } = {};
  SHARED_REFERENCE_PARSER.parse(markdown, environment);
  return environment.references ?? EMPTY_REFERENCES;
}

interface ParsedImageMeta {
  alt: string;
  width?: string;
  height?: string;
  align?: "left" | "right" | "center";
  inline?: boolean;
}

function parseImageAltHints(rawAlt: string): ParsedImageMeta {
  if (!rawAlt.includes("|")) {
    return { alt: rawAlt };
  }
  const parts = rawAlt.split("|").map((part) => part.trim());
  const textParts: string[] = [];
  let width: string | undefined;
  let height: string | undefined;
  let align: "left" | "right" | "center" | undefined;
  let inline = false;

  for (let index = 0; index < parts.length; index += 1) {
    const part = parts[index];
    if (index > 0) {
      const sizeMatch = part.match(/^([1-9]\d*)(?:x([1-9]\d*))?$/i);
      if (sizeMatch) {
        width = sizeMatch[1];
        height = sizeMatch[2];
        continue;
      }
      const lower = part.toLowerCase();
      if (lower === "left" || lower === "right" || lower === "center") {
        align = lower;
        continue;
      }
      if (lower === "inline") {
        inline = true;
        continue;
      }
    }
    if (part.length > 0) {
      textParts.push(part);
    }
  }
  return { alt: textParts.join(" | "), width, height, align, ...(inline ? { inline: true } : {}) };
}

function renderMathBlock(expression: string): string {
  const rendered = katex.renderToString(expression.trim(), {
    displayMode: true,
    output: "mathml",
    throwOnError: false,
  });
  return `<div class="silmaril-math-block">${rendered}</div>\n`;
}

function renderMathInline(expression: string): string {
  const rendered = katex.renderToString(expression.trim(), {
    displayMode: false,
    output: "mathml",
    throwOnError: false,
  });
  return `<span class="silmaril-math-inline">${rendered}</span>`;
}

const CALLOUT_LABELS: Record<string, string> = {
  note: "Note",
  tip: "Tip",
  important: "Important",
  warning: "Warning",
  caution: "Caution",
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

type ClassifiedHref =
  | { readonly kind: "internal"; readonly href: string }
  | { readonly kind: "external"; readonly href: string }
  | { readonly kind: "none" };

// A deck stays self-contained, so only two link shapes may produce an anchor.
// Internal fragment links target a slide step by its slug id for hash navigation.
// External links are limited to http, https, and mailto so a relative or dangerous
// href collapses to plain text instead of a dangling or unsafe reference.
function classifyHref(href: string): ClassifiedHref {
  const value = href.trim();
  if (/^#[A-Za-z0-9][A-Za-z0-9_-]*$/.test(value)) {
    return { kind: "internal", href: value };
  }
  if (/^(?:https?:\/\/|mailto:)/i.test(value)) {
    return { kind: "external", href: value };
  }
  return { kind: "none" };
}

function createSharedMarkdownRenderer(): MarkdownIt {
  const markdownIt = new MarkdownIt(DEFAULT_RENDERER_OPTIONS);
  const defaultValidateLink = markdownIt.validateLink.bind(markdownIt);
  markdownIt.validateLink = (url: string) => defaultValidateLink(url) || normalizeImageDataUri(url) !== null;

  markdownIt.inline.ruler.before("emphasis", "highlight", (state, silent) => {
    if (!state.src.startsWith("==", state.pos)) {
      return false;
    }
    const end = state.src.indexOf("==", state.pos + 2);
    if (end === -1 || end === state.pos + 2 || state.src.slice(state.pos + 2, end).includes("\n")) {
      return false;
    }
    if (!silent) {
      state.push("mark_open", "mark", 1);
      state.push("text", "", 0).content = state.src.slice(state.pos + 2, end);
      state.push("mark_close", "mark", -1);
    }
    state.pos = end + 2;
    return true;
  });

  markdownIt.inline.ruler.before("image", "wiki_image", (state, silent) => {
    const resolveWikiImage = (state.env as RenderEnv | undefined)?.resolveWikiImage;
    if (!resolveWikiImage || !state.src.startsWith("![[", state.pos)) {
      return false;
    }
    const end = state.src.indexOf("]]", state.pos + 3);
    if (end === -1) {
      return false;
    }
    const embed = state.src.slice(state.pos + 3, end);
    const separator = embed.indexOf("|");
    const reference = (separator === -1 ? embed : embed.slice(0, separator)).trim();
    const label = separator === -1 ? undefined : embed.slice(separator + 1).trim();
    if (embed.includes("\n") || !/\.(?:png|jpe?g|gif|svg|webp|avif)$/i.test(reference)) {
      return false;
    }
    const resolvedSource = resolveWikiImage(reference);
    if (!resolvedSource) {
      return false;
    }
    if (!silent) {
      const token = state.push("image", "img", 0);
      token.attrs = [["src", resolvedSource], ["alt", ""]];
      const size = label?.match(/^([1-9]\d*)(?:x([1-9]\d*))?$/);
      token.content = size ? reference : (label || reference);
      if (size) {
        token.attrSet("width", size[1]);
        if (size[2]) {
          token.attrSet("height", size[2]);
        }
      }
    }
    state.pos = end + 2;
    return true;
  });

  markdownIt.renderer.rules.code_inline = (tokens, index) => {
    const content = tokens[index]?.content ?? "";
    return `<code>${escapeHtml(content)}</code>`;
  };

  markdownIt.renderer.rules.code_block = (tokens, index) => {
    const content = tokens[index]?.content ?? "";
    return renderCodeBlock(content, "");
  };

  markdownIt.block.ruler.before("fence", "silmaril_math_block", (state, startLine, endLine, silent) => {
    const startPos = state.bMarks[startLine] + state.tShift[startLine];
    const maxPos = state.eMarks[startLine];
    const firstLine = state.src.slice(startPos, maxPos);
    if (!firstLine.startsWith("$$")) {
      return false;
    }

    // Single-line $$ expr $$
    const trimmedFirst = firstLine.trim();
    if (trimmedFirst.length > 4 && trimmedFirst.endsWith("$$")) {
      if (silent) {
        return true;
      }
      const token = state.push("silmaril_math_block", "div", 0);
      token.block = true;
      token.content = trimmedFirst.slice(2, -2).trim();
      token.map = [startLine, startLine + 1];
      state.line = startLine + 1;
      return true;
    }

    if (trimmedFirst !== "$$") {
      return false;
    }

    let nextLine = startLine + 1;
    let foundClose = false;
    while (nextLine < endLine) {
      const lineStart = state.bMarks[nextLine] + state.tShift[nextLine];
      const lineEnd = state.eMarks[nextLine];
      if (state.src.slice(lineStart, lineEnd).trim() === "$$") {
        foundClose = true;
        break;
      }
      nextLine += 1;
    }
    if (!foundClose) {
      return false;
    }
    if (silent) {
      return true;
    }

    const token = state.push("silmaril_math_block", "div", 0);
    token.block = true;
    token.content = state.getLines(startLine + 1, nextLine, state.blkIndent, true).trim();
    token.map = [startLine, nextLine + 1];
    state.line = nextLine + 1;
    return true;
  });

  markdownIt.inline.ruler.before("escape", "silmaril_math_inline", (state, silent) => {
    if (state.src.charCodeAt(state.pos) !== 0x24 /* $ */) {
      return false;
    }
    if (state.src.charCodeAt(state.pos + 1) === 0x24 /* $$ */) {
      return false;
    }
    const nextChar = state.src[state.pos + 1];
    if (!nextChar || /\s/.test(nextChar)) {
      return false;
    }
    if (state.pos > 0 && state.src[state.pos - 1] === "\\") {
      return false;
    }

    let searchPos = state.pos + 1;
    while (searchPos < state.posMax) {
      const idx = state.src.indexOf("$", searchPos);
      if (idx === -1 || idx >= state.posMax) {
        return false;
      }
      if (state.src[idx - 1] === "\\") {
        searchPos = idx + 1;
        continue;
      }
      if (/\s/.test(state.src[idx - 1])) {
        return false;
      }
      // Avoid matching currency like "$5 and $10" when followed by a digit.
      const afterClose = state.src[idx + 1];
      if (afterClose && /\d/.test(afterClose)) {
        return false;
      }
      const expression = state.src.slice(state.pos + 1, idx);
      if (!expression.trim() || expression.includes("\n")) {
        return false;
      }
      if (!silent) {
        const token = state.push("silmaril_math_inline", "span", 0);
        token.content = expression;
      }
      state.pos = idx + 1;
      return true;
    }
    return false;
  });

  markdownIt.renderer.rules.silmaril_math_block = (tokens, index) => renderMathBlock(tokens[index]?.content ?? "");
  markdownIt.renderer.rules.silmaril_math_inline = (tokens, index) => renderMathInline(tokens[index]?.content ?? "");

  markdownIt.renderer.rules.fence = (tokens, index, _options, env) => {
    const token = tokens[index];
    const info = token?.info?.trim() ?? "";
    const content = token?.content ?? "";
    const language = info.split(/\s+/)[0] ?? "";
    const lowerLang = language.toLowerCase();
    if (lowerLang === "mermaid") {
      const resolveMermaid = (env as RenderEnv | undefined)?.resolveMermaid;
      if (resolveMermaid) {
        return resolveMermaid(content);
      }
      return renderMermaidBlock(content);
    }
    if (lowerLang === "svg") {
      return renderInlineSvgBlock(content);
    }
    if (lowerLang === "chart") {
      return renderChartBlock(content);
    }
    if (lowerLang === "typeset") {
      try {
        const heading = index === 0 ? (env as RenderEnv).slideHeading
          : tokens[index - 1]?.type === "heading_close" && tokens[index - 1].tag === "h2" ? tokens[index - 2].content : undefined;
        const { svg, style, slide, fromHeading } = typeset(content, heading);
        return `<figure class="silmaril-typeset" data-typeset="${style}"${slide ? " data-typeset-slide" : ""}${fromHeading ? " data-typeset-heading" : ""}>${svg}</figure>\n`;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return `<pre class="silmaril-typeset-error"><code>Typeset error: ${escapeHtml(message)}</code></pre>\n`;
      }
    }
    if (lowerLang === "iso" || lowerLang === "isometric") {
      const nextIsoScopeId = (env as RenderEnv | undefined)?.nextIsoScopeId;
      return renderIsoBlock(content, nextIsoScopeId ? nextIsoScopeId() : undefined);
    }
    if (lowerLang === "math" || lowerLang === "latex" || lowerLang === "tex") {
      return renderMathBlock(content);
    }
    return renderCodeBlock(content, language);
  };

  // Links do not nest, so a stack on env keeps each link_close paired with the tag its
  // link_open produced without sharing mutable state across renders.
  markdownIt.renderer.rules.link_open = (tokens, index, _options, env) => {
    const renderEnv = env as RenderEnv;
    const linkCloseStack = renderEnv.linkCloseStack ?? (renderEnv.linkCloseStack = []);
    const token = tokens[index];
    const href = typeof token?.attrGet === "function" ? token.attrGet("href") ?? "" : "";
    const link = classifyHref(href);
    if (link.kind === "internal") {
      linkCloseStack.push("</a>");
      return `<a href="${escapeHtml(link.href)}">`;
    }
    if (link.kind === "external") {
      linkCloseStack.push("</a>");
      return `<a href="${escapeHtml(link.href)}" target="_blank" rel="noreferrer noopener">`;
    }
    linkCloseStack.push("");
    return "";
  };
  markdownIt.renderer.rules.link_close = (_tokens, _index, _options, env) =>
    (env as RenderEnv | undefined)?.linkCloseStack?.pop() ?? "";

  markdownIt.core.ruler.push("silmaril_callouts", (state) => {
    const tokens = state.tokens;
    for (let index = 0; index < tokens.length; index += 1) {
      if (tokens[index].type !== "blockquote_open") {
        continue;
      }
      // Find matching blockquote_close
      let depth = 1;
      let closeIndex = -1;
      for (let cursor = index + 1; cursor < tokens.length; cursor += 1) {
        if (tokens[cursor].type === "blockquote_open") {
          depth += 1;
        } else if (tokens[cursor].type === "blockquote_close") {
          depth -= 1;
          if (depth === 0) {
            closeIndex = cursor;
            break;
          }
        }
      }
      if (closeIndex === -1 || index + 3 > closeIndex) {
        continue;
      }
      if (tokens[index + 1].type !== "paragraph_open" || tokens[index + 2].type !== "inline") {
        continue;
      }
      const inlineToken = tokens[index + 2];
      const children = inlineToken.children ?? [];
      const firstChild = children[0];
      if (!firstChild || firstChild.type !== "text") {
        continue;
      }
      const match = firstChild.content.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\](?:[ \t]+([^\r\n]+))?/i);
      if (!match) {
        continue;
      }
      const calloutType = match[1].toLowerCase();
      const calloutTitle = match[2]?.trim() || CALLOUT_LABELS[calloutType] || match[1];
      tokens[index].meta = { ...(tokens[index].meta ?? {}), calloutType, calloutTitle };
      tokens[closeIndex].meta = { ...(tokens[closeIndex].meta ?? {}), calloutType };

      const remainder = firstChild.content.slice(match[0].length);
      firstChild.content = remainder.replace(/^\s+/, "");
      if (firstChild.content.length === 0) {
        children.shift();
        if (children[0] && (children[0].type === "softbreak" || children[0].type === "hardbreak")) {
          children.shift();
        }
      }
      if (children.length === 0 && tokens[index + 3]?.type === "paragraph_close") {
        tokens[index + 1].meta = { ...(tokens[index + 1].meta ?? {}), skipParagraph: true };
        tokens[index + 3].meta = { ...(tokens[index + 3].meta ?? {}), skipParagraph: true };
      }
    }
  });

  const defaultBlockquoteOpen = markdownIt.renderer.rules.blockquote_open;
  markdownIt.renderer.rules.blockquote_open = (tokens, index, options, env, self) => {
    const calloutType = tokens[index]?.meta?.calloutType as string | undefined;
    if (calloutType) {
      const title = (tokens[index]?.meta?.calloutTitle as string | undefined) ?? CALLOUT_LABELS[calloutType] ?? calloutType;
      return `<aside class="silmaril-callout silmaril-callout--${escapeHtml(calloutType)}"><div class="silmaril-callout-title">${escapeHtml(title)}</div>`;
    }
    return defaultBlockquoteOpen ? defaultBlockquoteOpen(tokens, index, options, env, self) : self.renderToken(tokens, index, options);
  };

  const defaultBlockquoteClose = markdownIt.renderer.rules.blockquote_close;
  markdownIt.renderer.rules.blockquote_close = (tokens, index, options, env, self) => {
    if (tokens[index]?.meta?.calloutType) {
      return "</aside>\n";
    }
    return defaultBlockquoteClose ? defaultBlockquoteClose(tokens, index, options, env, self) : self.renderToken(tokens, index, options);
  };

  markdownIt.core.ruler.push("silmaril_figure_caption", (state) => {
    const tokens = state.tokens;
    for (let index = 0; index < tokens.length - 2; index += 1) {
      if (
        tokens[index].type === "paragraph_open"
        && tokens[index + 1].type === "inline"
        && tokens[index + 2].type === "paragraph_close"
      ) {
        const children = tokens[index + 1].children ?? [];
        if (children.length === 1 && children[0].type === "image") {
          const title = children[0].attrGet("title")?.trim();
          if (title) {
            tokens[index].meta = { ...(tokens[index].meta ?? {}), figureCaption: title };
            tokens[index + 2].meta = { ...(tokens[index + 2].meta ?? {}), figureCaption: title };
          }
        }
      }
    }
  });

  const defaultParagraphOpen = markdownIt.renderer.rules.paragraph_open;
  markdownIt.renderer.rules.paragraph_open = (tokens, index, options, env, self) => {
    if (tokens[index]?.meta?.skipParagraph) {
      return "";
    }
    if (tokens[index]?.meta?.figureCaption) {
      return '<figure class="silmaril-figure">';
    }
    return defaultParagraphOpen ? defaultParagraphOpen(tokens, index, options, env, self) : self.renderToken(tokens, index, options);
  };

  const defaultParagraphClose = markdownIt.renderer.rules.paragraph_close;
  markdownIt.renderer.rules.paragraph_close = (tokens, index, options, env, self) => {
    if (tokens[index]?.meta?.skipParagraph) {
      return "";
    }
    const caption = tokens[index]?.meta?.figureCaption as string | undefined;
    if (caption) {
      return `<figcaption>${escapeHtml(caption)}</figcaption></figure>\n`;
    }
    return defaultParagraphClose ? defaultParagraphClose(tokens, index, options, env, self) : self.renderToken(tokens, index, options);
  };

  markdownIt.renderer.rules.image = (tokens, index, _options, env) => {
    const token = tokens[index];
    const rawAlt = token?.content || (typeof token?.attrGet === "function" ? token.attrGet("alt") : "") || "";
    const parsedAlt = parseImageAltHints(String(rawAlt));
    const reference = typeof token?.attrGet === "function" ? token.attrGet("src") : "";
    const renderEnv = env as RenderEnv | undefined;
    const resolveImage = renderEnv?.resolveImage;
    const rawSource = reference && resolveImage ? resolveImage(reference) : reference;
    let source: string | null = null;
    if (rawSource) {
      const normalizedCache = renderEnv?.normalizedImageCache;
      if (normalizedCache) {
        const cached = normalizedCache.get(rawSource);
        if (cached !== undefined) {
          source = cached;
        } else {
          source = normalizeImageDataUri(rawSource);
          normalizedCache.set(rawSource, source);
        }
      } else {
        source = normalizeImageDataUri(rawSource);
      }
    }
    if (source) {
      const width = token.attrGet("width") || parsedAlt.width;
      const height = token.attrGet("height") || parsedAlt.height;
      if (source.startsWith("data:image/svg+xml")) {
        const decodedSvg = decodeSvgDataUri(source);
        if (decodedSvg && (parsedAlt.inline || isThemeAwareSvg(decodedSvg))) {
          const inlineRendered = renderInlineSvgImage(decodedSvg, {
            alt: parsedAlt.alt,
            width: width || undefined,
            height: height || undefined,
            align: parsedAlt.align,
          });
          if (inlineRendered) {
            return inlineRendered;
          }
        }
      }
      const dimensions = [
        width ? ` width="${escapeHtml(width)}"` : "",
        height ? ` height="${escapeHtml(height)}"` : "",
      ].join("");
      const alignClass = parsedAlt.align ? ` class="silmaril-img--${parsedAlt.align}"` : "";
      // normalizeImageDataUri guarantees data:<mime>;base64,<[A-Za-z0-9+/=]+>, containing no HTML metacharacters.
      return `<img src="${source}" alt="${escapeHtml(parsedAlt.alt)}"${dimensions}${alignClass}>`;
    }
    return parsedAlt.alt ? escapeHtml(parsedAlt.alt) : "";
  };

  markdownIt.renderer.rules.html_block = (tokens, index) => {
    const content = tokens[index]?.content ?? "";
    return escapeHtml(content);
  };

  markdownIt.renderer.rules.html_inline = (tokens, index) => {
    const content = tokens[index]?.content ?? "";
    return escapeHtml(content);
  };

  return markdownIt;
}

const SHARED_MARKDOWN_RENDERER = createSharedMarkdownRenderer();

function renderCodeBlock(content: string, language: string): string {
  const normalized = content.replace(/\r\n?/g, "\n");
  const trimmedLanguage = language.trim();

  if (trimmedLanguage) {
    try {
      const result = hljs.highlight(normalized, { language: trimmedLanguage });
      return `<pre><code class="language-${escapeHtml(trimmedLanguage)}">${result.value}</code></pre>`;
    } catch {
      // Fall back to escaped plain text when highlight.js cannot resolve the language.
    }
  }

  try {
    const result = hljs.highlight(normalized, { language: "plaintext" });
    return `<pre><code>${result.value}</code></pre>`;
  } catch {
    return `<pre><code>${escapeHtml(normalized)}</code></pre>`;
  }
}

type ParsedSegment =
  | { type: "text"; tokens: Token[]; environment: Record<string, unknown> }
  | { type: "columns"; columns: ParsedSegment[][] }
  | { type: "grid"; columnCount: number; cells: ParsedSegment[][] };

interface RenderHooks {
  readonly resolveImage?: (source: string) => string;
  readonly resolveWikiImage?: (source: string) => string;
  readonly resolveMermaid?: (source: string) => string;
  readonly normalizedImageCache?: Map<string, string | null>;
  readonly nextIsoScopeId?: () => string;
}

function hasMarkdownReferences(references?: MarkdownReferences): references is MarkdownReferences {
  if (!references || references === EMPTY_REFERENCES) {
    return false;
  }
  for (const _ in references) {
    return true;
  }
  return false;
}

function parseSegments(
  markdown: string,
  renderer: MarkdownIt,
  hooks: RenderHooks,
  references?: MarkdownReferences,
  hasRefs = hasMarkdownReferences(references),
  slideHeading?: string,
): ParsedSegment[] {
  return parseMarkdownSegments(markdown)
    .map((segment, index) => {
      if (segment.type === "columns") {
        return {
          type: "columns",
          columns: segment.content.map((body) => parseSegments(body, renderer, hooks, references, hasRefs)),
        };
      }
      if (segment.type === "grid") {
        return {
          type: "grid",
          columnCount: segment.columns,
          cells: segment.content.map((body) => parseSegments(body, renderer, hooks, references, hasRefs)),
        };
      }

      const environment: RenderEnv = {
        ...hooks,
        slideHeading: index === 0 ? slideHeading : undefined,
        ...(hasRefs && references ? { references: { ...references } } : {}),
      };
      return { type: "text", tokens: renderer.parse(segment.content, environment), environment: environment as Record<string, unknown> };
    });
}

function renderSegments(segments: ParsedSegment[], renderer: MarkdownIt): string {
  return segments.map((segment) => {
    if (segment.type === "columns") {
      const columns = segment.columns
        .map((column) => `<div class="column">${renderSegments(column, renderer)}</div>`)
        .join("");
      return `<div class="columns">${columns}</div>`;
    }
    if (segment.type === "grid") {
      const cells = segment.cells
        .map((cell) => `<div class="engineering-grid-card">${renderSegments(cell, renderer)}</div>`)
        .join("");
      return `<div class="engineering-grid" style="--grid-cols: ${segment.columnCount}">${cells}</div>`;
    }
    return renderer.renderer.render(segment.tokens, renderer.options, segment.environment);
  })
    .join("");
}

function* imageTokens(tokens: Token[]): Generator<Token> {
  for (const token of tokens) {
    if (token.type === "image") {
      yield token;
    } else if (token.children) {
      yield* imageTokens(token.children);
    }
  }
}

async function resolveImages(
  segments: ParsedSegment[],
  resolveImage: (source: string) => Promise<string>,
): Promise<void> {
  for (const segment of segments) {
    if (segment.type === "columns") {
      for (const column of segment.columns) {
        await resolveImages(column, resolveImage);
      }
    } else if (segment.type === "grid") {
      for (const cell of segment.cells) {
        await resolveImages(cell, resolveImage);
      }
    } else {
      for (const token of imageTokens(segment.tokens)) {
        const source = token.attrGet("src");
        if (source) {
          token.attrSet("src", await resolveImage(source));
        }
      }
    }
  }
}

export function renderMarkdown(
  markdown: string,
  resolveImage?: (source: string) => string,
  resolveWikiImage?: (source: string) => string,
  references?: MarkdownReferences,
  normalizedImageCache?: Map<string, string | null>,
  nextIsoScopeId?: () => string,
  slideHeading?: string,
): string {
  let localIsoSeq = 0;
  const scopeGenerator = nextIsoScopeId ?? (() => {
    localIsoSeq += 1;
    return `b${localIsoSeq}`;
  });
  const hooks: RenderHooks = { resolveImage, resolveWikiImage, normalizedImageCache, nextIsoScopeId: scopeGenerator };
  return renderSegments(parseSegments(markdown, SHARED_MARKDOWN_RENDERER, hooks, references, undefined, slideHeading), SHARED_MARKDOWN_RENDERER);
}

export async function renderMarkdownAsync(
  markdown: string,
  resolveImage: (source: string) => Promise<string>,
  resolveWikiImage?: (source: string) => string,
  resolveMermaid?: (source: string) => Promise<string>,
  references?: MarkdownReferences,
  normalizedImageCache?: Map<string, string | null>,
  nextIsoScopeId?: () => string,
  slideHeading?: string,
): Promise<string> {
  const mermaidSources: string[] = [];
  let localIsoSeq = 0;
  const scopeGenerator = nextIsoScopeId ?? (() => {
    localIsoSeq += 1;
    return `b${localIsoSeq}`;
  });
  const hooks: RenderHooks = {
    resolveWikiImage,
    normalizedImageCache,
    nextIsoScopeId: scopeGenerator,
    resolveMermaid: (source) => {
      const index = mermaidSources.length;
      mermaidSources.push(source);
      return `<div data-silmaril-mermaid="${index}"></div>`;
    },
  };
  const segments = parseSegments(markdown, SHARED_MARKDOWN_RENDERER, hooks, references, undefined, slideHeading);
  await resolveImages(segments, resolveImage);
  let html = renderSegments(segments, SHARED_MARKDOWN_RENDERER);
  if (mermaidSources.length > 0) {
    const ownedSession = resolveMermaid ? undefined : createMermaidSession();
    try {
      for (let index = 0; index < mermaidSources.length; index += 1) {
        const source = mermaidSources[index];
        const mermaidSvg = resolveMermaid
          ? await resolveMermaid(source)
          : await ownedSession!.render(source);
        if (!mermaidSvg) {
          throw new Error("Real Mermaid rendering is unavailable. Install or run a supported browser engine.");
        }
        html = html.replace(
          `<div data-silmaril-mermaid="${index}"></div>`,
          () => mermaidSvg,
        );
      }
    } finally {
      if (ownedSession) {
        await ownedSession.close();
      }
    }
  }
  return html;
}
