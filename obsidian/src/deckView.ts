import {
  FileSystemAdapter,
  ItemView,
  MarkdownView,
  Notice,
  WorkspaceLeaf,
} from 'obsidian';
import { resolve } from 'node:path';
import { createWikiImageResolver, renderDeck } from './renderAdapter.js';
import {
  createRenderScheduler,
  RenderScheduler,
  TimerSurface,
} from './renderScheduler.js';
import { createPreviewTransport } from './previewTransport.js';
import {
  DEFAULT_SETTINGS,
  parseAssetDirList,
  type SilmarilSettings,
} from './settings.js';
import { slideRanges } from '../../src/pipeline/parse.js';

export const SILMARIL_VIEW_TYPE = 'silmaril-preview';

export interface SilmarilDeckViewOptions {
  readonly getSettings?: () => SilmarilSettings;
  readonly onPublish?: () => Promise<void> | void;
  readonly onEmbedImage?: () => void;
}

interface RenderRequest {
  readonly requestId: number;
  readonly view: MarkdownView;
}

interface RenderResult {
  readonly requestId: number;
  readonly html: string;
  readonly view: MarkdownView;
  readonly filePath: string;
  readonly markdown: string;
}

export interface PreviewSlideState {
  readonly slideId: string;
  readonly slideIndex: number;
}

interface PreviewFrameMessage extends PreviewSlideState {
  readonly type:
    | 'silmaril-preview-ready'
    | 'silmaril-preview-state'
    | 'silmaril-preview-jump-editor';
}

// Maps a source-editor cursor line to the deck slide it belongs to. Slide
// boundaries come from slideRanges so a cursor and its rendered slide always
// agree on the same id. The rendered deck prepends an overview step, so a
// content slide at parse order N is DOM step N + 1. The preview bridge matches
// on slideId first and only uses slideIndex as a fallback, which keeps both
// lookups correct.
export function slideStateForCursorLine(
  markdown: string,
  cursorLine: number,
): PreviewSlideState {
  const ranges = slideRanges(markdown);
  let matchedOrder = -1;
  for (let order = 0; order < ranges.length; order += 1) {
    if (ranges[order].headingIndex <= cursorLine) {
      matchedOrder = order;
    } else {
      break;
    }
  }
  if (matchedOrder === -1) {
    // A cursor above the first slide heading maps to the zoomed-out board.
    return { slideId: 'overview', slideIndex: 0 };
  }
  return { slideId: ranges[matchedOrder].id, slideIndex: matchedOrder + 1 };
}

/**
 * Inverse of slideStateForCursorLine: maps a preview slide ID back to the
 * 0-based line number of its `## Heading` in the Markdown note.
 */
export function cursorLineForSlideId(
  markdown: string,
  slideId: string,
): number | null {
  if (!slideId || slideId === 'overview') {
    return 0;
  }
  const match = slideRanges(markdown).find((range) => range.id === slideId);
  return match ? match.headingIndex : null;
}

export class SilmarilDeckView extends ItemView {
  private activeSlide: PreviewSlideState | null = null;
  private cursorSyncHandle: number | null = null;
  private errorBannerEl: HTMLElement | null = null;
  private iframe: HTMLIFrameElement | null = null;
  private hasFocusedInitialDeck = false;
  private hasNavigatedDeck = false;
  private isAutoSaving = false;
  private actionsRegistered = false;
  private nextRequestId = 0;
  private lastRenderedSourceView: MarkdownView | null = null;
  private lastRenderedSourcePath: string | null = null;
  private lastRenderedMarkdown: string | null = null;
  private activeRenderTarget: {
    readonly view: MarkdownView;
    readonly filePath: string;
    readonly markdown: string;
  } | null = null;
  private latestRenderRequest: RenderRequest | null = null;
  private pendingIframe: HTMLIFrameElement | null = null;
  private pendingPreviousIframe: HTMLIFrameElement | null = null;
  private pendingRestoreRequested = false;
  private pendingSlideTarget: PreviewSlideState | null = null;
  private resolvePendingNavigation: ((didNavigate: boolean) => void) | null =
    null;
  private readonly previewTransport: ReturnType<typeof createPreviewTransport>;
  private readonly scheduler: RenderScheduler<RenderRequest, RenderResult>;

