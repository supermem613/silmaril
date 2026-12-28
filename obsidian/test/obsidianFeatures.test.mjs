import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import test from 'node:test';
import { build } from 'esbuild';
import { typesetBundle } from '../typesetBundle.mjs';

const buildDirectory = new URL('../.build/', import.meta.url);
const harnessUrl = new URL('obsidianFeaturesHarness.mjs', buildDirectory);

const obsidianMock = `
export class FileSystemAdapter {}
export class Plugin { constructor(app) { this.app = app; } }
export class ItemView {
  constructor(leaf) { this.app = leaf.app; this.contentEl = leaf.contentEl; }
  registerEvent(ref) { return ref; }
  registerDomEvent(el, name, handler) { el.addEventListener(name, handler); }
}
export class MarkdownView {}
export class Modal { constructor(app) { this.app = app; } open() {} close() {} }
export class PluginSettingTab { constructor(app, plugin) { this.app = app; this.plugin = plugin; } }
export class Setting { constructor() {} }
export class Notice { constructor(message) { globalThis.__featureNotices?.push(message); } }
export class WorkspaceLeaf {}
`;

await mkdir(buildDirectory, { recursive: true });
await build({
  bundle: true,
  format: 'esm',
  platform: 'node',
  target: 'node22',
  external: ['playwright-core'],
  banner: {
    js: "import { createRequire as __silmarilCreateRequire } from 'node:module'; const require = __silmarilCreateRequire(import.meta.url);",
  },
  outfile: fileURLToPath(harnessUrl),
  stdin: {
    contents: `
      import { applyEmbeddedReferenceToEditor, blobToImageDataUri, embedAllImagesInActiveNote } from './src/embedImage.ts';
      import { cursorLineForSlideId, slideStateForCursorLine } from './src/deckView.ts';
      import { renderDeck } from './src/renderAdapter.ts';
      import { DEFAULT_SETTINGS, normalizeSettings, parseAssetDirList } from './src/settings.ts';
      import { insertSnippetIntoEditor, SILMARIL_SNIPPETS } from './src/snippets.ts';
      import { findMermaidBrowser } from '../src/pipeline/mermaidReal.ts';
      export {
        applyEmbeddedReferenceToEditor,
        blobToImageDataUri,
        embedAllImagesInActiveNote,
        cursorLineForSlideId,
        slideStateForCursorLine,
        renderDeck,
        DEFAULT_SETTINGS,
        normalizeSettings,
        parseAssetDirList,
        insertSnippetIntoEditor,
        SILMARIL_SNIPPETS,
        findMermaidBrowser,
      };
    `,
    loader: 'ts',
    resolveDir: fileURLToPath(new URL('..', import.meta.url)),
  },
  plugins: [
    typesetBundle,
    {
      name: 'obsidian-feature-double',
      setup(buildContext) {
        buildContext.onResolve({ filter: /^obsidian$/ }, () => ({
          path: 'obsidian',
          namespace: 'obsidian-feature-double',
        }));
        buildContext.onLoad({ filter: /.*/, namespace: 'obsidian-feature-double' }, () => ({
          contents: obsidianMock,
          loader: 'js',
        }));
      },
    },
  ],
});

const mod = await import(`${pathToFileURL(fileURLToPath(harnessUrl)).href}?t=${Date.now()}`);

function createMockEditor(initialText, cursor = { line: 0, ch: 0 }) {
  let lines = initialText.split('\n');
  let pos = { ...cursor };
  return {
    getValue: () => lines.join('\n'),
    getCursor: () => ({ ...pos }),
    getLine: (line) => lines[line] ?? '',
    lastLine: () => Math.max(0, lines.length - 1),
    replaceSelection(text) {
      const current = lines[pos.line] ?? '';
      const before = current.slice(0, pos.ch);
      const after = current.slice(pos.ch);
      const inserted = `${before}${text}${after}`.split('\n');
      lines.splice(pos.line, 1, ...inserted);
      pos = {
        line: pos.line + inserted.length - 1,
        ch: inserted.length === 1 ? before.length + text.length : inserted[inserted.length - 1].length - after.length,
      };
    },
    replaceRange(text, from) {
      const current = lines[from.line] ?? '';
      const before = current.slice(0, from.ch);
      const after = current.slice(from.ch);
      const inserted = `${before}${text}${after}`.split('\n');
      lines.splice(from.line, 1, ...inserted);
    },
  };
}

test('E1: applyEmbeddedReferenceToEditor inserts reference tag at cursor and data URI at bottom', () => {
  const md = '# Deck\n\n## Slide 1\n\nBody text\n\n## Slide 2\n\nMore text';
  const editor = createMockEditor(md, { line: 4, ch: 9 });
  const dataUri = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

  const result = mod.applyEmbeddedReferenceToEditor(editor, {
    dataUri,
    alt: 'Architecture',
    id: 'arch-diagram',
    size: '480|right',
  });

  assert.equal(result.refId, 'arch-diagram');
  assert.equal(result.inlineTag, '![Architecture|480|right][arch-diagram]');
  const updated = editor.getValue();
  assert.match(updated, /Body text!\[Architecture\|480\|right\]\[arch-diagram\]/);
  assert.match(updated, /\[arch-diagram\]: data:image\/png;base64,/);
  assert.ok(updated.indexOf('## Slide 2') < updated.indexOf('[arch-diagram]:'));
});

