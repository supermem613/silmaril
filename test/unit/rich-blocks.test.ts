import assert from "node:assert/strict";
import test from "node:test";
import { renderMarkdown } from "../../src/pipeline/render.js";
import { render } from "../../src/pipeline/renderFile.js";
import { sanitizeSvg, renderInlineSvgImage } from "../../src/pipeline/svg.js";

test("C1: svg fenced code block renders sanitized inline SVG and strips scripts and event handlers", () => {
  const markdown = [
    "```svg",
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 40" onload="alert(1)">',
    "<script>alert('xss')</script>",
    '<rect width="100" height="40" fill="currentColor" onclick="evil()" />',
    '<a href="javascript:alert(1)"><text x="10" y="25">Safe</text></a>',
    "</svg>",
    "```",
  ].join("\n");

  const html = renderMarkdown(markdown);
  assert.match(html, /<figure class="silmaril-svg"><svg\b/);
  assert.match(html, /<rect width="100" height="40" fill="currentColor"/);
  assert.doesNotMatch(html, /<script/i);
  assert.doesNotMatch(html, /onload=/i);
  assert.doesNotMatch(html, /onclick=/i);
  assert.doesNotMatch(html, /javascript:/i);
});

test("C2: theme-aware SVG images and |inline SVGs embed directly in the DOM while plain SVGs stay <img>", () => {
  const themedSvg = Buffer.from(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="currentColor" /></svg>',
    "utf8",
  ).toString("base64");
  const plainSvg = Buffer.from(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#ff0000" /></svg>',
    "utf8",
  ).toString("base64");

  const markdown = [
    `![Themed](data:image/svg+xml;base64,${themedSvg})`,
    "",
    `![Forced|inline|120](data:image/svg+xml;base64,${plainSvg})`,
    "",
    `![Plain](data:image/svg+xml;base64,${plainSvg})`,
  ].join("\n");

  const html = renderMarkdown(markdown);
  assert.match(html, /<span class="silmaril-inline-svg" role="img" aria-label="Themed"><svg/);
  assert.match(html, /<span class="silmaril-inline-svg" style="width:120px" role="img" aria-label="Forced"><svg/);
  assert.match(html, /<img src="data:image\/svg\+xml;base64,[^"]+" alt="Plain">/);
});

test("C3: chart fenced code blocks render SVG bar, hbar, line, and pie charts from YAML-like and JSON specs", () => {
  const barHtml = renderMarkdown([
    "```chart",
    "type: bar",
    "title: Latency",
    "unit: ms",
    "p50: 12",
    "p95: 45",
    "p99: 90",
    "```",
  ].join("\n"));
  assert.match(barHtml, /<figure class="silmaril-chart"><svg/);
  assert.match(barHtml, /Latency/);
  assert.match(barHtml, /90ms/);

  const pieHtml = renderMarkdown([
    "```chart",
    '{"type":"pie","title":"Traffic","data":[{"label":"API","value":70},{"label":"Web","value":30}]}',
    "```",
  ].join("\n"));
  assert.match(pieHtml, /<figure class="silmaril-chart"><svg/);
  assert.match(pieHtml, /API \(70 · 70%\)/);

  const lineHtml = renderMarkdown("```chart\ntype: line\nQ1: 10\nQ2: 25\n```");
  assert.match(lineHtml, /<polyline /);

  const hbarHtml = renderMarkdown("```chart\ntype: hbar\nBuild: 14\nTest: 22\n```");
  assert.match(hbarHtml, /aria-label="Horizontal bar chart"/);
});

test("C4: callouts render semantic aside boxes and KaTeX renders MathML for inline, display, and fenced math without breaking currency", () => {
  const markdown = [
    "# Math & Callouts",
    "",
    "## Slide",
    "> [!WARNING] Breaking Change",
    "> Deploy the migration before switching traffic.",
    "",
    "Inline $E = mc^2$ costs $5 and $10.",
    "",
    "$$",
    "\\sum_{i=1}^{n} i = \\frac{n(n+1)}{2}",
    "$$",
    "",
    "```math",
    "a^2 + b^2 = c^2",
    "```",
  ].join("\n");

  const { html } = render(markdown);
  assert.match(html, /<aside class="silmaril-callout silmaril-callout--warning">/);
  assert.match(html, /<div class="silmaril-callout-title">Breaking Change<\/div>/);
  assert.match(html, /Deploy the migration before switching traffic\./);
  assert.match(html, /<span class="silmaril-math-inline">[\s\S]*?<math/);
  assert.match(html, /costs \$5 and \$10\./);
  assert.equal((html.match(/<div class="silmaril-math-block">/g) ?? []).length, 2);
});

test("SVG parser allowlist rejects active/external refs and strict mode keeps unsupported SVGs isolated", () => {
  // Unclosed HTML inside foreignObject fails closed.
  const malformed = '<svg xmlns="http://www.w3.org/2000/svg"><foreignObject><img src=x onerror=alert(3)></foreignObject></svg>';
  assert.equal(sanitizeSvg(malformed), null);

  const malicious = '<svg xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g1"><stop offset="0%" stop-color="currentColor"/></linearGradient></defs><a href="javascript:alert(1)"><rect width="10" height="10" fill="url(#g1)" onload="alert(2)"/></a><use href="https://evil.example/x.svg#p"/><use href="#g1"/><foreignObject><div/></foreignObject></svg>';
  const sanitized = sanitizeSvg(malicious);
  assert.ok(sanitized);
  assert.doesNotMatch(sanitized, /<a\b|javascript:|onload|onerror|foreignObject|evil\.example/i);
  assert.match(sanitized, /href="#g1"/);
  // Strict mode rejects SVGs with disallowed elements so linked `.svg` stays isolated in `<img>`.
  assert.equal(renderInlineSvgImage(malicious), null);
  const cleanSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="currentColor" style="stroke: currentColor; stroke-width: 2px"/></svg>';
  assert.match(renderInlineSvgImage(cleanSvg) ?? "", /<span class="silmaril-inline-svg"><svg/);

  // Out-of-range XML numeric entity does not throw RangeError; arbitrary CSS style properties are dropped.
  const badEntityAndStyle = '<svg xmlns="http://www.w3.org/2000/svg"><text style="fill:currentColor;background-image:url(https://evil.example/p.png)">&#99999999;ok</text></svg>';
  const cleaned = sanitizeSvg(badEntityAndStyle);
  assert.ok(cleaned);
  assert.doesNotMatch(cleaned, /background-image|evil\.example/i);
  assert.match(cleaned, /style="fill:currentColor"/);
  assert.equal(renderInlineSvgImage(badEntityAndStyle), null);

  // SVG presentation attributes enforce the same property-specific allowlist as inline style.
  const badPresentationAttrs = '<svg xmlns="http://www.w3.org/2000/svg"><rect width="10" height="10" fill="expression(alert(1))" filter="blur(4px) url(https://evil.example/f.svg#x)"/></svg>';
  const sanitizedPresentation = sanitizeSvg(badPresentationAttrs);
  assert.ok(sanitizedPresentation);
  assert.doesNotMatch(sanitizedPresentation, /expression|evil\.example|filter=/i);
  assert.equal(renderInlineSvgImage(badPresentationAttrs), null);
});
