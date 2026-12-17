import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { performance } from "node:perf_hooks";
import { test } from "node:test";
import { createIso, depthSort, fit, type IsoBox } from "../../src/pipeline/isometric.js";
import { parseIsoSpec, renderIsoBlock, renderIsoSvg } from "../../src/pipeline/iso.js";
import { render } from "../../src/pipeline/renderFile.js";

test("depthSort orders non-overlapping boxes back-to-front along x, y, and z", () => {
  const front: IsoBox & { id: string } = { id: "front", x: 100, y: 100, z: 0, w: 30, d: 30, h: 20 };
  const middle: IsoBox & { id: string } = { id: "middle", x: 40, y: 40, z: 0, w: 30, d: 30, h: 20 };
  const back: IsoBox & { id: string } = { id: "back", x: 0, y: 0, z: 0, w: 30, d: 30, h: 20 };
  const upper: IsoBox & { id: string } = { id: "upper", x: 0, y: 0, z: 25, w: 30, d: 30, h: 15 };

  const ordered = depthSort([front, upper, middle, back]);
  const ids = ordered.map((item) => item.id);

  assert.ok(ids.indexOf("back") < ids.indexOf("middle"), "back must draw before middle");
  assert.ok(ids.indexOf("middle") < ids.indexOf("front"), "middle must draw before front");
  assert.ok(ids.indexOf("back") < ids.indexOf("upper"), "lower box must draw before stacked upper box");
});

test("depthSort handles mutually cyclic overlapping boxes deterministically without dropping items", () => {
  const boxes: Array<IsoBox & { id: string }> = [
    { id: "a", x: 0, y: 0, z: 0, w: 60, d: 20, h: 20 },
    { id: "b", x: 40, y: 0, z: 0, w: 20, d: 60, h: 20 },
    { id: "c", x: 0, y: 40, z: 0, w: 60, d: 20, h: 20 },
    { id: "d", x: 0, y: 0, z: 0, w: 20, d: 60, h: 20 },
  ];

  const first = depthSort(boxes).map((b) => b.id);
  const second = depthSort(boxes).map((b) => b.id);
  assert.equal(first.length, 4);
  assert.deepEqual(first, second);
});

test("fit handles large box counts without stack overflow and produces valid positive viewport", () => {
  const boxes: IsoBox[] = [];
  for (let i = 0; i < 1000; i += 1) {
    boxes.push({ x: (i % 50) * 12, y: Math.floor(i / 50) * 12, z: 0, w: 8, d: 8, h: 6 });
  }
  const frame = fit(boxes, { width: 640, pad: 16 });
  assert.equal(frame.width, 640);
  assert.ok(Number.isFinite(frame.height) && frame.height > 0);
  assert.ok(Number.isFinite(frame.scale) && frame.scale > 0);
});

test("createIso primitives emit valid SVG path strings for slabs, cylinders, extrusions, and open boxes", () => {
  const frame = fit([{ x: 0, y: 0, z: 0, w: 120, d: 80, h: 40 }], { width: 480, pad: 16 });
  const iso = createIso(frame);

  const boxFaces = iso.slab({ x: 0, y: 0, z: 0, w: 40, d: 30, h: 16 });
  const roundedFaces = iso.slab({ x: 0, y: 0, z: 0, w: 40, d: 30, h: 16, r: 4 });
  const cylFaces = iso.cylinder({ x: 60, y: 40, z: 0, radius: 16, h: 12 });
  const extFaces = iso.extrude([[0, 0], [40, 0], [40, 20], [15, 20], [15, 40], [0, 40]], 0, 14);
  const enc = iso.openBox({ x: 0, y: 0, z: 0, w: 80, d: 60, h: 30, wall: 4, floor: 3 });

  assert.match(boxFaces.top, /^M\d/);
  assert.match(roundedFaces.left, /^M\d/);
  assert.match(cylFaces.top, /^M\d/);
  assert.match(extFaces.edges, /^M\d/);
  assert.match(enc.rim, /^M\d/);
  assert.equal(enc.inside.w, 72);
  assert.equal(enc.inside.d, 52);
  assert.equal(enc.inside.z, 3);
});