  constructor(
    leaf: WorkspaceLeaf,
    private readonly getSourceView: () => MarkdownView | null,
    private readonly options: SilmarilDeckViewOptions = {},
  ) {
    super(leaf);

    const adapter = this.getFileSystemAdapter();
    this.previewTransport = createPreviewTransport({
      directory: `${this.app.vault.configDir}/plugins/silmaril-obsidian`,
      fileSystem: {
        mkdir: async (directory) => {
          if (!(await adapter.exists(directory))) {
            await adapter.mkdir(directory);
          }
        },
        rm: async (filePath) => {
          if (await adapter.exists(filePath)) {
            await adapter.remove(filePath);
          }
        },
        writeFile: async (filePath, content) => {
          await adapter.write(filePath, content);
        },
      },
      joinPath: (directory, fileName) => `${directory}/${fileName}`,
      toResourceUrl: (filePath) => adapter.getResourcePath(filePath),
    });

    const timer: TimerSurface = {
      schedule: (callback, delayMs) =>
        window.setTimeout(() => {
          Promise.resolve(callback()).catch((error: unknown) => {
            this.showErrorBanner(`Silmaril preview failed: ${this.errorMessage(error)}`);
          });
        }, delayMs),
      cancel: (handle) => {
        if (typeof handle !== 'number') {
          throw new TypeError('Silmaril preview received an invalid timer handle.');
        }

        window.clearTimeout(handle);
      },
    };

    const settings = this.getSettings();
    this.scheduler = createRenderScheduler<RenderRequest, RenderResult>({
      timer,
      debounceMs: settings.debounceMs,
      getRequestId: (request) => request.requestId,
      getResultRequestId: (result) => result.requestId,
      saveBeforeRender: async (request) => {
        if (!this.getSettings().autoSaveBeforePreview) {
          return;
        }
        this.isAutoSaving = true;
        try {
          await request.view.save();
        } catch (error: unknown) {
          this.invalidateFailedRequest(request);
          throw error;
        } finally {
          this.isAutoSaving = false;
        }
      },
      render: async (request) => {
        try {
          const file = request.view.file;
          if (file === null) {
            throw new Error('The active Markdown editor is not backed by a vault file.');
          }
          const adapter = this.getFileSystemAdapter();
          const sourcePath = adapter.getFullPath(file.path);
          const resolveWikiImage = createWikiImageResolver(this.app.metadataCache, adapter, file.path);
          const currentSettings = this.getSettings();
          const assetDirs = parseAssetDirList(currentSettings.assetDirs).map((dir) =>
            typeof adapter.getBasePath === 'function' ? resolve(adapter.getBasePath(), dir) : dir,
          );
          const markdown = request.view.editor.getValue();
          const rendered = await renderDeck(markdown, sourcePath, resolveWikiImage, {
            theme: currentSettings.defaultTheme === 'deck' ? undefined : currentSettings.defaultTheme,
            assetDirs,
          });
          this.scheduler.complete({
            requestId: request.requestId,
            html: rendered.html,
            view: request.view,
            filePath: file.path,
            markdown,
          });
        } catch (error: unknown) {
          this.invalidateFailedRequest(request);
          throw error;
        }
      },
      applyResult: (result) => {
        const sameSource =
          result.view === this.lastRenderedSourceView &&
          result.filePath === this.lastRenderedSourcePath;
        const targetSlide = sameSource
          ? this.activeSlide
          : slideStateForCursorLine(
              result.markdown,
              result.view.editor.getCursor().line,
            );
        this.activeRenderTarget = {
          view: result.view,
          filePath: result.filePath,
          markdown: result.markdown,
        };
        void this.showDeck(result.html, targetSlide)
          .then((didNavigate) => {
            if (!didNavigate) {
              this.invalidateFailedRequest(result);
              return;
            }
            if (this.latestRenderRequest?.requestId !== result.requestId) {
              return;
            }
            this.clearErrorBanner();
            this.lastRenderedSourceView = result.view;
            this.lastRenderedSourcePath = result.filePath;
            this.lastRenderedMarkdown = result.markdown;
            this.activeRenderTarget = null;
            this.latestRenderRequest = null;
          })
          .catch((error: unknown) => {
            this.invalidateFailedRequest(result);
            this.showErrorBanner(`Silmaril preview failed: ${this.errorMessage(error)}`);
          });
      },
    });
  }