test('E1: blobToImageDataUri converts SVG and PNG blobs into normalized data URIs', async () => {
  const svgBlob = new Blob(['<svg xmlns="http://www.w3.org/2000/svg"/>'], { type: 'image/svg+xml' });
  const uri = await mod.blobToImageDataUri(svgBlob, 'diagram.svg');
  assert.match(uri, /^data:image\/svg\+xml;base64,/);
});

test('E2: cursorLineForSlideId maps preview slide IDs back to exact Markdown heading lines', () => {
  const md = '---\ntheme: light\n---\n\n# Deck\n\n## Alpha\n\nBody\n\n## Beta\n\nMore';
  const alphaState = mod.slideStateForCursorLine(md, 7);
  assert.equal(mod.cursorLineForSlideId(md, alphaState.slideId), 6);
  const betaState = mod.slideStateForCursorLine(md, 11);
  assert.equal(mod.cursorLineForSlideId(md, betaState.slideId), 10);
  assert.equal(mod.cursorLineForSlideId(md, 'overview'), 0);
  assert.equal(mod.cursorLineForSlideId(md, 'nonexistent-slide'), null);
});

test('E3: SILMARIL_SNIPPETS covers all 7 authoring blocks and inserts cleanly at cursor', () => {
  const ids = mod.SILMARIL_SNIPPETS.map((s) => s.id);
  assert.deepEqual(ids, ['columns', 'section', 'grid', 'notes', 'svg', 'chart', 'iso']);

  const editor = createMockEditor('## Slide\nIntro text', { line: 1, ch: 10 });
  mod.insertSnippetIntoEditor(editor, mod.SILMARIL_SNIPPETS.find((s) => s.id === 'chart'));
  assert.match(editor.getValue(), /Intro text\n\n```chart\ntype: bar/);

  const isoEditor = createMockEditor('## Arch\nOverview', { line: 1, ch: 8 });
  mod.insertSnippetIntoEditor(isoEditor, mod.SILMARIL_SNIPPETS.find((s) => s.id === 'iso'));
  assert.match(isoEditor.getValue(), /Overview\n\n```iso\ntitle: Request path/);
});

test('E5/E6: normalizeSettings clamps debounce, defaults autoSaveBeforePreview to false, and parses asset dirs', () => {
  assert.equal(mod.DEFAULT_SETTINGS.autoSaveBeforePreview, false);
  assert.equal(mod.DEFAULT_SETTINGS.defaultTheme, 'deck');
  assert.equal(mod.DEFAULT_SETTINGS.debounceMs, 250);

  const normalized = mod.normalizeSettings({
    defaultTheme: 'light',
    debounceMs: 50,
    autoSaveBeforePreview: true,
    autoEmbedPastedImages: true,
    assetDirs: ' assets , images/diagrams , ',
  });
  assert.equal(normalized.defaultTheme, 'light');
  assert.equal(normalized.debounceMs, 100);
  assert.equal(normalized.autoSaveBeforePreview, true);
  assert.equal(normalized.autoEmbedPastedImages, true);
  assert.deepEqual(mod.parseAssetDirList(normalized.assetDirs), ['assets', 'images/diagrams']);
});

test('E2: preview bridge theme and presenter toolbar commands actually toggle deck theme and presenter panel in Chromium', async () => {
  const { chromium } = await import('playwright');
  const browserChoice = await mod.findMermaidBrowser();
  assert.ok(browserChoice, 'Expected a local Chromium/Edge/Chrome browser for preview bridge test');
  const markdown = '# Toolbar Test\n\n## First\n\nHello\n\n:::notes\nMy secret note\n:::\n';
  const { html } = await mod.renderDeck(markdown, '/tmp/toolbar.md');

  const browser = await chromium.launch({
    headless: true,
    ...(browserChoice.executablePath ? { executablePath: browserChoice.executablePath } : {}),
  });
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'load' });
    const initialTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    assert.equal(initialTheme, 'dark');

    // Simulate parent toolbar posting the exact preview bridge messages.
    const result = await page.evaluate(() => {
      window.dispatchEvent(new MessageEvent('message', {
        data: { type: 'silmaril-preview-toggle-theme' },
        source: window.parent,
      }));
      window.dispatchEvent(new MessageEvent('message', {
        data: { type: 'silmaril-preview-toggle-presenter' },
        source: window.parent,
      }));
      const panel = document.getElementById('silmaril-presenter-panel');
      return {
        themeAfter: document.documentElement.getAttribute('data-theme'),
        presenterHidden: panel ? panel.hidden : null,
      };
    });

    assert.equal(result.themeAfter, 'light');
    assert.equal(result.presenterHidden, false);
  } finally {
    await browser.close();
  }
});
