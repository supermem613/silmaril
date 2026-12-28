import { readFileSync } from "node:fs";
import { basename, dirname, extname, isAbsolute, resolve } from "node:path";
import { createAsyncImageResolver, inlineImage, resolveAssetInDirectories } from "./inline.js";
import { createMermaidSession } from "./mermaidReal.js";
import { parseBoard } from "./parse.js";
import { extractMarkdownReferences, renderMarkdown, renderMarkdownAsync, type MarkdownReferences } from "./render.js";
import { validateBuildOutput } from "./validate.js";
import type { BoardIR, PresentationTheme } from "./types.js";
import { buildPresentation } from "../presentation/index.js";
import type { PresentationSlide } from "../presentation/index.js";
import { buildDocument } from "../presentation/document.js";

export interface RenderOptions {
  readonly title?: string;
  readonly assetBaseDir?: string;
  readonly assetDirs?: readonly string[];
  readonly theme?: PresentationTheme;
  readonly version?: string;
  readonly repositoryUrl?: string;
  readonly liveReload?: boolean;
  readonly resolveWikiImage?: (source: string) => string;
  readonly resolveMermaid?: (source: string) => Promise<string>;
}

export type RenderPresentationOptions = RenderOptions;

export interface RenderedPresentation {
  readonly html: string;
  readonly slideCount: number;
  readonly type: "presentation" | "document";
}

function mergeAssetDirs(
  baseDir: string,
  boardAssets: readonly string[] | undefined,
  optionDirs: readonly string[] | undefined,
): string[] {
  const dirs: string[] = [];
  for (const dir of optionDirs ?? []) {
    dirs.push(isAbsolute(dir) ? dir : resolve(baseDir, dir));
  }
  for (const dir of boardAssets ?? []) {
    dirs.push(isAbsolute(dir) ? dir : resolve(baseDir, dir));
  }
  return dirs;
}

function assembleOutput(
  board: BoardIR,
  slides: readonly PresentationSlide[],
  options: RenderOptions,
  footer?: { left?: string; right?: string },
  intro?: string,
): RenderedPresentation {
  const html = board.type === "document"
    ? buildDocument(slides, {
      documentTitle: board.title,
      documentSubtitle: board.subtitle,
      documentIntro: intro,
      documentFooter: footer,
      version: options.version,
      repositoryUrl: options.repositoryUrl,
      liveReload: options.liveReload,
    })
    : buildPresentation(slides, {
      documentTitle: board.title,
      documentSubtitle: board.subtitle,
      documentFooter: footer,
      defaultTheme: options.theme ?? board.theme,
      version: options.version,
      repositoryUrl: options.repositoryUrl,
      liveReload: options.liveReload,
    });
  validateBuildOutput(html);
  return { html, slideCount: slides.length, type: board.type };
}

function createDefaultWikiImageResolver(
  baseDirectory: string,
  assetDirs: readonly string[],
): (reference: string) => string {
  return (reference) => resolveAssetInDirectories(reference, baseDirectory, assetDirs) ?? "";
}

function renderFooter(
  footer: BoardIR["footer"],
  resolveLocal: (source: string) => string,
  resolveWikiImage: (source: string) => string,
  references: MarkdownReferences,
  normalizedImageCache: Map<string, string | null>,
): { left?: string; right?: string } | undefined {
  if (!footer) {
    return undefined;
  }
  let left: string | undefined;
  if (footer.left) {
    left = renderMarkdown(footer.left, resolveLocal, resolveWikiImage, references, normalizedImageCache);
  }
  let right: string | undefined;
  if (footer.right) {
    right = renderMarkdown(footer.right, resolveLocal, resolveWikiImage, references, normalizedImageCache);
  }
  return {
    left,
    right,
  };
}

async function renderFooterAsync(
  footer: BoardIR["footer"],
  resolveImage: (source: string) => Promise<string>,
  resolveWikiImage: (source: string) => string,
  resolveMermaid: (source: string) => Promise<string>,
  references: MarkdownReferences,
  normalizedImageCache: Map<string, string | null>,
): Promise<{ left?: string; right?: string } | undefined> {
  if (!footer) {
    return undefined;
  }
  let left: string | undefined;
  if (footer.left) {
    left = await renderMarkdownAsync(footer.left, resolveImage, resolveWikiImage, resolveMermaid, references, normalizedImageCache);
  }
  let right: string | undefined;
  if (footer.right) {
    right = await renderMarkdownAsync(footer.right, resolveImage, resolveWikiImage, resolveMermaid, references, normalizedImageCache);
  }
  return {
    left,
    right,
  };
}

