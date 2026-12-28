import { renderPresentationFromMarkdownAsync } from '../../src/pipeline/renderFile.js';
import type { PresentationTheme } from '../../src/pipeline/types.js';
import { MERMAID_INIT_OPTIONS, normalizeMermaidSvg } from '../../src/pipeline/mermaidShared.js';
import { dirname, relative } from 'node:path';
import type { FileSystemAdapter, MetadataCache } from 'obsidian';
import mermaid from 'mermaid';
import * as harfbuzz from 'harfbuzzjs';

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
    var documentPage = document.querySelector('[data-silmaril-document]');
    if (documentPage) {
      var sections = Array.prototype.slice.call(documentPage.querySelectorAll('[data-slide-id]'));
      var readSlide = function () {
        if (window.scrollY < 40 && sections.length > 0) {
          var firstTop = sections[0].getBoundingClientRect().top;
          if (firstTop > 80) {
            return { slideId: 'overview', slideIndex: 0 };
          }
        }
        var threshold = window.innerHeight * 0.35;
        var activeIndex = 0;
        for (var index = 0; index < sections.length; index += 1) {
          if (sections[index].getBoundingClientRect().top <= threshold) {
            activeIndex = index;
          }
        }
        var active = sections[activeIndex];
        return active
          ? { slideId: active.getAttribute('data-slide-id') || '', slideIndex: activeIndex + 1 }
          : { slideId: 'overview', slideIndex: 0 };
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
      var scrollFrame = null;
      window.addEventListener('scroll', function () {
        if (scrollFrame !== null) {
          return;
        }
        scrollFrame = window.requestAnimationFrame(function () {
          scrollFrame = null;
          postSlide('silmaril-preview-state');
        });
      }, { passive: true });
      document.addEventListener('dblclick', function (event) {
        var target = event.target;
        if (!target || typeof target.closest !== 'function') {
          return;
        }
        if (target.closest('button, a, input, textarea')) {
          return;
        }
        if (target.closest('[data-slide-id]')) {
          postSlide('silmaril-preview-jump-editor');
        }
      });
      window.addEventListener('message', function (event) {
        var data = event.data;
        if (event.source !== window.parent || !data || typeof data.type !== 'string') {
          return;
        }
        if (data.type === 'silmaril-preview-overview') {
          window.scrollTo({ top: 0, behavior: 'auto' });
          announceReady();
          return;
        }
        if (data.type !== 'silmaril-preview-restore') {
          return;
        }
        if (data.slideId === 'overview') {
          window.scrollTo({ top: 0, behavior: 'auto' });
          announceReady();
          return;
        }
        var target = sections.find(function (section) {
          return section.getAttribute('data-slide-id') === data.slideId;
        });
        if (!target && Number.isInteger(data.slideIndex) && sections.length > 0) {
          var index = Math.max(0, Math.min(data.slideIndex - 1, sections.length - 1));
          target = sections[index];
        }
        if (!target) {
          announceReady();
          return;
        }
        target.scrollIntoView({ block: 'start', behavior: 'auto' });
        announceReady();
      });
      announceReady();
      return;
    }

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
  const closingIndex = html.lastIndexOf(closingBody);
  if (closingIndex === -1) {
    throw new Error('Silmaril presentation is missing its closing body tag.');
  }

  return `${html.slice(0, closingIndex)}${previewBridgeScript}\n${html.slice(closingIndex)}`;
}

// Typical slide decks hold 1-10 Mermaid diagrams; 64 entries cover multiple open notes without unbounded growth.
const MERMAID_SVG_CACHE_LIMIT = 64;
const mermaidSvgCache = new Map<string, string>();
let initializedMermaidFn: typeof mermaid.initialize | undefined;
let cachedMermaidRenderFn: typeof mermaid.render | undefined;

function getCachedMermaidSvg(source: string): string | undefined {
  const cached = mermaidSvgCache.get(source);
  if (cached !== undefined) {
    mermaidSvgCache.delete(source);
    mermaidSvgCache.set(source, cached);
  }
  return cached;
}

function setCachedMermaidSvg(source: string, svg: string): void {
  if (mermaidSvgCache.has(source)) {
    mermaidSvgCache.delete(source);
  } else if (mermaidSvgCache.size >= MERMAID_SVG_CACHE_LIMIT) {
    const oldest = mermaidSvgCache.keys().next().value;
    if (oldest !== undefined) {
      mermaidSvgCache.delete(oldest);
    }
  }
  mermaidSvgCache.set(source, svg);
}

function createObsidianMermaidResolver(): {
  resolve: (source: string) => Promise<string>;
  close: () => Promise<void>;
} {
  let nodeSession: { render(content: string): Promise<string | undefined>; close(): Promise<void> } | undefined;

  return {
    async resolve(source: string): Promise<string> {
      if (typeof document === "undefined") {
        const cached = getCachedMermaidSvg(source);
        if (cached !== undefined) {
          return cached;
        }
        if (!nodeSession) {
          const realMermaid = await import("../../src/pipeline/mermaidReal.js");
          nodeSession = realMermaid.createMermaidSession();
        }
        const svg = await nodeSession.render(source);
        if (!svg) {
          throw new Error("Real Mermaid rendering is unavailable outside the Obsidian browser.");
        }
        setCachedMermaidSvg(source, svg);
        return svg;
      }

      if (cachedMermaidRenderFn !== mermaid.render) {
        mermaidSvgCache.clear();
        cachedMermaidRenderFn = mermaid.render;
      }
      const cached = getCachedMermaidSvg(source);
      if (cached !== undefined) {
        return cached;
      }
      if (initializedMermaidFn !== mermaid.initialize) {
        mermaid.initialize(MERMAID_INIT_OPTIONS);
        initializedMermaidFn = mermaid.initialize;
      }
      let hash = 2166136261;
      for (let index = 0; index < source.length; index += 1) {
        hash ^= source.charCodeAt(index);
        hash = Math.imul(hash, 16777619);
      }
      const renderId = `silmaril-mermaid-${(hash >>> 0).toString(16)}`;
      const result = await mermaid.render(renderId, source);
      const normalized = normalizeMermaidSvg(result.svg);
      setCachedMermaidSvg(source, normalized);
      return normalized;
    },
    async close(): Promise<void> {
      if (nodeSession) {
        const session = nodeSession;
        nodeSession = undefined;
        await session.close();
      }
    },
  };
}

export async function renderStandaloneDeck(
  markdown: string,
  sourcePath: string,
  resolveWikiImage?: (source: string) => string,
  options: RenderDeckOptions = {},
) {
  // CommonJS cannot use the top-level await from the native HarfBuzz ESM entry.
  if ('ready' in harfbuzz) {
    await harfbuzz.ready;
  }
  const mermaidResolver = createObsidianMermaidResolver();
  try {
    return await renderPresentationFromMarkdownAsync(markdown, sourcePath, {
      resolveWikiImage,
      resolveMermaid: mermaidResolver.resolve,
      theme: options.theme,
      assetDirs: options.assetDirs,
    });
  } finally {
    await mermaidResolver.close();
  }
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
