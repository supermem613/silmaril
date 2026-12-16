import { App, FileSystemAdapter, MarkdownView, Modal, Notice, type Editor } from 'obsidian';
import { dirname, resolve } from 'node:path';
import { embedMarkdownImages, insertEmbeddedReference } from '../../src/pipeline/embed.js';
import { createAsyncImageResolver, normalizeImageDataUri } from '../../src/pipeline/inline.js';
import { createWikiImageResolver } from './renderAdapter.js';

export interface EmbedInsertionInput {
  readonly dataUri: string;
  readonly alt?: string;
  readonly id?: string;
  readonly size?: string;
}

export interface EmbeddedNoteInsertResult {
  readonly refId: string;
  readonly inlineTag: string;
}

/**
 * Inserts `![Alt|size][id]` at the active cursor and appends `[id]: data:...`
 * at the bottom of the note without moving the editor scroll position to EOF.
 */
export function applyEmbeddedReferenceToEditor(
  editor: Pick<Editor, 'getValue' | 'replaceSelection' | 'lastLine' | 'getLine' | 'replaceRange'>,
  input: EmbedInsertionInput,
): EmbeddedNoteInsertResult {
  const initialMarkdown = editor.getValue();
  const { refId, inlineTag } = insertEmbeddedReference(initialMarkdown, {
    dataUri: input.dataUri,
    alt: input.alt,
    id: input.id,
    size: input.size,
  });

  const normalizedDataUri = normalizeImageDataUri(input.dataUri);
  if (!normalizedDataUri) {
    throw new Error('Unsupported or malformed image data URI.');
  }

  editor.replaceSelection(inlineTag);

  const updatedMarkdown = editor.getValue();
  const lastLineIndex = editor.lastLine();
  const lastLineText = editor.getLine(lastLineIndex);
  const trailingWhitespace = updatedMarkdown.endsWith('\n\n')
    ? ''
    : updatedMarkdown.endsWith('\n')
      ? '\n'
      : '\n\n';
  editor.replaceRange(
    `${trailingWhitespace}[${refId}]: ${normalizedDataUri}\n`,
    { line: lastLineIndex, ch: lastLineText.length },
  );

  return { refId, inlineTag };
}

export async function blobToImageDataUri(blob: Blob, fallbackName = 'image.png'): Promise<string> {
  const buffer = Buffer.from(await blob.arrayBuffer());
  const rawType = (blob.type || '').trim().toLowerCase();
  const mimeType = rawType.startsWith('image/')
    ? rawType
    : fallbackName.toLowerCase().endsWith('.svg')
      ? 'image/svg+xml'
      : fallbackName.toLowerCase().endsWith('.jpg') || fallbackName.toLowerCase().endsWith('.jpeg')
        ? 'image/jpeg'
        : fallbackName.toLowerCase().endsWith('.webp')
          ? 'image/webp'
          : fallbackName.toLowerCase().endsWith('.gif')
            ? 'image/gif'
            : fallbackName.toLowerCase().endsWith('.avif')
              ? 'image/avif'
              : 'image/png';
  const dataUri = `data:${mimeType};base64,${buffer.toString('base64')}`;
  const normalized = normalizeImageDataUri(dataUri);
  if (!normalized) {
    throw new Error(`Unsupported image MIME type "${mimeType}".`);
  }
  return normalized;
}

export async function embedAllImagesInActiveNote(
  app: App,
  view: MarkdownView,
  assetDirs: readonly string[],
): Promise<{ embeddedCount: number; skippedCount: number }> {
  const file = view.file;
  if (file === null) {
    throw new Error('Open a Markdown note before embedding images.');
  }
  if (!(app.vault.adapter instanceof FileSystemAdapter)) {
    throw new Error('Embedding images requires a desktop file-system vault.');
  }

  const adapter = app.vault.adapter;
  const fullNotePath = adapter.getFullPath(file.path);
  const baseDirectory = dirname(fullNotePath);
  const resolvedAssetDirs = assetDirs.map((dir) => resolve(adapter.getBasePath(), dir));
  const resolveWikiImage = createWikiImageResolver(app.metadataCache, adapter, file.path);

  const originalPath = file.path;
  const original = view.editor.getValue();
  const result = await embedMarkdownImages(original, {
    baseDirectory,
    assetDirs: resolvedAssetDirs,
    resolveWikiImage: (ref) => {
      try {
        return decodeURIComponent(resolveWikiImage(ref));
      } catch {
        return ref;
      }
    },
  });

  // Guard against switching notes or editing while async image fetching ran.
  if (view.file?.path !== originalPath) {
    throw new Error('The active note changed while embedding images. Re-run Embed all images on the target note.');
  }
  if (view.editor.getValue() !== original) {
    throw new Error('The note was edited while embedding images. Re-run Embed all images so recent edits are not overwritten.');
  }

  if (result.markdown !== original) {
    const cursor = view.editor.getCursor();
    view.editor.setValue(result.markdown);
    view.editor.setCursor(cursor);
  }

  return {
    embeddedCount: result.embeddedCount,
    skippedCount: result.skippedCount,
  };
}

export class EmbedImageModal extends Modal {
  private readonly view: MarkdownView;
  private readonly assetDirs: readonly string[];

