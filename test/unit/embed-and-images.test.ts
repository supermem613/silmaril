import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import test from "node:test";
import { runChecks } from "../../src/commands/doctor.js";
import { extractLocalImagePaths } from "../../src/commands/serve.js";
import { embedMarkdownImages, insertEmbeddedReference } from "../../src/pipeline/embed.js";
import { inlineMarkdown, normalizeImageDataUri } from "../../src/pipeline/inline.js";
import { render } from "../../src/pipeline/renderFile.js";
import { engineeringTokensCss } from "../../src/presentation/tokens.css.js";

const TINY_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);
const TINY_PNG_DATA_URI = `data:image/png;base64,${TINY_PNG.toString("base64")}`;

test("Phase 1: tokens include hljs styles, light-mode section styles, and natural image sizing", () => {
  assert.match(engineeringTokensCss, /--hljs-keyword:/);
  assert.match(engineeringTokensCss, /\.hljs-keyword/);
  assert.match(engineeringTokensCss, /\.engineering-section\[data-theme="light"\]/);
  assert.match(engineeringTokensCss, /\.engineering-card img\s*\{[\s\S]*width:\s*auto;[\s\S]*height:\s*auto;/);
});

test("Phase 1: doctor includes browser check and serve extracts local image paths", async () => {
  const checks = await runChecks();
  assert.ok(checks.some((check) => check.name === "browser"));

  const directory = mkdtempSync(join(tmpdir(), "silmaril-watch-"));
  try {
    mkdirSync(join(directory, "assets"), { recursive: true });
    const imgPath = join(directory, "assets", "hero.png");
    writeFileSync(imgPath, TINY_PNG);
    const paths = extractLocalImagePaths(
      "![Hero](assets/hero.png)\n![[hero.png|300]]\n![Remote](https://example.com/a.png)\n",
      directory,
    );
    assert.deepEqual([...paths], [imgPath]);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("B1: deck-wide bottom-of-file reference data URIs render on every slide and inside columns", () => {
  const multilineDataUri = `data:image/png;base64,\n${TINY_PNG.toString("base64")}`;
  assert.equal(normalizeImageDataUri(multilineDataUri), TINY_PNG_DATA_URI);

  const markdown = [
    "# Portable Deck",
    "",
    "## Slide One",
    "![First][logo]",
    "",
    "## Slide Two",
    ":::columns",
    "![Inside Column][logo]",
    "---",
    "![SVG Badge][badge]",
    ":::",
    "",
    `[logo]: ${TINY_PNG_DATA_URI}`,
    `[badge]: data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"></svg>')}`,
  ].join("\n");

  const { html } = render(markdown);
  assert.match(html, /alt="First"/);
  assert.match(html, /alt="Inside Column"/);
  assert.match(html, /alt="SVG Badge"/);
  assert.equal((html.match(/data:image\/png;base64,/g) ?? []).length, 2);
  assert.match(html, /data:image\/svg\+xml;base64,/);
  assert.doesNotMatch(html, /\[logo\]:/);
});

test("B1: reference definitions immediately under title are not treated as deck subtitle", () => {
  const markdown = [
    "# Title Only",
    `[logo]: ${TINY_PNG_DATA_URI}`,
    "",
    "## Slide One",
    "![Logo][logo]",
  ].join("\n");

  const { html } = render(markdown);
  assert.doesNotMatch(html, /class="engineering-deck-subtitle"/);
  assert.match(html, /data:image\/png;base64,/);
});

test("B2: embedMarkdownImages converts local and wikilink images into deduplicated bottom references and skips code fences", async () => {
  const directory = mkdtempSync(join(tmpdir(), "silmaril-embed-"));
  try {
    mkdirSync(join(directory, "assets"), { recursive: true });
    writeFileSync(join(directory, "assets", "arch.png"), TINY_PNG);

    const input = [
      "# Embedded Deck",
      "",
      "## Slide 1",
      "![Architecture|480](assets/arch.png \"System Overview\")",
      "",
      "```markdown",
      "![Not An Image](assets/arch.png)",
      "```",
      "",
      "## Slide 2",
      "![[arch.png|320]]",
    ].join("\n");

    const result = await embedMarkdownImages(input, { baseDirectory: directory });
    assert.equal(result.embeddedCount, 2);
    assert.match(result.markdown, /!\[Architecture\|480\]\[arch\]/);
    assert.match(result.markdown, /!\[arch\.png\|320\]\[arch-2\]/);
    assert.match(result.markdown, /!\[Not An Image\]\(assets\/arch\.png\)/);
    assert.match(result.markdown, /^\[arch\]: data:image\/png;base64,/m);

    const rendered = render(result.markdown);
    assert.match(rendered.html, /width="480"/);
    assert.match(rendered.html, /width="320"/);
    assert.match(rendered.html, /<figcaption>System Overview<\/figcaption>/);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("B2: insertEmbeddedReference appends a new reference definition cleanly", () => {
  const first = insertEmbeddedReference("# Deck\n\n## Slide\n", {
    alt: "Diagram",
    dataUri: TINY_PNG_DATA_URI,
    id: "diagram",
    size: "400",
  });
  assert.equal(first.inlineTag, "![Diagram|400][diagram]");
  assert.equal(first.refId, "diagram");
  assert.match(first.markdown, /\[diagram\]: data:image\/png;base64,/);

  const second = insertEmbeddedReference(first.markdown, {
    alt: "Diagram Two",
    dataUri: TINY_PNG_DATA_URI,
    id: "diagram",
  });
  assert.equal(second.refId, "diagram-2");
  assert.match(second.markdown, /\[diagram-2\]: data:image\/png;base64,/);
});

test("B2: silmaril embed CLI rewrites a Markdown file into a portable deck", () => {
  const directory = mkdtempSync(join(tmpdir(), "silmaril-embed-cli-"));
  try {
    writeFileSync(join(directory, "pixel.png"), TINY_PNG);
    const inputPath = join(directory, "deck.md");
    const outputPath = join(directory, "portable.md");
    writeFileSync(inputPath, "# Deck\n\n## Slide\n![Pixel](pixel.png)\n", "utf8");

    const cliPath = resolve("dist/cli.js");
    const result = spawnSync(process.execPath, [cliPath, "embed", inputPath, "--out", outputPath], {
      encoding: "utf8",
    });
    assert.equal(result.status, 0, result.stderr || result.stdout);
    const payload = JSON.parse(result.stdout) as { ok: boolean; data: { embeddedCount: number; outputPath: string } };
    assert.equal(payload.ok, true);
    assert.equal(payload.data.embeddedCount, 1);
    assert.match(readFileSync(outputPath, "utf8"), /^\[pixel\]: data:image\/png;base64,/m);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("B3 & B4: pipe sizing, alignment, figure captions, assetDirs, and CLI wikilinks work", () => {
  const directory = mkdtempSync(join(tmpdir(), "silmaril-assets-"));
  const sharedAssets = join(directory, "shared");
  try {
    mkdirSync(sharedAssets, { recursive: true });
    writeFileSync(join(sharedAssets, "chart.png"), TINY_PNG);

    const markdown = [
      "# Sizing Deck",
      "",
      "## Slide 1",
      '![Metrics|left|420x210](chart.png "Latency distribution")',
      "",
      "## Slide 2",
      "![[chart.png|260]]",
    ].join("\n");

    const { html } = render(markdown, { assetBaseDir: directory, assetDirs: [sharedAssets] });
    assert.match(html, /<figure class="silmaril-figure">/);
    assert.match(html, /width="420" height="210" class="silmaril-img--left"/);
    assert.match(html, /<figcaption>Latency distribution<\/figcaption>/);
    assert.match(html, /width="260"/);

    const fenced = inlineMarkdown("```md\n![Fake](missing.png)\n```", directory);
    assert.equal(fenced.markdown, "```md\n![Fake](missing.png)\n```");
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("embedMarkdownImages preserves indented code blocks, shared link definitions, and frontmatter assets", async () => {
  const directory = mkdtempSync(join(tmpdir(), "silmaril-embed-edge-"));
  const mediaDir = join(directory, "media");
  try {
    mkdirSync(mediaDir, { recursive: true });
    writeFileSync(join(mediaDir, "logo.png"), TINY_PNG);

    const markdown = [
      "---",
      "assets: [media]",
      "---",
      "",
      "# Edge Deck",
      "",
      "## Slide 1",
      "",
      "    ![CodeExample](missing.png)",
      "",
      "> ```md",
      "> ![QuotedFence](missing.png)",
      "> ```",
      "",
      "Multiline code span `start",
      "![MultilineCode](missing.png)",
      "end` and:",
      "",
      "> Quoted multiline `start",
      "> ![QuotedMultilineCode](missing.png)",
      "> end`",
      "",
      "Literal escaped link: \\![photo](missing.png) and \\![shared][shared].",
      "",
      "![Titled](logo.png",
      '"Logo caption")',
      "Following sentence stays unique.",
      "",
      "See [the source][shared] and ![Logo][shared].",
      "",
      "[shared]: logo.png",
    ].join("\n");

    const embedded = await embedMarkdownImages(markdown, { baseDirectory: directory });
    assert.equal(embedded.embeddedCount, 2);
    // Indented code block, blockquote-nested fenced code block, multiline inline code spans, and escaped `\![...]` stay untouched.
    assert.match(embedded.markdown, /^ {4}!\[CodeExample\]\(missing\.png\)$/m);
    assert.match(embedded.markdown, /^> !\[QuotedFence\]\(missing\.png\)$/m);
    assert.match(embedded.markdown, /^!\[MultilineCode\]\(missing\.png\)$/m);
    assert.match(embedded.markdown, /^> !\[QuotedMultilineCode\]\(missing\.png\)$/m);
    assert.match(embedded.markdown, /Literal escaped link: \\!\[photo\]\(missing\.png\) and \\!\[shared\]\[shared\]\./);
    // Multiline image tag with title on the next line splices cleanly without duplicating trailing lines.
    assert.equal((embedded.markdown.match(/Following sentence stays unique\./g) ?? []).length, 1);
    // Original shared link definition stays untouched so `[the source][shared]` is not corrupted.
    assert.match(embedded.markdown, /^\[shared\]: logo\.png$/m);
    // Image receives its own dedicated embedded reference definition.
    assert.match(embedded.markdown, /!\[Logo\]\[shared-img\]/);
    assert.match(embedded.markdown, /^\[shared-img\]: data:image\/png;base64,/m);

    // Serve watcher also resolves frontmatter `assets:` directories.
    const watched = extractLocalImagePaths(markdown, directory);
    assert.equal(watched.has(join(mediaDir, "logo.png")), true);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
