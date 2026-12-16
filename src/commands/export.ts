import { existsSync, mkdirSync, readFileSync, realpathSync, statSync } from "node:fs";
import { basename, dirname, extname, isAbsolute, join, resolve } from "node:path";
import { emitJsonFailure, emitJsonSuccess } from "../output.js";
import { findMermaidBrowser } from "../pipeline/mermaidReal.js";
import { renderPresentationFromMarkdownAsync } from "../pipeline/renderFile.js";
import type { PresentationTheme } from "../pipeline/types.js";
import { fileURLToPath } from "node:url";

const PACKAGE_MANIFEST = JSON.parse(
  readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "..", "package.json"), "utf8"),
) as {
  version: string;
  repository?: { url?: string };
};

export interface ExportOptions {
  pdf?: boolean;
  out?: string;
  theme?: PresentationTheme;
  assetDir?: string[];
}

export interface ExportPdfResult {
  readonly inputPath: string;
  readonly outputPath: string;
  readonly slideCount: number;
  readonly format: "pdf";
}

export async function exportPresentationPdf(
  input: string,
  opts: ExportOptions = {},
): Promise<ExportPdfResult> {
  const inputPath = resolve(input);
  if (!existsSync(inputPath) || !statSync(inputPath).isFile()) {
    throw new Error(`Input file not found: ${inputPath}`);
  }

  const inputStat = statSync(inputPath);
  const outputPath = opts.out
    ? resolve(opts.out)
    : join(dirname(inputPath), `${basename(inputPath, extname(inputPath))}.pdf`);

  const normalizedInput = process.platform === "win32" ? inputPath.toLowerCase() : inputPath;
  const normalizedOutput = process.platform === "win32" ? outputPath.toLowerCase() : outputPath;
  let aliasesInput = normalizedInput === normalizedOutput;
  if (!aliasesInput && existsSync(outputPath)) {
    try {
      const outputStat = statSync(outputPath);
      const sameInode =
        inputStat.dev !== 0
        && inputStat.ino !== 0
        && inputStat.dev === outputStat.dev
        && inputStat.ino === outputStat.ino;
      const realInput = realpathSync(inputPath);
      const realOutput = realpathSync(outputPath);
      const sameRealPath = process.platform === "win32"
        ? realInput.toLowerCase() === realOutput.toLowerCase()
        : realInput === realOutput;
      aliasesInput = sameInode || sameRealPath;
    } catch {
      // Ignore stat errors for dangling symlinks; write will resolve safely.
    }
  }
  if (aliasesInput) {
    throw new Error(`Refusing to overwrite input file with PDF output: ${outputPath}`);
  }

  const assetDirs = (opts.assetDir ?? []).map((dir) => (isAbsolute(dir) ? dir : resolve(process.cwd(), dir)));
  const { html, slideCount } = await renderPresentationFromMarkdownAsync(readFileSync(inputPath, "utf8"), inputPath, {
    version: PACKAGE_MANIFEST.version,
    repositoryUrl: PACKAGE_MANIFEST.repository?.url,
    theme: opts.theme,
    assetDirs,
  });

  const browserChoice = await findMermaidBrowser();
  if (!browserChoice) {
    throw new Error("PDF export requires Chromium, Chrome, or Microsoft Edge. Run `silmaril doctor` to verify.");
  }

  const { chromium } = await import("playwright-core");
  const browser = await chromium.launch({
    headless: true,
    ...(browserChoice.executablePath ? { executablePath: browserChoice.executablePath } : {}),
  });

  try {
    const page = await browser.newPage({ viewport: { width: 1120, height: 820 } });
    await page.setContent(html, { waitUntil: "load" });
    if (opts.theme) {
      await page.evaluate((theme) => {
        const cards = document.querySelectorAll(".engineering-card, .engineering-section, .engineering-shell");
        cards.forEach((node) => node.setAttribute("data-theme", theme));
        document.documentElement.setAttribute("data-theme", theme);
        document.body.setAttribute("data-theme", theme);
      }, opts.theme);
    }
    mkdirSync(dirname(outputPath), { recursive: true });
    await page.pdf({
      path: outputPath,
      width: "1120px",
      height: "820px",
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: "0", right: "0", bottom: "0", left: "0" },
    });
  } finally {
    await browser.close();
  }

  return {
    inputPath,
    outputPath,
    slideCount,
    format: "pdf",
  };
}

export async function exportCommand(input: string, opts: ExportOptions = {}): Promise<void> {
  try {
    const result = await exportPresentationPdf(input, { ...opts, pdf: true });
    emitJsonSuccess("export", result);
  } catch (error) {
    emitJsonFailure("export", "EXPORT_ERROR", error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
