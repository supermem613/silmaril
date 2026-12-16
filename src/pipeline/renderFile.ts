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

function assemblePresentation(
  board: BoardIR,
  slides: readonly PresentationSlide[],
  options: RenderOptions,
  footer?: { left?: string; right?: string },
): RenderedPresentation {
  const html = buildPresentation(slides, {
    documentTitle: board.title,
    documentSubtitle: board.subtitle,
    documentFooter: footer,
    defaultTheme: options.theme ?? board.theme,
    version: options.version,
    repositoryUrl: options.repositoryUrl,
    liveReload: options.liveReload,
  });
  validateBuildOutput(html);
  return { html, slideCount: slides.length };
}

function createDefaultWikiImageResolver(
  baseDirectory: string,
  assetDirs: readonly string[],
): (reference: string) => string {
  return (reference) => resolveAssetInDirectories(reference, baseDirectory, assetDirs) ?? "";
}

function renderFooter(
  footer: BoardIR["footer"],
  options: RenderOptions,
  resolveWikiImage: (source: string) => string,
  references: MarkdownReferences,
): { left?: string; right?: string } | undefined {
  if (!footer) {
    return undefined;
  }
  const assetDirs = options.assetDirs ?? [];
  let left: string | undefined;
  if (footer.left) {
    left = renderMarkdown(
      footer.left,
      (source) => inlineImage(source, options.assetBaseDir ?? process.cwd(), assetDirs),
      resolveWikiImage,
      references,
    );
  }
  let right: string | undefined;
  if (footer.right) {
    right = renderMarkdown(
      footer.right,
      (source) => inlineImage(source, options.assetBaseDir ?? process.cwd(), assetDirs),
      resolveWikiImage,
      references,
    );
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
): Promise<{ left?: string; right?: string } | undefined> {
  if (!footer) {
    return undefined;
  }
  let left: string | undefined;
  if (footer.left) {
    left = await renderMarkdownAsync(footer.left, resolveImage, resolveWikiImage, resolveMermaid, references);
  }
  let right: string | undefined;
  if (footer.right) {
    right = await renderMarkdownAsync(footer.right, resolveImage, resolveWikiImage, resolveMermaid, references);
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
  const resolveLocal = (source: string) => inlineImage(source, baseDir, assetDirs);
  const slides: PresentationSlide[] = [];
  for (const slide of board.slides) {
    const renderedNotes = slide.notes
      ? renderMarkdown(slide.notes, resolveLocal, resolveWikiImage, references)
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
        content: renderMarkdown(slide.body, resolveLocal, resolveWikiImage, references),
        ...(renderedNotes ? { notes: renderedNotes } : {}),
      });
    }
  }
  const footer = renderFooter(board.footer, { ...options, assetDirs }, resolveWikiImage, references);
  return assemblePresentation(board, slides, options, footer);
}

export async function renderAsync(markdown: string, options: RenderOptions = {}): Promise<RenderedPresentation> {
  const board = parseBoard(markdown, options.title ?? "presentation");
  const baseDir = options.assetBaseDir ?? process.cwd();
  const assetDirs = mergeAssetDirs(baseDir, board.assets, options.assetDirs);
  const resolveImage = createAsyncImageResolver(baseDir, { assetDirs });
  const resolveWikiImage = options.resolveWikiImage ?? createDefaultWikiImageResolver(baseDir, assetDirs);
  const references = extractMarkdownReferences(markdown);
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
        ? await renderMarkdownAsync(slide.notes, resolveImage, resolveWikiImage, resolveMermaid, references)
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
          content: await renderMarkdownAsync(slide.body, resolveImage, resolveWikiImage, resolveMermaid, references),
          ...(renderedNotes ? { notes: renderedNotes } : {}),
        });
      }
    }
    const footer = await renderFooterAsync(board.footer, resolveImage, resolveWikiImage, resolveMermaid, references);
    return assemblePresentation(board, slides, options, footer);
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
