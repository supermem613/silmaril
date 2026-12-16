import assert from "node:assert/strict";
import { linkSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { exportPresentationPdf } from "../../src/commands/export.js";
import { findMermaidBrowser } from "../../src/pipeline/mermaidReal.js";
import { parseBoard, parseFrontmatter, slideRanges } from "../../src/pipeline/parse.js";
import { render } from "../../src/pipeline/renderFile.js";
import { engineeringPresentationCss } from "../../src/presentation/tokens.css.js";

const TINY_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

test("D1: print CSS enforces slide-per-page landscape layout and hides presentation chrome", () => {
  assert.match(engineeringPresentationCss, /@media print\s*\{/);
  assert.match(engineeringPresentationCss, /page-break-after:\s*always\s*!important;/);
  assert.match(engineeringPresentationCss, /print-color-adjust:\s*exact\s*!important;/);
});

test("D1: exportPresentationPdf writes a valid PDF when Chromium/Edge is installed", async (t) => {
  if (!(await findMermaidBrowser())) {
    t.skip("No Chromium/Chrome/Edge browser installed");
    return;
  }
  const directory = mkdtempSync(join(tmpdir(), "silmaril-pdf-"));
  try {
    const inputPath = join(directory, "deck.md");
    const pdfPath = join(directory, "deck.pdf");
    writeFileSync(inputPath, "---\ntheme: light\n---\n# PDF Deck\n\n## Slide 1\nHello PDF\n\n## Slide 2\nPage two\n", "utf8");
    const result = await exportPresentationPdf(inputPath, { out: pdfPath, pdf: true });
    assert.equal(result.slideCount, 2);
    assert.equal(result.format, "pdf");
    const header = readFileSync(pdfPath).subarray(0, 5).toString("ascii");
    assert.equal(header, "%PDF-");
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("D2: YAML frontmatter sets theme, title, subtitle, footer, and assets while preserving exact slideRanges line numbers", () => {
  const directory = mkdtempSync(join(tmpdir(), "silmaril-fm-"));
  try {
    mkdirSync(join(directory, "media"), { recursive: true });
    writeFileSync(join(directory, "media", "badge.png"), TINY_PNG);

    const markdown = [
      "---",
      "title: Quarterly Architecture",
      "subtitle: Q4 Reliability Review",
      "theme: light",
      "assets:",
      "  - media",
      "footer:",
      "  left: Internal",
      "  right: Platform Team",
      "---",
      "",
      "## First Slide",
      "![Badge](badge.png)",
    ].join("\n");

    const { frontmatter, bodyStartLine } = parseFrontmatter(markdown);
    assert.equal(frontmatter.theme, "light");
    assert.equal(bodyStartLine, 10);

    const ranges = slideRanges(markdown);
    assert.equal(ranges.length, 1);
    assert.equal(ranges[0].headingIndex, 11);

    const board = parseBoard(markdown);
    assert.equal(board.title, "Quarterly Architecture");
    assert.equal(board.subtitle, "Q4 Reliability Review");
    assert.equal(board.theme, "light");
    assert.deepEqual(board.assets, ["media"]);
    assert.deepEqual(board.footer, { left: "Internal", right: "Platform Team" });

    const { html } = render(markdown, { assetBaseDir: directory });
    assert.match(html, /data-default-theme="light"/);
    assert.match(html, /class="engineering-card" data-theme="light"/);
    assert.match(html, /data:image\/png;base64,/);

    const overridden = render(markdown, { assetBaseDir: directory, theme: "dark" });
    assert.match(overridden.html, /data-default-theme="dark"/);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("D3: :::notes blocks stay off the visible slide and embed into presenter templates", () => {
  const markdown = [
    "# Notes Deck",
    "",
    "## Opening",
    "Visible bullet point.",
    "",
    ":::notes",
    "Remind audience about **Q3 outage**.",
    ":::",
    "",
    "## Section Break",
    ":::section",
    "Deep Dive",
    ":::",
    ":::notes",
    "Pause 3 seconds here.",
    ":::",
  ].join("\n");

  const { html } = render(markdown);
  assert.match(html, /Visible bullet point\./);
  assert.match(html, /<template class="silmaril-slide-notes">[\s\S]*<strong>Q3 outage<\/strong>[\s\S]*<\/template>/);
  assert.match(html, /<template class="silmaril-slide-notes">[\s\S]*Pause 3 seconds here\.[\s\S]*<\/template>/);
  assert.match(html, /id="silmaril-presenter-panel"/);
  // Notes must not appear inside the visible slide content container.
  const slideContentMatch = html.match(/<div class="engineering-card__content" data-slide-content>([\s\S]*?)<\/div>/);
  assert.ok(slideContentMatch);
  assert.doesNotMatch(slideContentMatch[1], /Q3 outage/);
});

test("D4: :::grid renders multi-card responsive grid layouts with optional column count", () => {
  const markdown = [
    "# Grid Deck",
    "",
    "## Metrics",
    ":::grid 3",
    "### Latency",
    "12 ms p95",
    "---",
    "### Throughput",
    "48k req/s",
    "---",
    "### Availability",
    "99.99%",
    ":::",
  ].join("\n");

  const { html } = render(markdown);
  assert.match(html, /<div class="engineering-grid" style="--grid-cols: 3">/);
  assert.equal((html.match(/<div class="engineering-grid-card">/g) ?? []).length, 3);
  assert.match(html, /48k req\/s/);
});

test("Frontmatter handles inline YAML comments and quoted commas, and PDF export refuses to overwrite input", async () => {
  const markdown = [
    "---",
    "theme: light # deck default",
    'assets: ["media, one", "media two"] # paths',
    "---",
    "",
    "# Comment Test",
    "",
    "## Slide",
    "Body",
  ].join("\n");

  const { frontmatter } = parseFrontmatter(markdown);
  assert.equal(frontmatter.theme, "light");
  assert.deepEqual(frontmatter.assets, ["media, one", "media two"]);

  // Valid YAML unindented sequence under assets: also parses cleanly.
  const unindentedSeq = "---\nassets:\n- media\n- images\n---\n\n# Deck\n\n## Slide\nBody\n";
  assert.deepEqual(parseFrontmatter(unindentedSeq).frontmatter.assets, ["media", "images"]);

  // Indented `---` inside a multiline scalar does not close frontmatter early.
  const multilineTitle = [
    "---",
    "title: |",
    "  Overview",
    "  ---",
    "  Part 2",
    "assets: [media]",
    "---",
    "",
    "# Deck",
    "",
    "## Slide",
    "Body",
  ].join("\n");
  const parsedMultiline = parseFrontmatter(multilineTitle);
  assert.match(parsedMultiline.frontmatter.title ?? "", /Overview\n---\nPart 2/);
  assert.deepEqual(parsedMultiline.frontmatter.assets, ["media"]);

  const directory = mkdtempSync(join(tmpdir(), "silmaril-export-alias-"));
  try {
    const inputPath = join(directory, "deck.md");
    const hardLinkPath = join(directory, "deck-alias.pdf");
    writeFileSync(inputPath, "# Deck\n\n## Slide\nHello\n", "utf8");
    linkSync(inputPath, hardLinkPath);
    await assert.rejects(
      () => exportPresentationPdf(inputPath, { pdf: true, out: inputPath }),
      /Refusing to overwrite input file/,
    );
    await assert.rejects(
      () => exportPresentationPdf(inputPath, { pdf: true, out: hardLinkPath }),
      /Refusing to overwrite input file/,
    );
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