export function render(markdown: string, options: RenderOptions = {}): RenderedPresentation {
  const board = parseBoard(markdown, options.title ?? "presentation");
  const baseDir = options.assetBaseDir ?? process.cwd();
  const assetDirs = mergeAssetDirs(baseDir, board.assets, options.assetDirs);
  const resolveWikiImage = options.resolveWikiImage ?? createDefaultWikiImageResolver(baseDir, assetDirs);
  const references = extractMarkdownReferences(markdown);
  const normalizedImageCache = new Map<string, string | null>();
  const localImageCache = new Map<string, string>();
  let isoSeq = 0;
  const nextIsoScopeId = (): string => {
    isoSeq += 1;
    return `d${isoSeq}`;
  };
  const resolveLocal = (source: string) => {
    let resolved = localImageCache.get(source);
    if (resolved === undefined) {
      resolved = inlineImage(source, baseDir, assetDirs);
      localImageCache.set(source, resolved);
    }
    return resolved;
  };
  const slides: PresentationSlide[] = [];
  for (const slide of board.slides) {
    const renderedNotes = slide.notes
      ? renderMarkdown(slide.notes, resolveLocal, resolveWikiImage, references, normalizedImageCache, nextIsoScopeId)
      : undefined;
    if (slide.kind === "section") {
      slides.push({
        id: slide.id,
        title: slide.title,
        kind: "section",
        ...(slide.subtitle ? { subtitle: slide.subtitle } : {}),
        ...(renderedNotes ? { notes: renderedNotes } : {}),
      });
    } else {
      slides.push({
        id: slide.id,
        title: slide.title,
        kind: "content",
        content: renderMarkdown(slide.body, resolveLocal, resolveWikiImage, references, normalizedImageCache, nextIsoScopeId, slide.title),
        ...(renderedNotes ? { notes: renderedNotes } : {}),
      });
    }
  }
  const intro = board.type === "document" && board.intro
    ? renderMarkdown(board.intro, resolveLocal, resolveWikiImage, references, normalizedImageCache, nextIsoScopeId)
    : undefined;
  const footer = renderFooter(board.footer, resolveLocal, resolveWikiImage, references, normalizedImageCache);
  return assembleOutput(board, slides, options, footer, intro);
}

export async function renderAsync(markdown: string, options: RenderOptions = {}): Promise<RenderedPresentation> {
  const board = parseBoard(markdown, options.title ?? "presentation");
  const baseDir = options.assetBaseDir ?? process.cwd();
  const assetDirs = mergeAssetDirs(baseDir, board.assets, options.assetDirs);
  const resolveImage = createAsyncImageResolver(baseDir, { assetDirs });
  const resolveWikiImage = options.resolveWikiImage ?? createDefaultWikiImageResolver(baseDir, assetDirs);
  const references = extractMarkdownReferences(markdown);
  const normalizedImageCache = new Map<string, string | null>();
  let isoSeq = 0;
  const nextIsoScopeId = (): string => {
    isoSeq += 1;
    return `d${isoSeq}`;
  };
  const ownedMermaidSession = options.resolveMermaid ? undefined : createMermaidSession();
  const resolveMermaid = options.resolveMermaid ?? (async (source: string) => {
    const svg = await ownedMermaidSession!.render(source);
    if (!svg) {
      throw new Error("Real Mermaid rendering is unavailable. Install or run a supported browser engine.");
    }
    return svg;
  });

  try {
    const slides: PresentationSlide[] = [];
    for (const slide of board.slides) {
      const renderedNotes = slide.notes
        ? await renderMarkdownAsync(slide.notes, resolveImage, resolveWikiImage, resolveMermaid, references, normalizedImageCache, nextIsoScopeId)
        : undefined;
      if (slide.kind === "section") {
        slides.push({
          id: slide.id,
          title: slide.title,
          kind: "section",
          ...(slide.subtitle ? { subtitle: slide.subtitle } : {}),
          ...(renderedNotes ? { notes: renderedNotes } : {}),
        });
      } else {
        slides.push({
          id: slide.id,
          title: slide.title,
          kind: "content",
          content: await renderMarkdownAsync(slide.body, resolveImage, resolveWikiImage, resolveMermaid, references, normalizedImageCache, nextIsoScopeId, slide.title),
          ...(renderedNotes ? { notes: renderedNotes } : {}),
        });
      }
    }
    const intro = board.type === "document" && board.intro
      ? await renderMarkdownAsync(board.intro, resolveImage, resolveWikiImage, resolveMermaid, references, normalizedImageCache, nextIsoScopeId)
      : undefined;
    const footer = await renderFooterAsync(board.footer, resolveImage, resolveWikiImage, resolveMermaid, references, normalizedImageCache);
    return assembleOutput(board, slides, options, footer, intro);
  } finally {
    if (ownedMermaidSession) {
      await ownedMermaidSession.close();
    }
  }
}

export function renderPresentationFromMarkdown(
  markdown: string,
  inputPath: string,
  options: RenderPresentationOptions = {},
): RenderedPresentation {
  return render(markdown, {
    ...options,
    title: basename(inputPath, extname(inputPath)),
    assetBaseDir: dirname(inputPath),
  });
}

export function renderPresentationFromMarkdownAsync(
  markdown: string,
  inputPath: string,
  options: RenderPresentationOptions = {},
): Promise<RenderedPresentation> {
  return renderAsync(markdown, {
    ...options,
    title: basename(inputPath, extname(inputPath)),
    assetBaseDir: dirname(inputPath),
  });
}

export function renderPresentationFromFile(
  inputPath: string,
  options: RenderPresentationOptions = {},
): RenderedPresentation {
  const markdown = readFileSync(inputPath, "utf8");
  return renderPresentationFromMarkdown(markdown, inputPath, options);
}
