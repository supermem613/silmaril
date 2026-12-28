import assert from "node:assert/strict";
import test from "node:test";
import { renderMarkdown, renderMarkdownAsync } from "../../src/pipeline/render.js";
import { render, renderAsync } from "../../src/pipeline/renderFile.js";

function typeset(...lines: string[]): string {
  return ["```typeset", ...lines, "```"].join("\n");
}

test("typeset: reuse the section heading without losing the navigation title or adjacent prose", async () => {
  const body = ["## Sound & vision", typeset("target: heading", "style: folio"), "More text.", "## Next", "Body"].join("\n\n");
  for (const mode of ["document", "presentation"]) {
    const markdown = `# Demo\n\n:::silmaril ${mode}\n:::\n\n${body}`;
    for (const result of [render(markdown), await renderAsync(markdown)]) {
      assert.equal(result.type, mode);
      assert.ok(result.html.includes('aria-label="Sound &amp; vision"'));
      assert.ok(result.html.includes("<h2>Sound &amp; vision</h2>"));
      assert.ok(result.html.includes("<p>More text.</p>"));
      assert.equal(result.slideCount, 2);
    }
  }
  assert.match(renderMarkdown(typeset("target: heading")), /Typeset error: .*heading/);
  assert.ok(render(`## A\n${typeset("target: heading", "text: B")}`).html.includes("Typeset error:"));
});

test("typeset: the shared Markdown renderer produces named, transparent, outlined slides", async () => {
  const block = typeset("style: title", "text: Sound & vision", "subtitle: How microphones work");
  const html = renderMarkdown(block);
  assert.match(html, /<figure class="silmaril-typeset".*<svg .*viewBox="0 0 1200 675"[^>]+role="img"[^>]+aria-label="Sound &amp; vision - How microphones work"/);
  assert.match(html, /<g fill="currentColor"[^>]*><path [^>]*d="M/);
  assert.match(html, /stroke="var\(--accent, currentColor\)"/);
  assert.doesNotMatch(html, /<rect|<text|<script|<image|background|@font-face/);
  assert.equal(await renderMarkdownAsync(block, () => Promise.reject(new Error("unexpected image"))), html);
});

const designs = [
  "guilloche", "contours", "lattice", "arcs", "ribbon", "wave", "rule",
  "orbit", "eclipse", "constellation", "spectrum", "sunburst", "halftone",
];

test("typeset: ornaments change artwork but not the shaped lettering of each slide", () => {
  for (const style of ["title", "section", "subsection", "fullscreen"]) {
    const slide = (name: string) => renderMarkdown(typeset(`style: ${style}`, "text: Q&A", `ornament: ${name}`));
    const plain = slide("none");
    const lettering = (html: string) => html.slice(html.indexOf("<g fill=", html.indexOf("</title>")));
    assert.match(plain, /<\/title><g fill="[^"]+" transform="translate/);
    const examples = new Set([plain]);
    for (const name of designs) {
      const html = slide(name);
      assert.ok(html.endsWith(lettering(plain)), `${style} with ${name}`);
      examples.add(html);
    }
    assert.equal(examples.size, designs.length + 1);
  }
});

test("typeset: numbered heading ornaments inherit the accent unless overridden", () => {
  const heading = ["style: subsection", 'number: "01.1"', "text: Signal"];
  const lettering = renderMarkdown(typeset(...heading, "ornament: none", 'accent: "#FFB347"')).split("</title>")[1];
  for (const name of designs) {
    const fields = [...heading, `ornament: ${name}`];
    const html = renderMarkdown(typeset(...fields, 'accent: "#FFB347"'));
    assert.ok(html.endsWith(lettering), name);
    const art = html.slice(0, -lettering.length);
    assert.ok(art.includes('stroke="#FFB347"'), name);
    assert.doesNotMatch(art, /NaN|Infinity|<rect|<image|url\(|currentColor|background/);
    assert.equal(html.replaceAll("#FFB347", "var(--accent, currentColor)"), renderMarkdown(typeset(...fields)));
  }
});

test("typeset: each override changes only its own paint, not geometry or other blocks", () => {
  const section = (...fields: string[]) => renderMarkdown(typeset("style: section", 'number: "01"', "text: Signal", ...fields));
  const original = section();
  const ink = 'color: "#FFFFFF"', accent = 'accent: "#FFB347"';
  for (const options of [[ink], [accent], [ink, accent]]) {
    const html = section(...options);
    assert.ok(html.includes(`fill="${options.includes(ink) ? "#FFFFFF" : "currentColor"}"`));
    assert.ok(html.includes(`stroke="${options.includes(accent) ? "#FFB347" : "var(--accent, currentColor)"}"`));
    assert.equal(html.replaceAll("#FFFFFF", "currentColor").replaceAll("#FFB347", "var(--accent, currentColor)"), original);
  }
  assert.equal(section(), original);
});

test("typeset: fullscreen keeps its default emphasis but accepts a separate text color", () => {
  const slide = (...options: string[]) => renderMarkdown(typeset("style: fullscreen", "text: Q&A", "ornament: arcs", ...options));
  const colored = slide('color: "#112233"', 'accent: "#445566"');
  assert.ok(colored.includes('<g fill="#112233" transform="translate'));
  assert.ok(colored.includes('stroke="#445566"'));
  assert.ok(slide().includes('<g fill="var(--accent, currentColor)" transform="translate'));
});

test("typeset: reject background and arbitrary paint, escape diagnostics, and keep the next block", () => {
  for (const field of ['color: "url(#other)"', "accent: red", "color: #FFFFFF", 'background: "#000000"', "theme: ink",
    "axes: { wght: 600 }", "weight: 9999", "font: <script>", "ornament: missing", "subtitle: invalid"]) {
    const html = renderMarkdown(typeset("style: section", "text: Test", field) + "\n\nAfter");
    if (/^(color|accent):/.test(field)) {
      assert.match(html, /quoted hex color/);
    }
    assert.match(html, /^<pre class="silmaril-typeset-error"><code>Typeset error: .+<\/code><\/pre>\s*<p>After<\/p>/s);
    assert.doesNotMatch(html, /<script>|<svg/);
  }
  assert.match(renderMarkdown(typeset("style: plain", "text: '<tag> & \"quote\"'")), /aria-label="&lt;tag&gt; &amp; &quot;quote&quot;"/);
});

test("typeset: shaping respects variable fonts, ligatures, and single-line fitting", () => {
  const plain = (...options: string[]) => renderMarkdown(typeset("style: plain", "text: office", ...options));
  const glyphs = (html: string) => html.match(/<path /g)?.length;
  assert.equal(glyphs(plain("ligatures: false")), 6);
  assert.ok((glyphs(plain()) ?? 6) < 6);
  assert.notEqual(plain("weight: 600"), plain("weight: 300"));
  assert.notEqual(plain("axes: { opsz: 12 }"), plain("axes: { opsz: 96 }"));
  assert.notEqual(plain("font: Space Grotesk"), plain());
  for (const style of ["editorial", "poster", "folio", "plain"]) {
    const html = renderMarkdown(typeset(`style: ${style}`, "text: A very long heading for one line", "fit: single"));
    assert.equal(html.match(/<g fill="[^"]+" transform="translate/g)?.length, 1);
  }
});