test("renderIsoBlock renders YAML and JSON scenes with all primitives, states, cables, and labels", () => {
  const yamlSource = `
title: Core cluster
width: 540
parts:
  - id: ingress
    x: 0
    y: 0
    w: 50
    d: 36
    h: 16
    r: 3
    state: on
    detail:
      panel: true
      vents: 3
      light: true
    label:
      name: Ingress
      value: active
  - id: tray
    type: enclosure
    x: 70
    y: 0
    w: 90
    d: 60
    h: 28
    wall: 4
    floor: 3
    children:
      - id: blade
        type: rising
        x: 8
        y: 8
        w: 24
        d: 36
        h: 40
        r: 2
        state: partial
        label:
          name: Blade-0
          value: syncing
      - id: bus
        type: box
        x: 42
        y: 12
        w: 20
        d: 24
        h: 10
        state: off
  - id: db
    type: cylinder
    x: 200
    y: 20
    radius: 18
    h: 8
    stack: 3
    gap: 2
    ring: true
    label:
      name: Ledger
      value: 3 vols
cables:
  - from: ingress
    to: tray
    state: on
  - points:
      - [160, 20]
      - [182, 20]
    state: partial
`;

  const html = renderIsoBlock(yamlSource);
  assert.match(html, /^<figure class="silmaril-iso">/);
  assert.match(html, /<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" class="iso" viewBox="0 0 540 \d+"/);
  assert.match(html, /<figcaption>Core cluster<\/figcaption>/);
  assert.match(html, /class="on"/);
  assert.match(html, /class="partial"/);
  assert.match(html, /class="off"/);
  assert.match(html, /class="cable on"/);
  assert.match(html, /class="cable partial"/);
  assert.match(html, /class="etch"/);
  assert.match(html, /class="light"/);
  assert.match(html, /<clipPath id="iso-[a-z0-9]+-c-1">/);
  assert.doesNotMatch(html, /<style[\s>]/i);
  assert.doesNotMatch(html, /<script[\s>]/i);

  // JSON format is accepted too via YAML superset parser
  const jsonSource = JSON.stringify({
    title: "Exploded layers",
    w: 120,
    d: 80,
    h: 10,
    gap: 16,
    layers: [
      { id: "base", name: "Base", value: "storage" },
      { id: "edge", name: "Edge", value: "routing", state: "on" },
    ],
  });
  const jsonHtml = renderIsoBlock(jsonSource);
  assert.match(jsonHtml, /<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" class="iso"/);
  assert.match(jsonHtml, /Base/);
  assert.match(jsonHtml, /Edge/);
  assert.match(jsonHtml, /class="leader"/);
});

test("scoped clipPath IDs never collide across multiple enclosures on one slide and stay deterministic", () => {
  const md = [
    "# Two enclosures",
    "",
    "## Dual chassis",
    "",
    "```iso",
    "parts:",
    "  - id: a",
    "    type: enclosure",
    "    x: 0",
    "    y: 0",
    "    w: 80",
    "    d: 60",
    "    h: 24",
    "    children:",
    "      - { type: rising, x: 8, y: 8, w: 20, d: 30, h: 32 }",
    "```",
    "",
    "```isometric",
    "parts:",
    "  - id: b",
    "    type: enclosure",
    "    x: 0",
    "    y: 0",
    "    w: 96",
    "    d: 64",
    "    h: 28",
    "    children:",
    "      - { type: rising, x: 10, y: 10, w: 22, d: 30, h: 36 }",
    "```",
  ].join("\n");

  const first = render(md, { title: "Dual" });
  const second = render(md, { title: "Dual" });
  assert.equal(first.html, second.html, "repeated builds must be byte-identical");

  const clipIds = [...first.html.matchAll(/<clipPath id="([^"]+)">/g)].map((m) => m[1]);
  assert.ok(clipIds.length >= 2, "expected multiple enclosure clipPath definitions");
  assert.equal(new Set(clipIds).size, clipIds.length, "clipPath IDs across blocks must not collide");
});

test("security hardening escapes XML payloads and enforces resource/validation caps", () => {
  const xssSpec = `
title: '<script>alert(1)</script> & "quotes"'
parts:
  - id: node
    x: 0
    y: 0
    w: 40
    d: 40
    h: 16
    label:
      name: '<img src=x onerror=alert(1)>'
      value: 'a < b & c > d'
`;
  const xssHtml = renderIsoBlock(xssSpec);
  assert.doesNotMatch(xssHtml, /<script>/i);
  assert.doesNotMatch(xssHtml, /<img\s/i);
  assert.match(xssHtml, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(xssHtml, /&lt;img src=x onerror=alert\(1\)&gt;/);

  // Oversized source rejected cleanly
  const huge = "parts:\n" + "  - { x: 0, y: 0, w: 10, d: 10, h: 10 }\n".repeat(2500);
  const hugeHtml = renderIsoBlock(huge);
  assert.match(hugeHtml, /silmaril-iso-error/);

  // Part cap enforced (including stack expansion)
  const stackOverflow = `
parts:
  - id: giant
    type: cylinder
    x: 0
    y: 0
    radius: 10
    h: 5
    stack: 99
`;
  assert.throws(() => parseIsoSpec(stackOverflow), /stack/i);

  // Invalid state enum rejected
  const badState = `
parts:
  - id: node
    x: 0
    y: 0
    w: 20
    d: 20
    h: 10
    state: 'on" onclick="alert(1)'
`;
  assert.throws(() => parseIsoSpec(badState), /invalid state/i);

  // Unknown cable endpoint rejected cleanly with escaped error block
  const badCable = `
parts:
  - id: a
    x: 0
    y: 0
    w: 20
    d: 20
    h: 10
cables:
  - from: a
    to: "<missing>"
`;
  const badCableHtml = renderIsoBlock(badCable);
  assert.match(badCableHtml, /silmaril-iso-error/);
  assert.doesNotMatch(badCableHtml, /<missing>/);
  assert.match(badCableHtml, /&lt;missing&gt;/);
});

test("shared dark and light svg.iso CSS is included in rendered output for both iso and raw svg blocks", () => {
  const md = [
    "# Theme check",
    "",
    "## Hand-authored iso SVG",
    "",
    "```svg",
    '<svg class="iso" viewBox="0 0 100 100"><polygon class="top" points="50,10 90,30 50,50 10,30"/></svg>',
    "```",
  ].join("\n");

  const result = render(md, { title: "Theme check" });
  assert.match(result.html, /svg\.iso\s*\{/);
  assert.match(result.html, /html\[data-theme="light"\]\s+svg\.iso/);
  assert.match(result.html, /svg\.iso\s+\.top\s*\{/);
  assert.match(result.html, /svg\.iso\s+\.cable\.on\s*\{/);
});

test("docs/examples/ISOMETRIC.md builds cleanly in presentation and document modes with zero iso errors", () => {
  const source = readFileSync(new URL("../../docs/examples/ISOMETRIC.md", import.meta.url), "utf8");

  const pres = render(source, { title: "Isometric showcase" });
  assert.equal(pres.type, "presentation");
  assert.equal(pres.slideCount, 6);
  assert.doesNotMatch(pres.html, /silmaril-iso-error/);

  const figures = pres.html.match(/<figure class="silmaril-iso">/g) ?? [];
  assert.equal(figures.length, 5, "expected 5 rendered isometric figures in showcase deck");

  const doc = render(`:::silmaril document\n:::\n\n${source}`, { title: "Isometric doc" });
  assert.equal(doc.type, "document");
  assert.doesNotMatch(doc.html, /silmaril-iso-error/);
});

test("200-part depth-sorted scene renders quickly with O(n^2) Kahn sort", () => {
  const parts = [];
  for (let i = 0; i < 200; i += 1) {
    parts.push({
      id: `p${i}`,
      x: (i % 20) * 18,
      y: Math.floor(i / 20) * 18,
      w: 12,
      d: 12,
      h: 8 + (i % 5) * 3,
      r: 2,
      state: i % 10 === 0 ? "on" : "normal",
    });
  }
  const spec = parseIsoSpec(JSON.stringify({ width: 640, parts }));

  const start = performance.now();
  const svg = renderIsoSvg(spec, "perf");
  const elapsedMs = performance.now() - start;

  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" class="iso"/);
  assert.ok(elapsedMs < 250, `expected 200-part isometric render < 250ms, got ${elapsedMs.toFixed(1)}ms`);
});

test("identical enclosure blocks in one document emit distinct deterministic clipPath IDs", () => {
  const fence = [
    "```iso",
    "parts:",
    "  - id: chassis",
    "    type: enclosure",
    "    x: 0",
    "    y: 0",
    "    w: 80",
    "    d: 80",
    "    h: 36",
    "    wall: 8",
    "    children:",
    "      - { type: rising, x: 8, y: 8, w: 20, d: 20, h: 30, sink: 0 }",
    "```",
  ].join("\n");

  const md = `# Duplicate enclosures\n\n## Slide 1\n\n${fence}\n\n## Slide 2\n\n${fence}\n`;
  const first = render(md, { title: "Dupes" });
  const second = render(md, { title: "Dupes" });
  assert.equal(first.html, second.html, "repeated renders with duplicate fences must stay deterministic");

  const clipIds = [...first.html.matchAll(/<clipPath id="([^"]+)">/g)].map((m) => m[1]);
  assert.equal(clipIds.length, 6, "expected 3 clipPaths per identical enclosure (cavity, bay, open-top)");
  assert.equal(new Set(clipIds).size, clipIds.length, "duplicate fences must not emit colliding clipPath IDs");
});

test("rising enclosure children paint inside open-top clip between rimBack and rimFront", () => {
  const spec = parseIsoSpec(`
parts:
  - id: rack
    type: enclosure
    x: 0
    y: 0
    w: 100
    d: 80
    h: 40
    wall: 8
    children:
      - { type: rising, x: 10, y: 10, w: 22, d: 22, h: 34, sink: 0, state: "on" }
`);
  const svg = renderIsoSvg(spec, "open-test");
  const clipMatches = [...svg.matchAll(/<clipPath id="([^"]+)"><path d="([^"]+)"\/><\/clipPath>/g)];
  assert.equal(clipMatches.length, 3, "expected cavity, rising-bay, and open-top clipPaths");

  // Verify open-top clip ceiling sits strictly above the rising child's highest projected vertex.
  const openClipMatch = clipMatches[2];
  const openClipYs = [...openClipMatch[2].matchAll(/(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g)].map((m) => Number(m[2]));
  const risingTopPath = svg.match(/<g class="on">[\s\S]*?<path class="top" d="([^"]+)"\/>/);
  assert.ok(risingTopPath, "expected rising child top face");
  const risingTopYs = [...risingTopPath[1].matchAll(/(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g)].map((m) => Number(m[2]));
  assert.ok(
    Math.min(...openClipYs) < Math.min(...risingTopYs),
    "open-top clip ceiling must sit strictly above the rising child top face",
  );

  const rimMatches = [...svg.matchAll(/<path class="rim" d="[^"]+"\/>/g)];
  assert.equal(rimMatches.length, 2, "expected separate rimBack and rimFront strokes");

  const rimBackIdx = svg.indexOf(rimMatches[0][0]);
  const openGroupIdx = svg.indexOf(`<g clip-path="url(#${openClipMatch[1]})">`);
  const rimFrontIdx = svg.lastIndexOf(rimMatches[1][0]);
  assert.ok(rimBackIdx < openGroupIdx && openGroupIdx < rimFrontIdx, "children must render between rimBack and rimFront");

  // Also verify tall narrow enclosures where the rising child projects well above -10,000 px.
  const tallSpec = parseIsoSpec(`
width: 600
parts:
  - id: tower
    type: enclosure
    x: 0
    y: 0
    w: 10
    d: 10
    h: 10
    wall: 2
    children:
      - { type: rising, x: 1, y: 1, w: 4, d: 4, h: 5000, sink: 0, state: "on" }
`);
  const tallSvg = renderIsoSvg(tallSpec, "tall-open");
  const tallClips = [...tallSvg.matchAll(/<clipPath id="([^"]+)"><path d="([^"]+)"\/><\/clipPath>/g)];
  const tallOpenYs = [...tallClips[2][2].matchAll(/(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g)].map((m) => Number(m[2]));
  const tallTopPath = tallSvg.match(/<g class="on">[\s\S]*?<path class="top" d="([^"]+)"\/>/);
  assert.ok(tallTopPath, "expected tall rising child top face");
  const tallTopYs = [...tallTopPath[1].matchAll(/(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g)].map((m) => Number(m[2]));
  assert.ok(
    Math.min(...tallOpenYs) < Math.min(...tallTopYs),
    `open-top clip ceiling (${Math.min(...tallOpenYs)}) must remain above tall child top (${Math.min(...tallTopYs)})`,
  );
});

test("layers[].label accepts both string shorthand and { name, value, side } objects", () => {
  const spec = parseIsoSpec(`
layers:
  - { w: 120, d: 90, h: 12, label: "Plain layer" }
  - { w: 120, d: 90, h: 12, state: "on", label: { name: "Control plane", value: "active", side: "end" } }
`);
  const svg = renderIsoSvg(spec, "layers-obj");
  assert.match(svg, />Plain layer<\/text>/);
  assert.match(svg, />Control plane<\/text>/);
  assert.match(svg, />active<\/text>/);
});

test("fit viewport expands to cover explicit cable waypoints and standalone label anchors", () => {
  const spec = parseIsoSpec(`
width: 480
parts:
  - { id: core, x: 0, y: 0, w: 40, d: 40, h: 20 }
cables:
  - points: [[20, 20, 0], [220, 20, 0], [220, -140, 0]]
labels:
  - { anchor: [-120, 140, 40], name: "Remote sensor", placement: "top" }
`);
  const svg = renderIsoSvg(spec, "fit-extents");
  const vb = svg.match(/viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/);
  assert.ok(vb, "expected viewBox");
  const width = Number(vb[1]);
  const height = Number(vb[2]);

  const anchor = svg.match(/<circle class="anchor" cx="([^"]+)" cy="([^"]+)"/);
  assert.ok(anchor, "expected anchor circle");
  const cx = Number(anchor[1]);
  const cy = Number(anchor[2]);
  assert.ok(cx > 0 && cx < width, `standalone anchor cx=${cx} must lie inside [0, ${width}]`);
  assert.ok(cy > 0 && cy < height, `standalone anchor cy=${cy} must lie inside [0, ${height}]`);

  const cablePath = svg.match(/<path class="cable" d="([^"]+)"\/>/);
  assert.ok(cablePath, "expected cable path");
  const coords = [...cablePath[1].matchAll(/(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g)];
  assert.equal(coords.length, 3);
  for (const [, xStr, yStr] of coords) {
    const px = Number(xStr);
    const py = Number(yStr);
    assert.ok(px >= 0 && px <= width, `cable point x=${px} outside [0, ${width}]`);
    assert.ok(py >= 0 && py <= height, `cable point y=${py} outside [0, ${height}]`);
  }
});

test("side labels de-conflict vertically and clustered top labels stack across tiers without clipping", () => {
  const spec = parseIsoSpec(`
width: 520
parts:
  - { id: a, x: 0, y: 0, w: 40, d: 40, h: 16 }
labels:
  - { anchor: [20, 20, 16], name: "Alpha long label text", value: "row 1", placement: "top" }
  - { anchor: [24, 20, 16], name: "Beta long label text", value: "row 2", placement: "top" }
  - { anchor: [28, 20, 16], name: "Gamma long label text", value: "row 3", placement: "top" }
  - { anchor: [40, 20, 8], name: "Side label one with detail", value: "first", placement: "side" }
  - { anchor: [40, 20, 8], name: "Side label two with detail", value: "second", placement: "side" }
`);
  const svg = renderIsoSvg(spec, "label-layout");
  const topNames = [...svg.matchAll(/<text class="name" x="([^"]+)" y="([^"]+)" text-anchor="(start|end)">(Alpha|Beta|Gamma)[^<]*<\/text>/g)];
  assert.equal(topNames.length, 3);
  const topYs = new Set(topNames.map((m) => Number(m[2])));
  assert.ok(topYs.size >= 2, `clustered top labels should use multiple vertical tiers, got y values: ${[...topYs].join(", ")}`);

  const sideNames = [...svg.matchAll(/<text class="name" x="([^"]+)" y="([^"]+)" text-anchor="start">Side label [^<]+<\/text>/g)];
  assert.equal(sideNames.length, 2);
  const dy = Math.abs(Number(sideNames[1][2]) - Number(sideNames[0][2]));
  assert.ok(dy >= 24, `co-located side labels must separate vertically by >= 24px, got ${dy}`);
});

test("long wide-glyph and multi-codepoint labels wrap cleanly at grapheme boundaries", () => {
  const wideRun = "W".repeat(48);
  const emojiRun = "\u{1F468}\u200D\u{1F469}\u200D\u{1F467}\u200D\u{1F466}".repeat(40);
  const accentedRun = "e\u0301".repeat(30);
  const spec = parseIsoSpec(JSON.stringify({
    width: 480,
    parts: [{ id: "a", x: 0, y: 0, w: 40, d: 40, h: 16 }],
    labels: [
      { anchor: [20, 20, 16], name: wideRun, value: emojiRun, placement: "top" },
      { anchor: [40, 20, 8], name: wideRun, value: accentedRun, placement: "side" },
    ],
  }));
  const svg = renderIsoSvg(spec, "label-wrap");
  const vb = svg.match(/viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/);
  assert.ok(vb);
  const width = Number(vb[1]);
  const height = Number(vb[2]);

  const texts = [...svg.matchAll(/<text class="(name|value)" x="([^"]+)" y="([^"]+)" text-anchor="(start|end)">([^<]+)<\/text>/g)];
  assert.ok(texts.length >= 8, `expected wrapped multi-line <text> nodes, got ${texts.length}`);

  const topWideChunks: string[] = [];
  const sideWideChunks: string[] = [];
  const emojiChunks: string[] = [];
  const accentChunks: string[] = [];

  for (const [, cls, xStr, yStr, anchor, content] of texts) {
    const x = Number(xStr);
    const y = Number(yStr);
    assert.ok(y >= 10 && y <= height, `wrapped text y=${y} clips outside [10, ${height}]`);

    // Must never emit lone UTF-16 surrogates or orphaned leading combining marks / ZWJ.
    assert.doesNotMatch(
      content,
      /(?:^|[^\uD800-\uDBFF])[\uDC00-\uDFFF]|[\uD800-\uDBFF](?:[^\uDC00-\uDFFF]|$)/,
      `wrapped chunk "${content}" split a surrogate pair`,
    );
    assert.doesNotMatch(content, /^[\u0300-\u036f\u200d]/, `wrapped chunk "${content}" split a grapheme cluster`);

    if (/^W+$/.test(content)) {
      // Wide Latin W at 12px medium sans is ~11.5px; assert actual wide-glyph fit inside viewBox.
      const wideW = content.length * 11.5;
      const left = anchor === "end" ? x - wideW : x;
      const right = anchor === "end" ? x : x + wideW;
      assert.ok(left >= 0 && right <= width + 1, `wide W chunk "${content}" [${left.toFixed(1)}, ${right.toFixed(1)}] exceeds [0, ${width}]`);
      if (cls === "name" && x < width * 0.5) {
        topWideChunks.push(content);
      } else {
        sideWideChunks.push(content);
      }
    } else if (content.includes("\u200D")) {
      emojiChunks.push(content);
    } else if (content.includes("\u0301")) {
      accentChunks.push(content);
    }
  }

  assert.equal(topWideChunks.join("") + sideWideChunks.join(""), wideRun + wideRun);
  assert.equal(emojiChunks.join(""), emojiRun);
  assert.equal(accentChunks.join(""), accentedRun);
  assert.ok(emojiChunks.length >= 2, "emoji run should wrap across multiple lines");

  // Single unsupported multi-emoji ZWJ grapheme exceeding the full line width must stay intact
  // and clamp its rendered SVG width via textLength so it never overflows the viewport.
  const unsupportedZwj = Array(40).fill("\u{1F680}").join("\u200D");
  const zwjSpec = parseIsoSpec(JSON.stringify({
    width: 360,
    parts: [{ id: "z", x: 0, y: 0, w: 40, d: 40, h: 16 }],
    labels: [
      { anchor: [20, 20, 16], name: unsupportedZwj, placement: "top" },
      { anchor: [40, 20, 8], name: unsupportedZwj, placement: "side" },
    ],
  }));
  const zwjSvg = renderIsoSvg(zwjSpec, "zwj-clamp");
  const zwjTexts = [...zwjSvg.matchAll(/<text class="name"([^>]*)>([^<]+)<\/text>/g)];
  assert.equal(zwjTexts.length, 2);
  for (const [, attrs, content] of zwjTexts) {
    assert.equal(content, unsupportedZwj, "unsupported ZWJ grapheme must not be split mid-sequence");
    assert.match(attrs, /textLength="\d+" lengthAdjust="spacingAndGlyphs"/, "oversized intact grapheme must emit textLength clamp");
  }
});

test("literal sentinel text in titles and labels survives cache miss and cache hit unchanged", () => {
  const sentinel = "__SILMARIL_ISO_SCOPE__";
  const source = [
    `title: "Diagram ${sentinel} caption"`,
    "parts:",
    "  - id: box",
    "    type: enclosure",
    "    x: 0",
    "    y: 0",
    "    w: 60",
    "    d: 60",
    "    h: 30",
    "    wall: 6",
    "    children:",
    "      - { type: rising, x: 6, y: 6, w: 14, d: 14, h: 20, sink: 0 }",
    "labels:",
    `  - { target: box, name: "Node ${sentinel}", value: "tag ${sentinel}" }`,
  ].join("\n");

  const miss = renderIsoBlock(source, "d1");
  const hit = renderIsoBlock(source, "d2");

  for (const [label, html, suffix] of [["miss", miss, "d1"], ["hit", hit, "d2"]] as const) {
    assert.match(html, new RegExp(`aria-label="Diagram ${sentinel} caption"`), `${label}: aria-label rewritten`);
    assert.match(html, new RegExp(`<figcaption>Diagram ${sentinel} caption</figcaption>`), `${label}: figcaption rewritten`);
    assert.match(html, new RegExp(`>Node ${sentinel}</text>`), `${label}: label name rewritten`);
    assert.match(html, new RegExp(`>tag ${sentinel}</text>`), `${label}: label value rewritten`);
    const clipIds = [...html.matchAll(/<clipPath id="([^"]+)">/g)].map((m) => m[1]);
    assert.equal(clipIds.length, 3);
    for (const id of clipIds) {
      assert.ok(id.includes(`-${suffix}-c-`), `${label}: expected scoped clipPath ID containing -${suffix}-c-, got ${id}`);
      assert.ok(!id.includes(sentinel), `${label}: clipPath ID retained raw sentinel`);
    }
  }
});

test("invalid and oversized iso inputs return escaped error blocks without affecting subsequent valid renders", () => {
  const valid = "parts:\n  - { x: 0, y: 0, w: 30, d: 30, h: 12 }\n";
  const baseline = renderIsoBlock(valid, "d1");
  assert.match(baseline, /<figure class="silmaril-iso">/);

  for (let i = 0; i < 80; i += 1) {
    const err = renderIsoBlock(`parts:\n  - { x: "bad-${i}" }\n`, `err-${i}`);
    assert.match(err, /silmaril-iso-error/);
  }
  const oversized = "parts:\n" + "  - { x: 0, y: 0, w: 10, d: 10, h: 10 }\n".repeat(3000);
  assert.match(renderIsoBlock(oversized, "huge"), /silmaril-iso-error/);

  const second = renderIsoBlock(valid, "d2");
  assert.match(second, /<figure class="silmaril-iso">/);
  assert.equal(renderIsoBlock(valid, "d1"), baseline);
});

const WORK_ORDER_SPEC = `
title: Scoped work-order contract
width: 880
parts:
  - id: order
    type: enclosure
    x: 0
    y: 146
    w: 106
    d: 72
    h: 22
    wall: 4
    floor: 4
    state: normal
    detail:
      panel: front
    children:
      - id: failing
        type: rising
        x: 6
        y: 8
        w: 36
        d: 48
        h: 22
        r: 2
        sink: 0.1
        state: on
        label:
          name: Failing Cases
          value: fix target
      - id: protected
        type: rising
        x: 56
        y: 8
        w: 36
        d: 48
        h: 22
        r: 2
        sink: 0.1
        state: normal
        label:
          name: Protected Cases
          value: must stay green
  - id: worker
    x: 144
    y: 78
    w: 62
    d: 50
    h: 26
    r: 3
    state: on
    detail:
      vents: 6
      panel: front
      light: on
    label:
      name: Scoped Worker
      value: scoped paths + budget
  - id: diff
    x: 248
    y: 0
    w: 54
    d: 36
    h: 20
    r: 3
    state: on
    detail:
      light: on
    label:
      name: Candidate Diff
      value: passes local checks
  - id: stop
    x: 268
    y: 58
    w: 54
    d: 36
    h: 14
    r: 3
    state: partial
    detail:
      light: off
    label:
      name: Clean Stop
      value: stop with reason
cables:
  - from: order
    to: worker
    state: on
  - from: worker
    to: diff
    state: on
  - from: worker
    to: stop
    state: partial
`;

const SANDBOX_FLOOR_SPEC = `
title: Sandboxed inner-loop floor
width: 880
parts:
  - id: identity
    x: 0
    y: 170
    w: 50
    d: 40
    h: 22
    r: 3
    state: on
    detail:
      panel: front
      light: on
    label:
      name: Managed Identity
      value: 1ES Agency / App
  - id: sandbox
    type: enclosure
    x: 88
    y: 74
    w: 152
    d: 82
    h: 26
    wall: 5
    floor: 4
    state: normal
    detail:
      vents: 10
      light: on
    label:
      name: OS Sandbox
      value: copilot-incognito
      placement: side
    children:
      - id: worktree
        type: rising
        x: 6
        y: 8
        w: 36
        d: 56
        h: 22
        r: 2
        sink: 0.15
        state: on
        label:
          name: Clean Worktree
          value: cold git start
      - id: sdk
        type: rising
        x: 56
        y: 8
        w: 36
        d: 56
        h: 28
        r: 2
        sink: 0.05
        state: on
        label:
          name: Copilot SDK
          value: empty COPILOT_HOME
      - id: cli
        type: rising
        x: 106
        y: 8
        w: 32
        d: 56
        h: 18
        r: 2
        sink: 0.25
        state: partial
        label:
          name: Repo CLI
          value: build + test
  - id: checks
    type: cylinder
    x: 286
    y: 8
    radius: 21
    h: 9
    stack: 3
    gap: 3
    ring: true
    state: normal
    label:
      name: Protected Checks
      value: read-only fixtures
cables:
  - from: identity
    to: sandbox
    state: on
  - from: sandbox
    to: checks
    state: normal
`;

interface ParsedTopLabel {
  readonly leaderX: number;
  readonly leaderY1: number;
  readonly leaderY2: number;
  readonly textX: number;
  readonly textTopY: number;
  readonly textBottomY: number;
  readonly left: number;
  readonly right: number;
  readonly name: string;
}

function extractTopLabels(svg: string): ParsedTopLabel[] {
  const results: ParsedTopLabel[] = [];
  const labelPattern = /<line class="leader" x1="([^"]+)" y1="([^"]+)" x2="([^"]+)" y2="([^"]+)"\/><circle class="anchor"[^>]+>([\s\S]*?)(?=<line class="leader"|<path class="leader"|<\/svg>)/g;
  for (const match of svg.matchAll(labelPattern)) {
    const x1 = Number(match[1]);
    const y1 = Number(match[2]);
    const y2 = Number(match[4]);
    // Skip horizontal side leaders (y1 === y2).
    if (Math.abs(y1 - y2) < 0.5) {
      continue;
    }
    const textChunk = match[5];
    const texts = [...textChunk.matchAll(/<text class="(name|value)" x="([^"]+)" y="([^"]+)" text-anchor="(start|end)"[^>]*>([^<]+)<\/text>/g)];
    assert.ok(texts.length >= 1, "expected at least one text element per top leader");
    const anchor = texts[0][4];
    const textX = Number(texts[0][2]);
    let maxWidth = 0;
    let minBaseline = Infinity;
    let maxBaseline = -Infinity;
    for (const t of texts) {
      const w = t[5].length * 6.8;
      if (w > maxWidth) {
        maxWidth = w;
      }
      const y = Number(t[3]);
      if (y < minBaseline) {
        minBaseline = y;
      }
      if (y > maxBaseline) {
        maxBaseline = y;
      }
    }
    const left = anchor === "end" ? textX - maxWidth : textX;
    const right = anchor === "end" ? textX : textX + maxWidth;
    results.push({
      leaderX: x1,
      leaderY1: y1,
      leaderY2: y2,
      textX,
      textTopY: minBaseline - 11,
      textBottomY: maxBaseline + 3,
      left,
      right,
      name: texts[0][5],
    });
  }
  return results;
}

function parseSvgPolyline(d: string): Array<readonly [number, number]> {
  return [...d.matchAll(/[ML](-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g)].map((m) => [Number(m[1]), Number(m[2])] as const);
}

function segmentsIntersect(
  a0: readonly [number, number],
  a1: readonly [number, number],
  b0: readonly [number, number],
  b1: readonly [number, number],
): boolean {
  const cross = (o: readonly [number, number], p: readonly [number, number], q: readonly [number, number]): number =>
    (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
  const d1 = cross(a0, a1, b0);
  const d2 = cross(a0, a1, b1);
  const d3 = cross(b0, b1, a0);
  const d4 = cross(b0, b1, a1);
  return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
}

test("top label vertical leaders attach beside text and never cross lower-tier labels", () => {
  for (const [label, source] of [["work-order", WORK_ORDER_SPEC], ["sandbox-floor", SANDBOX_FLOOR_SPEC]] as const) {
    const svg = renderIsoSvg(parseIsoSpec(source), label);
    const topLabels = extractTopLabels(svg);
    assert.equal(topLabels.length, 5, `${label}: expected 5 top labels`);

    for (const item of topLabels) {
      assert.ok(
        item.leaderY2 <= item.textTopY + 6,
        `${label} (${item.name}): leader top y2=${item.leaderY2} must rise alongside text top=${item.textTopY}, not stop below the tier`,
      );
    }

    for (let i = 0; i < topLabels.length; i += 1) {
      for (let j = 0; j < topLabels.length; j += 1) {
        if (i === j) {
          continue;
        }
        const upper = topLabels[i];
        const other = topLabels[j];
        // Check if upper's vertical leader segment [leaderY2, leaderY1] passes vertically through other's text band.
        if (upper.leaderY2 < other.textBottomY && upper.leaderY1 > other.textTopY) {
          assert.ok(
            upper.leaderX < other.left - 2 || upper.leaderX > other.right + 2,
            `${label}: vertical leader of "${upper.name}" (x=${upper.leaderX}, y=${upper.leaderY2}..${upper.leaderY1}) crosses text of "${other.name}" (x=${other.left.toFixed(1)}..${other.right.toFixed(1)}, y=${other.textTopY}..${other.textBottomY})`,
          );
        }
      }
    }
  }
});

test("auto-routed cables avoid intermediate solids, collinear overlap, and horizontal side leaders", () => {
  const workOrderSvg = renderIsoSvg(parseIsoSpec(WORK_ORDER_SPEC), "work-order-cables");
  const cablePaths = [...workOrderSvg.matchAll(/<path class="cable[^"]*" d="([^"]+)"\/>/g)].map((m) => parseSvgPolyline(m[1]));
  assert.equal(cablePaths.length, 3, "expected 3 cables in work-order diagram");

  // Cable 1 (worker -> diff) and Cable 2 (worker -> stop) share the worker origin; they must not share an intermediate elbow direction.
  const workerToDiff = cablePaths[1];
  const workerToStop = cablePaths[2];
  assert.equal(workerToDiff.length, 3);
  assert.equal(workerToStop.length, 3);
  const diffDirY = workerToDiff[1][1] - workerToDiff[0][1];
  const stopDirY = workerToStop[1][1] - workerToStop[0][1];
  assert.ok(
    diffDirY < 0 && stopDirY > 0,
    `worker->diff must route up-right around stop (dy=${diffDirY}) while worker->stop routes down-right (dy=${stopDirY})`,
  );

  // In sandbox-floor, the sandbox->checks cable must not cross OS Sandbox's horizontal side leader.
  const sandboxSvg = renderIsoSvg(parseIsoSpec(SANDBOX_FLOOR_SPEC), "sandbox-cables");
  const sandboxCables = [...sandboxSvg.matchAll(/<path class="cable[^"]*" d="([^"]+)"\/>/g)].map((m) => parseSvgPolyline(m[1]));
  const sideLeaderMatch = sandboxSvg.match(/<line class="leader" x1="([^"]+)" y1="([^"]+)" x2="([^"]+)" y2="\2"\/>/);
  assert.ok(sideLeaderMatch, "expected horizontal side leader for OS Sandbox");
  const sideA: readonly [number, number] = [Number(sideLeaderMatch[1]), Number(sideLeaderMatch[2])];
  const sideB: readonly [number, number] = [Number(sideLeaderMatch[3]), Number(sideLeaderMatch[2])];

  for (const pts of sandboxCables) {
    for (let s = 0; s < pts.length - 1; s += 1) {
      assert.equal(
        segmentsIntersect(pts[s], pts[s + 1], sideA, sideB),
        false,
        `cable segment (${pts[s]})->(${pts[s + 1]}) must not cross horizontal side leader (${sideA})->(${sideB})`,
      );
    }
  }
});

test("front panel detail spans available face slot and keeps clear of front status light", () => {
  const soloPanelSvg = renderIsoSvg(
    parseIsoSpec(`
width: 560
parts:
  - id: chassis
    x: 0
    y: 0
    w: 106
    d: 72
    h: 22
    detail:
      panel: front
`),
    "solo-panel",
  );
  const faceMatch = soloPanelSvg.match(/<path class="left" d="([^"]+)"\/>/);
  const panelMatch = soloPanelSvg.match(/<path class="etch" d="([^"]+)"\/>/);
  assert.ok(faceMatch && panelMatch, "expected front face and panel etch path");
  const faceXs = parseSvgPolyline(faceMatch[1]).map((p) => p[0]);
  const panelXs = parseSvgPolyline(panelMatch[1]).map((p) => p[0]);
  const faceSpan = Math.max(...faceXs) - Math.min(...faceXs);
  const panelSpan = Math.max(...panelXs) - Math.min(...panelXs);
  assert.ok(
    panelSpan >= faceSpan * 0.65,
    `solo front panel width (${panelSpan.toFixed(1)}) should span most of the front face (${faceSpan.toFixed(1)})`,
  );

  const lightAndPanelSvg = renderIsoSvg(
    parseIsoSpec(`
width: 560
parts:
  - id: identity
    x: 0
    y: 0
    w: 50
    d: 40
    h: 22
    detail:
      panel: front
      light: on
`),
    "light-and-panel",
  );
  const lightMatch = lightAndPanelSvg.match(/<path class="light" d="([^"]+)"\/>/);
  const lpPanelMatch = lightAndPanelSvg.match(/<path class="etch" d="([^"]+)"\/>/);
  assert.ok(lightMatch && lpPanelMatch, "expected light and panel paths");
  const lightMaxX = Math.max(...parseSvgPolyline(lightMatch[1]).map((p) => p[0]));
  const panelMinX = Math.min(...parseSvgPolyline(lpPanelMatch[1]).map((p) => p[0]));
  assert.ok(
    panelMinX > lightMaxX + 2,
    `front panel left edge (${panelMinX.toFixed(1)}) must clear status light right edge (${lightMaxX.toFixed(1)})`,
  );
});

test("rising enclosure children omit top groove by default and emit it when groove: true is set", () => {
  const defaultSvg = renderIsoSvg(
    parseIsoSpec(`
width: 480
parts:
  - id: bay
    type: enclosure
    x: 0
    y: 0
    w: 80
    d: 60
    h: 24
    wall: 4
    floor: 4
    children:
      - { type: rising, x: 8, y: 8, w: 30, d: 36, h: 20, sink: 0.1 }
`),
    "groove-default",
  );
  assert.doesNotMatch(defaultSvg, /<path class="etch"/, "rising child must not emit an unrequested top groove by default");

  const optInSvg = renderIsoSvg(
    parseIsoSpec(`
width: 480
parts:
  - id: bay
    type: enclosure
    x: 0
    y: 0
    w: 80
    d: 60
    h: 24
    wall: 4
    floor: 4
    children:
      - { type: rising, x: 8, y: 8, w: 30, d: 36, h: 20, sink: 0.1, groove: true }
`),
    "groove-opt-in",
  );
  assert.match(optInSvg, /<path class="etch"/, "rising child with groove: true must emit top pull-latch etch");
});

test("width accepts 'auto' (and defaults to auto) to size diagrams proportionally to their geometry", () => {
  const parsedAuto = parseIsoSpec(`
width: auto
parts:
  - { id: a, x: 0, y: 0, w: 40, d: 30, h: 16 }
`);
  assert.equal(parsedAuto.width, "auto");

  const parsedUpper = parseIsoSpec(`
width: AUTO
parts:
  - { id: a, x: 0, y: 0, w: 40, d: 30, h: 16 }
`);
  assert.equal(parsedUpper.width, "auto");

  assert.throws(
    () => parseIsoSpec(`width: wide\nparts:\n  - { x: 0, y: 0, w: 40, d: 30, h: 16 }\n`),
    /width/i,
  );

  const smallSvg = renderIsoSvg(
    parseIsoSpec(`
width: auto
parts:
  - { id: a, x: 0, y: 0, w: 46, d: 34, h: 16 }
  - { id: b, x: 76, y: 0, w: 46, d: 34, h: 16 }
`),
    "auto-small",
  );
  const wideSvg = renderIsoSvg(
    parseIsoSpec(WORK_ORDER_SPEC.replace("width: 880", "width: auto")),
    "auto-wide",
  );

  const smallW = Number(smallSvg.match(/viewBox="0 0 (\d+(?:\.\d+)?) /)?.[1]);
  const wideW = Number(wideSvg.match(/viewBox="0 0 (\d+(?:\.\d+)?) /)?.[1]);
  assert.ok(smallW >= 300 && smallW <= 460, `compact 2-part auto width should be compact, got ${smallW}`);
  assert.ok(wideW >= 760 && wideW <= 880, `wide 4-stage auto width should expand up to slide card width, got ${wideW}`);
  assert.ok(wideW > smallW, `wide scene (${wideW}) must auto-size wider than compact scene (${smallW})`);
});