  getViewType(): string {
    return SILMARIL_VIEW_TYPE;
  }

  getDisplayText(): string {
    return 'Silmaril preview';
  }

  getIcon(): string {
    return 'presentation';
  }

  refreshNow(): void {
    this.enqueueActiveView(true);
  }

  jumpToActiveSlideInEditor(slideId?: string): boolean {
    const view = this.getSourceView();
    if (view === null) {
      return false;
    }
    const targetId = slideId ?? this.activeSlide?.slideId ?? 'overview';
    const line = cursorLineForSlideId(view.editor.getValue(), targetId);
    if (line === null) {
      return false;
    }
    view.editor.setCursor({ line, ch: 0 });
    if (typeof view.editor.scrollIntoView === 'function') {
      view.editor.scrollIntoView({ from: { line, ch: 0 }, to: { line, ch: 0 } }, true);
    }
    if (typeof view.editor.focus === 'function') {
      view.editor.focus();
    }
    return true;
  }

  protected async onOpen(): Promise<void> {
    this.contentEl.replaceChildren();
    this.contentEl.classList.add('silmaril-preview');
    this.errorBannerEl = null;
    this.hasFocusedInitialDeck = false;
    this.hasNavigatedDeck = false;
    this.activeSlide = null;

    if (!this.actionsRegistered && typeof this.addAction === 'function') {
      this.actionsRegistered = true;
      this.addAction('layout-grid', 'Overview', () => {
        this.postPreviewCommand('silmaril-preview-overview');
      });
      this.addAction('arrow-left-from-line', 'Jump to slide in editor', () => {
        this.jumpToActiveSlideInEditor();
      });
      this.addAction('sun-moon', 'Toggle dark / light theme', () => {
        this.postPreviewCommand('silmaril-preview-toggle-theme');
      });
      this.addAction('sticky-note', 'Toggle presenter notes', () => {
        this.postPreviewCommand('silmaril-preview-toggle-presenter');
      });
      if (this.options.onEmbedImage) {
        this.addAction('image-plus', 'Embed image into note', () => {
          this.options.onEmbedImage?.();
        });
      }
      this.addAction('refresh-cw', 'Refresh preview', () => {
        this.enqueueActiveView(true);
      });
      if (this.options.onPublish) {
        this.addAction('share', 'Publish standalone HTML', () => {
          void this.options.onPublish?.();
        });
      }
    }

    const iframe = this.createIframe();
    this.contentEl.append(iframe);
    this.iframe = iframe;

    this.registerDomEvent(window, 'message', (event) => {
      this.handlePreviewMessage(event);
    });
    this.registerDomEvent(document, 'selectionchange', () => {
      this.scheduleCursorSync();
    });
    this.registerEvent(
      this.app.workspace.on('editor-change', (_editor, info) => {
        const currentView = this.getSourceView();
        if (info === currentView) {
          this.enqueueActiveView(true);
        } else if (info instanceof MarkdownView) {
          this.enqueueView(info, true);
        }
      }),
    );
    this.registerEvent(
      this.app.workspace.on('active-leaf-change', () => this.enqueueActiveView()),
    );
    this.registerEvent(
      this.app.workspace.on('file-open', () => this.enqueueActiveView()),
    );
    if (typeof this.app.vault.on === 'function') {
      this.registerEvent(
        this.app.vault.on('modify', (file) => {
          if (this.isAutoSaving) {
            return;
          }
          const view = this.getSourceView();
          if (view === null || view.file?.path !== file.path) {
            return;
          }
          const markdown = view.editor.getValue();
          const matchesLastRendered =
            this.lastRenderedSourceView === view &&
            this.lastRenderedSourcePath === file.path &&
            this.lastRenderedMarkdown === markdown;
          const matchesActiveRender =
            this.activeRenderTarget !== null &&
            this.activeRenderTarget.view === view &&
            this.activeRenderTarget.filePath === file.path &&
            this.activeRenderTarget.markdown === markdown;
          if (matchesLastRendered || matchesActiveRender) {
            return;
          }
          this.enqueueActiveView(true);
        }),
      );
      this.registerEvent(
        this.app.vault.on('rename', (file, oldPath) => {
          const view = this.getSourceView();
          if (view === null) {
            return;
          }
          if (
            view.file?.path === file.path ||
            this.lastRenderedSourcePath === oldPath
          ) {
            this.enqueueActiveView(true);
          }
        }),
      );
    }

    this.enqueueActiveView(true);
  }

