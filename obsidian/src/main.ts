import { FileSystemAdapter, MarkdownView, Notice, Plugin, type Editor } from 'obsidian';
import { writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { SILMARIL_VIEW_TYPE, SilmarilDeckView } from './deckView.js';
import {
  applyEmbeddedReferenceToEditor,
  blobToImageDataUri,
  embedAllImagesInActiveNote,
  EmbedImageModal,
} from './embedImage.js';
import { createWikiImageResolver, renderStandaloneDeck } from './renderAdapter.js';
import {
  DEFAULT_SETTINGS,
  normalizeSettings,
  parseAssetDirList,
  SilmarilSettingTab,
  type SilmarilSettings,
} from './settings.js';
import { insertSnippetIntoEditor, SILMARIL_SNIPPETS } from './snippets.js';

interface ElectronSaveDialog {
  showSaveDialog(options: {
    title?: string;
    defaultPath?: string;
    filters?: { name: string; extensions: string[] }[];
  }): Promise<{ canceled: boolean; filePath?: string }>;
}

// The save dialog lives on the main process and is only reachable from the
// renderer through Electron's remote bridge. Newer Electron drops that bridge,
// so this returns null there and the caller writes beside the note instead.
function getElectronSaveDialog(): ElectronSaveDialog | null {
  const dynamicRequire = (window as unknown as { require?: (id: string) => unknown }).require;
  if (typeof dynamicRequire !== 'function') {
    return null;
  }
  try {
    const electron = dynamicRequire('electron') as
      | { remote?: { dialog?: ElectronSaveDialog } }
      | undefined;
    return electron?.remote?.dialog ?? null;
  } catch {
    return null;
  }
}

export default class SilmarilPlugin extends Plugin {
  private sourceView: MarkdownView | null = null;
  settings: SilmarilSettings = { ...DEFAULT_SETTINGS };

  async onload(): Promise<void> {
    await this.loadSettings();
    this.captureActiveMarkdownView();
    this.registerEvent(
      this.app.workspace.on('active-leaf-change', () =>
        this.captureActiveMarkdownView(),
      ),
    );
    this.registerEvent(
      this.app.workspace.on('file-open', () =>
        this.captureActiveMarkdownView(),
      ),
    );
    this.registerEvent(
      this.app.workspace.on('editor-change', (_editor, info) => {
        if (info instanceof MarkdownView) {
          this.sourceView = info;
        }
      }),
    );
    this.registerEvent(
      this.app.workspace.on('editor-paste', (evt: ClipboardEvent, editor: Editor) => {
        if (!this.settings.autoEmbedPastedImages) {
          return;
        }
        const imageItem = Array.from(evt.clipboardData?.items ?? []).find((item) =>
          item.type.startsWith('image/'),
        );
        const file = imageItem?.getAsFile();
        if (!file) {
          return;
        }
        evt.preventDefault();
        void this.embedBlobIntoEditor(editor, file, file.name || 'pasted-image.png');
      }),
    );

    this.registerView(
      SILMARIL_VIEW_TYPE,
      (leaf) =>
        new SilmarilDeckView(leaf, () => this.resolveSourceView(), {
          getSettings: () => this.settings,
          onPublish: () => this.publishHtml(),
          onEmbedImage: () => this.openEmbedImageModal(),
        }),
    );

    if (typeof this.addSettingTab === 'function') {
      this.addSettingTab(new SilmarilSettingTab(this.app, this));
    }

    this.addCommand({
      id: 'open-silmaril-preview',
      name: 'Open Silmaril preview',
      callback: () => this.activateView(),
    });

    this.addCommand({
      id: 'publish-silmaril-html',
      name: 'Publish HTML',
      callback: () => {
        void this.publishHtml();
      },
    });

    this.addCommand({
      id: 'embed-silmaril-image',
      name: 'Embed image (file or URL)...',
      callback: () => this.openEmbedImageModal(),
    });

    this.addCommand({
      id: 'embed-all-silmaril-images',
      name: 'Embed all images in note',
      callback: () => {
        void this.embedAllImages();
      },
    });

    this.addCommand({
      id: 'paste-embedded-silmaril-image',
      name: 'Paste clipboard image as embedded reference',
      editorCallback: (editor) => {
        void this.pasteClipboardImageAsEmbedded(editor);
      },
    });

    for (const snippet of SILMARIL_SNIPPETS) {
      this.addCommand({
        id: snippet.commandId,
        name: snippet.name,
        editorCallback: (editor) => {
          insertSnippetIntoEditor(editor, snippet);
        },
      });
    }

    this.addRibbonIcon(
      'presentation',
      'Open Silmaril preview',
      () => this.activateView(),
    );
  }

  async loadSettings(): Promise<void> {
    if (typeof this.loadData !== 'function') {
      this.settings = { ...DEFAULT_SETTINGS };
      return;
    }
    const stored = (await this.loadData()) as Partial<SilmarilSettings> | null | undefined;
    this.settings = normalizeSettings(stored);
  }

  async saveSettings(): Promise<void> {
    this.settings = normalizeSettings(this.settings);
    if (typeof this.saveData === 'function') {
      await this.saveData(this.settings);
    }
    for (const leaf of this.app.workspace.getLeavesOfType(SILMARIL_VIEW_TYPE)) {
      if (leaf.view instanceof SilmarilDeckView) {
        leaf.view.refreshNow();
      }
    }
  }

  onunload(): void {
    this.app.workspace.detachLeavesOfType(SILMARIL_VIEW_TYPE);
  }

  private async activateView(): Promise<void> {
    this.captureActiveMarkdownView();
    const existingLeaf = this.app.workspace.getLeavesOfType(SILMARIL_VIEW_TYPE)[0];
    const leaf =
      existingLeaf ?? this.app.workspace.getLeaf('split', 'vertical');

    if (existingLeaf === undefined) {
      await leaf.setViewState({
        type: SILMARIL_VIEW_TYPE,
        active: true,
      });
    }

    await this.app.workspace.revealLeaf(leaf);
  }

  private captureActiveMarkdownView(): void {
    const activeView = this.app.workspace.getActiveViewOfType(MarkdownView);
    if (activeView !== null) {
      this.sourceView = activeView;
    }
  }

  private resolveSourceView(): MarkdownView | null {
    this.captureActiveMarkdownView();
    if (
      this.sourceView !== null &&
      typeof this.app.workspace.getLeavesOfType === 'function'
    ) {
      const markdownLeaves = this.app.workspace.getLeavesOfType('markdown');
      const stillOpen = markdownLeaves.some((leaf) => leaf.view === this.sourceView);
      if (!stillOpen) {
        const fallback = markdownLeaves.find((leaf) => leaf.view instanceof MarkdownView);
        this.sourceView = fallback?.view instanceof MarkdownView ? fallback.view : null;
      }
    }
    return this.sourceView;
  }

  private openEmbedImageModal(): void {
    const view = this.resolveSourceView();
    if (view === null) {
      new Notice('Silmaril: open a Markdown note before embedding an image.');
      return;
    }
    new EmbedImageModal(
      this.app,
      view,
      parseAssetDirList(this.settings.assetDirs),
    ).open();
  }

  private async embedAllImages(): Promise<void> {
    const view = this.resolveSourceView();
    if (view === null) {
      new Notice('Silmaril: open a Markdown note before embedding images.');
      return;
    }
    try {
      const result = await embedAllImagesInActiveNote(
        this.app,
        view,
        parseAssetDirList(this.settings.assetDirs),
      );
      new Notice(
        `Silmaril: embedded ${result.embeddedCount} image(s) (${result.skippedCount} already embedded).`,
      );
    } catch (error) {
      new Notice(
        `Silmaril embed failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  private async pasteClipboardImageAsEmbedded(editor: Editor): Promise<void> {
    try {
      if (typeof navigator === 'undefined' || !navigator.clipboard?.read) {
        throw new Error('Clipboard image read is unavailable in this environment.');
      }
      const items = await navigator.clipboard.read();
      for (const item of items) {
        const imageType = item.types.find((type) => type.startsWith('image/'));
        if (imageType) {
          const blob = await item.getType(imageType);
          await this.embedBlobIntoEditor(editor, blob, 'clipboard-image.png');
          return;
        }
      }
      new Notice('Silmaril: no image found on the clipboard.');
    } catch (error) {
      new Notice(
        `Silmaril clipboard embed failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  private async embedBlobIntoEditor(
    editor: Editor,
    blob: Blob,
    name: string,
  ): Promise<void> {
    try {
      const dataUri = await blobToImageDataUri(blob, name);
      const inserted = applyEmbeddedReferenceToEditor(editor, {
        dataUri,
        alt: name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
        id: name.replace(/\.[^.]+$/, ''),
      });
      new Notice(`Silmaril embedded ${inserted.inlineTag}`);
    } catch (error) {
      new Notice(
        `Silmaril image embed failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  private async publishHtml(): Promise<void> {
    const view = this.resolveSourceView();
    if (view === null || view.file === null) {
      new Notice('Silmaril: open a Markdown deck before publishing.');
      return;
    }

    const adapter = this.app.vault.adapter;
    if (!(adapter instanceof FileSystemAdapter)) {
      new Notice('Silmaril requires a desktop file-system vault to publish.');
      return;
    }

    try {
      const sourcePath = adapter.getFullPath(view.file.path);
      const resolveWikiImage = createWikiImageResolver(this.app.metadataCache, adapter, view.file.path);
      const assetDirs = parseAssetDirList(this.settings.assetDirs).map((dir) =>
        typeof adapter.getBasePath === 'function' ? resolve(adapter.getBasePath(), dir) : dir,
      );
      const { html } = await renderStandaloneDeck(view.editor.getValue(), sourcePath, resolveWikiImage, {
        theme: this.settings.defaultTheme === 'deck' ? undefined : this.settings.defaultTheme,
        assetDirs,
      });

      const defaultName = `${view.file.basename}.html`;
      const savedPath = await this.writePublishedDeck(
        html,
        defaultName,
        view.file.path,
        adapter,
      );
      if (savedPath !== null) {
        new Notice(`Silmaril published to ${savedPath}`);
      }
    } catch (error) {
      new Notice(
        `Silmaril publish failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  private async writePublishedDeck(
    html: string,
    defaultName: string,
    sourceVaultPath: string,
    adapter: FileSystemAdapter,
  ): Promise<string | null> {
    const dialog = getElectronSaveDialog();
    if (dialog !== null) {
      const noteDirectory = dirname(adapter.getFullPath(sourceVaultPath));
      const result = await dialog.showSaveDialog({
        title: 'Publish Silmaril HTML',
        defaultPath: join(noteDirectory, defaultName),
        filters: [{ name: 'HTML', extensions: ['html'] }],
      });
      if (result.canceled || result.filePath === undefined) {
        return null;
      }
      await writeFile(result.filePath, html, 'utf8');
      return result.filePath;
    }

    // Without a native picker, write beside the note so the artifact is always
    // discoverable in the vault.
    const parent = dirname(sourceVaultPath);
    const targetVaultPath = parent === '.' ? defaultName : `${parent}/${defaultName}`;
    await adapter.write(targetVaultPath, html);
    return targetVaultPath;
  }
}
