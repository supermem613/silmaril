import { existsSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import { homedir } from "node:os";
import { join } from "node:path";
import { MERMAID_INIT_OPTIONS, normalizeMermaidSvg } from "./mermaidShared.js";

export type MermaidRenderStage =
  | "browser-selection"
  | "browser-launch"
  | "page-create"
  | "page-set-content"
  | "script-load"
  | "mermaid-render"
  | "svg-normalize"
  | "page-close"
  | "browser-close"
  | "success";

export type MermaidBrowserSource = "system" | "playwright" | "none";

export interface MermaidRenderDiagnostic {
  stage: MermaidRenderStage;
  browserSource: MermaidBrowserSource;
  executablePath?: string;
  executableExists?: boolean;
  browserVersion?: string;
  platform: NodeJS.Platform;
  arch: string;
  nodeVersion: string;
  playwrightBrowsersPath: string | undefined;
  error?: {
    name: string;
    message: string;
    stack?: string;
  };
}

export type MermaidRenderDiagnosticCallback = (diagnostic: MermaidRenderDiagnostic) => void;

interface BrowserSelection {
  browserSource: Exclude<MermaidBrowserSource, "none">;
  executablePath: string;
}

function findEdgeExecutable(): BrowserSelection | undefined {
  const candidates = [
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  ];
  const executablePath = candidates.find((candidate) => existsSync(candidate));
  return executablePath
    ? { browserSource: "system", executablePath }
    : undefined;
}

async function findPlaywrightExecutable(): Promise<BrowserSelection | undefined> {
  try {
    const { chromium } = await import("playwright-core");
    const executable = chromium.executablePath();
    if (existsSync(executable)) {
      return { browserSource: "playwright", executablePath: executable };
    }
  } catch {
    // Continue with known browser-cache layouts when the package API cannot resolve a browser.
  }

  const cacheRoots = [
    join(homedir(), "AppData", "Local", "ms-playwright"),
    join(homedir(), ".cache", "ms-playwright"),
    join(homedir(), "Library", "Caches", "ms-playwright"),
    join(process.cwd(), "node_modules", "playwright-core", ".local-browsers"),
  ];
  for (const cacheRoot of cacheRoots) {
    if (!existsSync(cacheRoot)) {
      continue;
    }
    const revisions = readdirSync(cacheRoot, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && (
        entry.name.startsWith("chromium-")
        || entry.name.startsWith("chromium_headless_shell-")
      ))
      .sort((left, right) => right.name.localeCompare(left.name));
    for (const revision of revisions) {
      const candidates = [
        join(cacheRoot, revision.name, "chrome-win64", "chrome.exe"),
        join(cacheRoot, revision.name, "chrome-win", "chrome.exe"),
        join(cacheRoot, revision.name, "chrome-linux", "chrome"),
        join(cacheRoot, revision.name, "chrome-linux64", "chrome"),
        join(cacheRoot, revision.name, "chrome-mac", "Chromium.app", "Contents", "MacOS", "Chromium"),
        join(cacheRoot, revision.name, "chrome-headless-shell-win64", "chrome-headless-shell.exe"),
        join(cacheRoot, revision.name, "chrome-headless-shell-linux64", "chrome-headless-shell"),
      ];
      const executable = candidates.find((candidate) => existsSync(candidate));
      if (executable) {
        return { browserSource: "playwright", executablePath: executable };
      }
    }
  }
  return undefined;
}

export async function findMermaidBrowser(): Promise<BrowserSelection | undefined> {
  return (await findPlaywrightExecutable()) ?? findEdgeExecutable();
}

export interface MermaidSession {
  render(content: string): Promise<string | undefined>;
  close(): Promise<void>;
}

// Reuses one headless browser and page across all Mermaid diagrams in a build
// so multi-diagram decks avoid repeated Chromium cold starts.
export function createMermaidSession(onDiagnostic?: MermaidRenderDiagnosticCallback): MermaidSession {
  type Browser = Awaited<ReturnType<typeof import("playwright-core").chromium.launch>>;
  type Page = Awaited<ReturnType<Browser["newPage"]>>;

  let browser: Browser | undefined;
  let page: Page | undefined;
  let selection: BrowserSelection | undefined;
  let browserVersion: string | undefined;
  let initPromise: Promise<Page | undefined> | undefined;
  const cache = new Map<string, string>();

  const emit = (diagnostic: MermaidRenderDiagnostic): void => {
    if (!onDiagnostic) {
      return;
    }
    try {
      onDiagnostic(diagnostic);
    } catch {
      // Diagnostics must not alter rendering behavior.
    }
  };
  const baseDiagnostic = () => ({
    platform: process.platform,
    arch: process.arch,
    nodeVersion: process.version,
    playwrightBrowsersPath: process.env.PLAYWRIGHT_BROWSERS_PATH,
  });

  const ensurePage = async (): Promise<Page | undefined> => {
    if (page) {
      return page;
    }
    if (initPromise) {
      return initPromise;
    }
    initPromise = (async () => {
      selection = await findMermaidBrowser();
      emit({
        stage: "browser-selection",
        browserSource: selection?.browserSource ?? "none",
        executablePath: selection?.executablePath,
        executableExists: selection ? existsSync(selection.executablePath) : false,
        ...baseDiagnostic(),
      });
      if (!selection) {
        return undefined;
      }

      let stage: MermaidRenderStage = "browser-launch";
      try {
        const { chromium } = await import("playwright-core");
        browser = await chromium.launch({
          headless: true,
          executablePath: selection.executablePath,
        });
        browserVersion = browser.version();
        emit({
          stage: "browser-launch",
          browserSource: selection.browserSource,
          executablePath: selection.executablePath,
          executableExists: existsSync(selection.executablePath),
          browserVersion,
          ...baseDiagnostic(),
        });

        stage = "page-create";
        page = await browser.newPage();
        emit({
          stage,
          browserSource: selection.browserSource,
          executablePath: selection.executablePath,
          executableExists: existsSync(selection.executablePath),
          browserVersion,
          ...baseDiagnostic(),
        });

        stage = "page-set-content";
        await page.setContent('<!doctype html><html><body><div id="mermaid-mount"></div></body></html>');

        stage = "script-load";
        const require = createRequire(import.meta.url);
        const mermaidBundle = require.resolve("mermaid/dist/mermaid.min.js");
        await page.addScriptTag({ path: mermaidBundle });
        await page.evaluate((initOptions: Record<string, unknown>) => {
          const mermaid = (globalThis as unknown as {
            mermaid: { initialize(options: Record<string, unknown>): void };
          }).mermaid;
          mermaid.initialize(initOptions);
        }, MERMAID_INIT_OPTIONS as unknown as Record<string, unknown>);
        return page;
      } catch (error) {
        const caught = error instanceof Error
          ? { name: error.name, message: error.message, stack: error.stack }
          : { name: "UnknownError", message: String(error) };
        emit({
          stage,
          browserSource: selection.browserSource,
          executablePath: selection.executablePath,
          executableExists: existsSync(selection.executablePath),
          browserVersion,
          error: caught,
          ...baseDiagnostic(),
        });
        await close();
        return undefined;
      }
    })();
    return initPromise;
  };

  const render = async (content: string): Promise<string | undefined> => {
    const cached = cache.get(content);
    if (cached !== undefined) {
      return cached;
    }
    const activePage = await ensurePage();
    if (!activePage || !selection) {
      return undefined;
    }

    let stage: MermaidRenderStage = "mermaid-render";
    try {
      const renderId = `silmaril-mermaid-${createHash("sha256").update(content).digest("hex").slice(0, 12)}`;
      const svg = await activePage.evaluate(async ({ source, renderId }: { source: string; renderId: string }) => {
        const mermaid = (globalThis as unknown as {
          mermaid: {
            render(id: string, text: string): Promise<{ svg: string }>;
          };
        }).mermaid;
        const result = await mermaid.render(renderId, source);
        return result.svg;
      }, { source: content, renderId });

      stage = "svg-normalize";
      const normalized = normalizeMermaidSvg(svg);
      cache.set(content, normalized);
      return normalized;
    } catch (error) {
      const caught = error instanceof Error
        ? { name: error.name, message: error.message, stack: error.stack }
        : { name: "UnknownError", message: String(error) };
      emit({
        stage,
        browserSource: selection.browserSource,
        executablePath: selection.executablePath,
        executableExists: existsSync(selection.executablePath),
        browserVersion,
        error: caught,
        ...baseDiagnostic(),
      });
      return undefined;
    }
  };

  const close = async (): Promise<void> => {
    const activePage = page;
    const activeBrowser = browser;
    page = undefined;
    browser = undefined;
    initPromise = undefined;

    if (activePage) {
      try {
        await activePage.close();
        if (selection) {
          emit({
            stage: "page-close",
            browserSource: selection.browserSource,
            executablePath: selection.executablePath,
            executableExists: existsSync(selection.executablePath),
            browserVersion,
            ...baseDiagnostic(),
          });
        }
      } catch (closeError) {
        if (selection) {
          const caughtClose = closeError instanceof Error
            ? { name: closeError.name, message: closeError.message, stack: closeError.stack }
            : { name: "UnknownError", message: String(closeError) };
          emit({
            stage: "page-close",
            browserSource: selection.browserSource,
            executablePath: selection.executablePath,
            executableExists: existsSync(selection.executablePath),
            browserVersion,
            error: caughtClose,
            ...baseDiagnostic(),
          });
        }
      }
    }
    if (activeBrowser) {
      try {
        await activeBrowser.close();
        if (selection) {
          emit({
            stage: "success",
            browserSource: selection.browserSource,
            executablePath: selection.executablePath,
            executableExists: existsSync(selection.executablePath),
            browserVersion,
            ...baseDiagnostic(),
          });
        }
      } catch (closeError) {
        if (selection) {
          const caughtClose = closeError instanceof Error
            ? { name: closeError.name, message: closeError.message, stack: closeError.stack }
            : { name: "UnknownError", message: String(closeError) };
          emit({
            stage: "browser-close",
            browserSource: selection.browserSource,
            executablePath: selection.executablePath,
            executableExists: existsSync(selection.executablePath),
            browserVersion,
            error: caughtClose,
            ...baseDiagnostic(),
          });
        }
      }
    }
  };

  return { render, close };
}

export async function renderMermaidBlockAsync(
  content: string,
  onDiagnostic?: MermaidRenderDiagnosticCallback,
): Promise<string | undefined> {
  const session = createMermaidSession(onDiagnostic);
  try {
    return await session.render(content);
  } finally {
    await session.close();
  }
}