  protected async onClose(): Promise<void> {
    this.scheduler.dispose();
    this.cancelCursorSync();
    this.cancelPendingNavigation();
    this.clearErrorBanner();
    this.activeSlide = null;
    this.iframe = null;
    this.hasNavigatedDeck = false;
    this.isAutoSaving = false;
    this.lastRenderedSourceView = null;
    this.lastRenderedSourcePath = null;
    this.lastRenderedMarkdown = null;
    this.activeRenderTarget = null;
    await this.previewTransport.dispose();
    this.contentEl.replaceChildren();
  }

  private enqueueActiveView(force = false): void {
    const view = this.getSourceView();
    if (view === null) {
      return;
    }

    this.enqueueView(view, force);
  }

  private enqueueView(view: MarkdownView, force = false): void {
    const currentPath = view.file?.path ?? null;
    if (
      !force &&
      view === this.lastRenderedSourceView &&
      currentPath === this.lastRenderedSourcePath
    ) {
      return;
    }

    const request = {
      requestId: this.nextRequestId + 1,
      view,
    };
    this.nextRequestId = request.requestId;
    this.latestRenderRequest = request;
    this.scheduler.enqueue(request);
  }

  private scheduleCursorSync(): void {
    this.cancelCursorSync();
    // Debounce so a drag-select or held arrow key drives a single navigation
    // after the caret settles rather than one per intermediate position.
    this.cursorSyncHandle = window.setTimeout(() => {
      this.cursorSyncHandle = null;
      this.syncCursorToPreview();
    }, 120);
  }

  private cancelCursorSync(): void {
    if (this.cursorSyncHandle !== null) {
      window.clearTimeout(this.cursorSyncHandle);
      this.cursorSyncHandle = null;
    }
  }

  private syncCursorToPreview(): void {
    const iframe = this.iframe;
    const view = this.getSourceView();
    if (iframe === null || view === null) {
      return;
    }
    // A pending refresh restores its own slide once it lands, so let it settle
    // instead of racing a navigation into an iframe about to be replaced.
    if (this.pendingIframe !== null) {
      return;
    }

    if (
      this.lastRenderedSourceView !== null &&
      (view !== this.lastRenderedSourceView ||
        (view.file?.path ?? null) !== this.lastRenderedSourcePath)
    ) {
      if (this.latestRenderRequest === null) {
        this.enqueueView(view);
      }
      return;
    }

    const target = slideStateForCursorLine(
      view.editor.getValue(),
      view.editor.getCursor().line,
    );
    if (this.activeSlide !== null && this.activeSlide.slideId === target.slideId) {
      return;
    }

    iframe.contentWindow?.postMessage(
      {
        type: 'silmaril-preview-restore',
        slideId: target.slideId,
        slideIndex: target.slideIndex,
      },
      '*',
    );
  }

