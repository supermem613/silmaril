import { renderPresentationFromMarkdownAsync } from '../../src/pipeline/renderFile.js';
import type { PresentationTheme } from '../../src/pipeline/types.js';
import { MERMAID_INIT_OPTIONS, normalizeMermaidSvg } from '../../src/pipeline/mermaidShared.js';
import { dirname, relative } from 'node:path';
import type { FileSystemAdapter, MetadataCache } from 'obsidian';
import mermaid from 'mermaid';

export { normalizeMermaidSvg };

export interface RenderDeckOptions {
  readonly theme?: PresentationTheme;
  readonly assetDirs?: readonly string[];
}

export function createWikiImageResolver(
  metadataCache: Pick<MetadataCache, 'getFirstLinkpathDest'>,
  adapter: Pick<FileSystemAdapter, 'getFullPath'>,
  sourceVaultPath: string,
): (reference: string) => string {
  const directory = dirname(adapter.getFullPath(sourceVaultPath));
  return (reference) => {
    const image = metadataCache.getFirstLinkpathDest(reference, sourceVaultPath);
    if (image === null) {
      throw new Error(`Unable to find image "${reference}" from "${sourceVaultPath}".`);
    }
    return encodeURIComponent(relative(directory, adapter.getFullPath(image.path)));
  };
}

const previewBridgeScript = `
<script>
  (function () {
    var readSlide = function () {
      var steps = Array.prototype.slice.call(document.querySelectorAll('.step'));
      var active = document.querySelector('.step.active');
      return {
        slideId: active ? active.getAttribute('data-id') || '' : '',
        slideIndex: active ? steps.indexOf(active) : 0
      };
    };
    var postSlide = function (type) {
      var slide = readSlide();
      window.parent.postMessage({
        type: type,
        slideId: slide.slideId,
        slideIndex: slide.slideIndex
      }, '*');
    };
    var afterPaint = function (callback) {
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(callback);
      });
    };
    var announceReady = function () {
      afterPaint(function () {
        postSlide('silmaril-preview-ready');
      });
    };

    document.addEventListener('impress:stepenter', function () {
      afterPaint(function () {
        postSlide('silmaril-preview-state');
      });
    });
    document.addEventListener('dblclick', function (event) {
      var target = event.target;
      if (!target || typeof target.closest !== 'function') {
        return;
      }
      if (target.closest('button, a, input, textarea, .presenter-drawer')) {
        return;
      }
      if (target.closest('.step')) {
        postSlide('silmaril-preview-jump-editor');
      }
    });
    window.addEventListener('message', function (event) {
      var data = event.data;
      if (event.source !== window.parent || !data || typeof data.type !== 'string') {
        return;
      }
      if (data.type === 'silmaril-preview-toggle-theme') {
        if (window.__silmarilControls && typeof window.__silmarilControls.toggleTheme === 'function') {
          window.__silmarilControls.toggleTheme();
        } else {
          var themeBtn = document.getElementById('engineering-theme-toggle');
          if (themeBtn && typeof themeBtn.click === 'function') {
            themeBtn.click();
          }
        }
        return;
      }
      if (data.type === 'silmaril-preview-toggle-presenter') {
        if (window.__silmarilControls && typeof window.__silmarilControls.togglePresenter === 'function') {
          window.__silmarilControls.togglePresenter();
        }
        return;
      }
      if (data.type === 'silmaril-preview-overview') {
        if (window.__silmarilControls && typeof window.__silmarilControls.gotoOverview === 'function') {
          window.__silmarilControls.gotoOverview();
        } else if (typeof window.impress === 'function') {
          window.impress().goto('overview');
        }
        return;
      }
      if (data.type !== 'silmaril-preview-restore') {
        return;
      }

      var steps = Array.prototype.slice.call(document.querySelectorAll('.step'));
      var target = steps.find(function (step) {
        return step.getAttribute('data-id') === data.slideId;
      });
      if (!target && Number.isInteger(data.slideIndex) && steps.length > 0) {
        var index = Math.max(0, Math.min(data.slideIndex, steps.length - 1));
        target = steps[index];
      }
      if (!target || typeof window.impress !== 'function') {
        announceReady();
        return;
      }
      if (target.classList.contains('active')) {
        announceReady();
        return;
      }

      var targetObserver = new MutationObserver(function () {
        if (!target.classList.contains('active')) {
          return;
        }
        targetObserver.disconnect();
        announceReady();
      });
      targetObserver.observe(target, {
        attributes: true,
        attributeFilter: ['class']
      });
      window.impress().goto(target, 0);
      if (target.classList.contains('active')) {
        targetObserver.disconnect();
        announceReady();
      }
    });

    announceReady();
  })();
</script>`;

function addPreviewBridge(html: string): string {
  const closingBody = '  </body>';
  if (!html.includes(closingBody)) {
    throw new Error('Silmaril presentation is missing its closing body tag.');
  }

  return html.replace(closingBody, `${previewBridgeScript}\n${closingBody}`);
}

async function renderMermaidInObsidian(source: string): Promise<string> {
  if (typeof document === "undefined") {
    const realMermaid = await import("../../src/pipeline/mermaidReal.js");
    const svg = await realMermaid.renderMermaidBlockAsync(source);
    if (!svg) {
      throw new Error("Real Mermaid rendering is unavailable outside the Obsidian browser.");
    }
    return svg;
  }
  mermaid.initialize(MERMAID_INIT_OPTIONS);
  let hash = 2166136261;
  for (let index = 0; index < source.length; index += 1) {
    hash ^= source.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  const renderId = `silmaril-mermaid-${(hash >>> 0).toString(16)}`;
  const result = await mermaid.render(renderId, source);
  return normalizeMermaidSvg(result.svg);
}

export async function renderStandaloneDeck(
  markdown: string,
  sourcePath: string,
  resolveWikiImage?: (source: string) => string,
  options: RenderDeckOptions = {},
) {
  return renderPresentationFromMarkdownAsync(markdown, sourcePath, {
    resolveWikiImage,
    resolveMermaid: renderMermaidInObsidian,
    theme: options.theme,
    assetDirs: options.assetDirs,
  });
}

export async function renderDeck(
  markdown: string,
  sourcePath: string,
  resolveWikiImage?: (source: string) => string,
  options: RenderDeckOptions = {},
) {
  const presentation = await renderStandaloneDeck(markdown, sourcePath, resolveWikiImage, options);
  return {
    html: addPreviewBridge(presentation.html),
    slideCount: presentation.slideCount,
  };
}