  constructor(app: App, view: MarkdownView, assetDirs: readonly string[]) {
    super(app);
    this.view = view;
    this.assetDirs = assetDirs;
  }

  onOpen(): void {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass('silmaril-embed-modal');

    const title = contentEl.createEl('h3', { text: 'Embed image into note' });
    title.className = 'silmaril-embed-modal__title';

    const subtitle = contentEl.createEl('p', {
      text: 'Pick a local image file or paste an image URL / path. Silmaril inserts ![Alt][id] at the cursor and appends the data URI at the bottom of the note.',
    });
    subtitle.className = 'silmaril-embed-modal__hint';

    let selectedFile: File | null = null;

    const fileGroup = contentEl.createDiv({ cls: 'silmaril-embed-modal__field' });
    fileGroup.createEl('label', { text: 'Local image file' });
    const fileInput = fileGroup.createEl('input', { type: 'file' });
    fileInput.accept = 'image/png,image/jpeg,image/gif,image/webp,image/svg+xml,image/avif';

    const urlGroup = contentEl.createDiv({ cls: 'silmaril-embed-modal__field' });
    urlGroup.createEl('label', { text: 'Or image URL / vault path' });
    const urlInput = urlGroup.createEl('input', {
      type: 'text',
      placeholder: 'https://example.com/diagram.png or assets/chart.svg',
    });

    const altGroup = contentEl.createDiv({ cls: 'silmaril-embed-modal__field' });
    altGroup.createEl('label', { text: 'Alt text (optional)' });
    const altInput = altGroup.createEl('input', {
      type: 'text',
      placeholder: 'Architecture diagram',
    });

    const row = contentEl.createDiv({ cls: 'silmaril-embed-modal__row' });
    const sizeGroup = row.createDiv({ cls: 'silmaril-embed-modal__field' });
    sizeGroup.createEl('label', { text: 'Size / align hint (optional)' });
    const sizeInput = sizeGroup.createEl('input', {
      type: 'text',
      placeholder: '520 or 480x320|right or inline',
    });

    const idGroup = row.createDiv({ cls: 'silmaril-embed-modal__field' });
    idGroup.createEl('label', { text: 'Reference ID (optional)' });
    const idInput = idGroup.createEl('input', {
      type: 'text',
      placeholder: 'arch-diagram',
    });

    const errorEl = contentEl.createDiv({ cls: 'silmaril-embed-modal__error' });
    errorEl.hidden = true;

    fileInput.addEventListener('change', () => {
      selectedFile = fileInput.files?.[0] ?? null;
      if (selectedFile && !altInput.value.trim()) {
        altInput.value = selectedFile.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
      }
      if (selectedFile && !idInput.value.trim()) {
        idInput.value = selectedFile.name.replace(/\.[^.]+$/, '');
      }
    });

    const actions = contentEl.createDiv({ cls: 'silmaril-embed-modal__actions' });
    const cancelButton = actions.createEl('button', { text: 'Cancel', type: 'button' });
    const embedButton = actions.createEl('button', {
      text: 'Embed image',
      type: 'button',
      cls: 'mod-cta',
    });

    cancelButton.addEventListener('click', () => this.close());

    embedButton.addEventListener('click', async () => {
      errorEl.hidden = true;
      errorEl.textContent = '';
      embedButton.disabled = true;

      try {
        let dataUri: string;
        let inferredId = idInput.value.trim() || undefined;
        let inferredAlt = altInput.value.trim() || undefined;

        if (selectedFile) {
          dataUri = await blobToImageDataUri(selectedFile, selectedFile.name);
          inferredId ??= selectedFile.name.replace(/\.[^.]+$/, '');
        } else {
          const source = urlInput.value.trim();
          if (!source) {
            throw new Error('Choose a local image file or enter an image URL or path.');
          }
          const normalizedDirect = normalizeImageDataUri(source);
          if (normalizedDirect) {
            dataUri = normalizedDirect;
          } else {
            const adapter = this.app.vault.adapter;
            const fullNotePath =
              this.view.file && adapter instanceof FileSystemAdapter
                ? adapter.getFullPath(this.view.file.path)
                : process.cwd();
            const baseDirectory =
              this.view.file && adapter instanceof FileSystemAdapter
                ? dirname(fullNotePath)
                : process.cwd();
            const resolvedAssetDirs =
              adapter instanceof FileSystemAdapter
                ? this.assetDirs.map((dir) => resolve(adapter.getBasePath(), dir))
                : [];
            const resolver = createAsyncImageResolver(baseDirectory, {
              assetDirs: resolvedAssetDirs,
            });
            dataUri = await resolver(source);
          }
          inferredId ??= source;
          inferredAlt ??= '';
        }

        const inserted = applyEmbeddedReferenceToEditor(this.view.editor, {
          dataUri,
          alt: inferredAlt,
          id: inferredId,
          size: sizeInput.value.trim() || undefined,
        });
        new Notice(`Embedded image as ${inserted.inlineTag}`);
        this.close();
      } catch (error) {
        errorEl.textContent = error instanceof Error ? error.message : String(error);
        errorEl.hidden = false;
        embedButton.disabled = false;
      }
    });
  }

  onClose(): void {
    this.contentEl.empty();
  }
}