  private async showDeck(
    html: string,
    targetSlide: PreviewSlideState | null,
  ): Promise<boolean> {
    this.cancelPendingNavigation();
    if (this.iframe === null) {
      return false;
    }

    const sourceUrl = await this.previewTransport.publish(html);
    const currentIframe = this.iframe;
    if (currentIframe === null) {
      return false;
    }
    this.cancelPendingNavigation();

    if (!this.hasNavigatedDeck) {
      if (!this.hasFocusedInitialDeck) {
        currentIframe.addEventListener(
          'load',
          () => {
            this.iframe?.focus();
            this.hasFocusedInitialDeck = true;
          },
          { once: true },
        );
      }
      currentIframe.src = sourceUrl;
      this.hasNavigatedDeck = true;
      return true;
    }

    // Keep the loaded deck visible until Obsidian finishes loading its replacement.
    const pendingIframe = this.createIframe();
    pendingIframe.className =
      'silmaril-preview__frame silmaril-preview__frame--pending';
    this.contentEl.append(pendingIframe);
    this.pendingIframe = pendingIframe;
    this.pendingPreviousIframe = currentIframe;
    this.pendingRestoreRequested = false;
    this.pendingSlideTarget = targetSlide;

    return new Promise<boolean>((resolve) => {
      this.resolvePendingNavigation = resolve;
      pendingIframe.src = sourceUrl;
    });
  }

  private createIframe(): HTMLIFrameElement {
    const iframe = document.createElement('iframe');
    iframe.className = 'silmaril-preview__frame';
    iframe.title = 'Silmaril presentation or document preview';
    // This grants scripts and same-origin access only to our trusted, self-generated deck.
    iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin');
    return iframe;
  }

  private handlePreviewMessage(event: MessageEvent): void {
    const message = this.readPreviewMessage(event.data);
    if (message === null) {
      return;
    }

    if (event.source === this.iframe?.contentWindow) {
      this.activeSlide = {
        slideId: message.slideId,
        slideIndex: message.slideIndex,
      };
      if (message.type === 'silmaril-preview-jump-editor') {
        this.jumpToActiveSlideInEditor(message.slideId);
        return;
      }
      if (this.pendingIframe !== null) {
        this.pendingSlideTarget = this.activeSlide;
        this.pendingRestoreRequested = false;
      }
      return;
    }

    const pendingIframe = this.pendingIframe;
    if (
      pendingIframe === null ||
      event.source !== pendingIframe.contentWindow ||
      message.type !== 'silmaril-preview-ready'
    ) {
      return;
    }

    const target = this.pendingSlideTarget;
    const matchesTarget =
      target === null ||
      message.slideId === target.slideId ||
      message.slideIndex === target.slideIndex;
    if (!matchesTarget && !this.pendingRestoreRequested) {
      this.pendingRestoreRequested = true;
      pendingIframe.contentWindow?.postMessage(
        {
          type: 'silmaril-preview-restore',
          slideId: target.slideId,
          slideIndex: target.slideIndex,
        },
        '*',
      );
      return;
    }

    this.activeSlide = {
      slideId: message.slideId,
      slideIndex: message.slideIndex,
    };
    this.completePendingNavigation();
  }

  private completePendingNavigation(): void {
    const pendingIframe = this.pendingIframe;
    const previousIframe = this.pendingPreviousIframe;
    const resolve = this.resolvePendingNavigation;
    if (
      pendingIframe === null ||
      previousIframe === null ||
      resolve === null
    ) {
      return;
    }

    this.pendingIframe = null;
    this.pendingPreviousIframe = null;
    this.pendingRestoreRequested = false;
    this.pendingSlideTarget = null;
    this.resolvePendingNavigation = null;
    pendingIframe.className = 'silmaril-preview__frame';
    previousIframe.remove();
    this.iframe = pendingIframe;
    resolve(true);
  }

  private cancelPendingNavigation(): void {
    const pendingIframe = this.pendingIframe;
    const resolve = this.resolvePendingNavigation;
    this.pendingIframe = null;
    this.pendingPreviousIframe = null;
    this.pendingRestoreRequested = false;
    this.pendingSlideTarget = null;
    this.resolvePendingNavigation = null;
    pendingIframe?.remove();
    resolve?.(false);
  }

  private readPreviewMessage(data: unknown): PreviewFrameMessage | null {
    if (!this.isRecord(data)) {
      return null;
    }

    const type = data.type;
    const slideId = data.slideId;
    const slideIndex = data.slideIndex;
    if (
      (type !== 'silmaril-preview-ready' &&
        type !== 'silmaril-preview-state' &&
        type !== 'silmaril-preview-jump-editor') ||
      typeof slideId !== 'string' ||
      typeof slideIndex !== 'number' ||
      !Number.isInteger(slideIndex) ||
      slideIndex < 0
    ) {
      return null;
    }

    return {
      type,
      slideId,
      slideIndex,
    };
  }

  private postPreviewCommand(
    type:
      | 'silmaril-preview-overview'
      | 'silmaril-preview-toggle-theme'
      | 'silmaril-preview-toggle-presenter',
  ): void {
    this.iframe?.contentWindow?.postMessage({ type }, '*');
  }

  private getSettings(): SilmarilSettings {
    return this.options.getSettings?.() ?? DEFAULT_SETTINGS;
  }

  private showErrorBanner(message: string): void {
    try {
      this.clearErrorBanner();
      const banner = document.createElement('div');
      banner.className = 'silmaril-preview__error';
      banner.setAttribute('role', 'alert');

      const textEl = document.createElement('div');
      textEl.className = 'silmaril-preview__error-text';
      textEl.textContent = message;

      const actionsEl = document.createElement('div');
      actionsEl.className = 'silmaril-preview__error-actions';

      const retryButton = document.createElement('button');
      retryButton.type = 'button';
      retryButton.textContent = 'Retry';
      retryButton.addEventListener('click', () => {
        this.clearErrorBanner();
        this.enqueueActiveView(true);
      });

      const dismissButton = document.createElement('button');
      dismissButton.type = 'button';
      dismissButton.textContent = 'Dismiss';
      dismissButton.addEventListener('click', () => {
        this.clearErrorBanner();
      });

      actionsEl.append(retryButton, dismissButton);
      banner.append(textEl, actionsEl);
      this.contentEl.append(banner);
      this.errorBannerEl = banner;
    } catch {
      new Notice(message);
    }
  }

  private clearErrorBanner(): void {
    if (this.errorBannerEl !== null) {
      this.errorBannerEl.remove();
      this.errorBannerEl = null;
    }
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
  }

  private invalidateFailedRequest(request: RenderRequest): void {
    if (this.latestRenderRequest?.requestId !== request.requestId) {
      return;
    }

    this.latestRenderRequest = null;
    this.activeRenderTarget = null;
    if (this.lastRenderedSourceView === request.view) {
      this.lastRenderedSourceView = null;
      this.lastRenderedSourcePath = null;
      this.lastRenderedMarkdown = null;
    }
  }

  private getFileSystemAdapter(): FileSystemAdapter {
    if (!(this.app.vault.adapter instanceof FileSystemAdapter)) {
      throw new Error('Silmaril preview requires a desktop file-system vault.');
    }

    return this.app.vault.adapter;
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}
