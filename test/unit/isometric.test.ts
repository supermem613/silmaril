import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { performance } from "node:perf_hooks";
import { test } from "node:test";
import {
  createIso,
  cylinderBounds,
  depthSort,
  fit,
  orientedBoxBounds,
  type IsoBox,
} from "../../src/pipeline/isometric.js";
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
  assert.equal(pres.slideCount, 14);
  assert.doesNotMatch(pres.html, /silmaril-iso-error/);

  const figures = pres.html.match(/<figure class="silmaril-iso">/g) ?? [];
  assert.equal(figures.length, 15, "expected 15 rendered isometric figures in showcase deck");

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

test("createIso cylinder supports x, y, and z axes with accurate bounds and non-overlapping cap/barrel paths", () => {
  const xCyl = { x: 10, y: 20, z: 15, radius: 8, h: 12, axis: "x" as const };
  const yCyl = { x: 40, y: 10, z: 15, radius: 8, h: 12, axis: "y" as const };
  const zCyl = { x: 70, y: 20, z: 0, radius: 8, h: 12, axis: "z" as const };

  assert.deepEqual(cylinderBounds(xCyl), { x: 10, y: 12, z: 7, w: 12, d: 16, h: 16 });
  assert.deepEqual(cylinderBounds(yCyl), { x: 32, y: 10, z: 7, w: 16, d: 12, h: 16 });
  assert.deepEqual(cylinderBounds(zCyl), { x: 62, y: 12, z: 0, w: 16, d: 16, h: 12 });

  const frame = fit([cylinderBounds(xCyl), cylinderBounds(yCyl), cylinderBounds(zCyl)], { width: 480, pad: 16 });
  const iso = createIso(frame);

  const xf = iso.cylinder(xCyl);
  const yf = iso.cylinder(yCyl);
  assert.match(xf.left, /^M/, "x-axis cylinder must emit barrel path in left");
  assert.match(xf.right, /^M/, "x-axis cylinder must emit near end cap in right");
  assert.match(xf.edges, /^M/, "x-axis cylinder must emit silhouette and cap rim edges");
  assert.equal(xf.top, "", "x-axis cylinder leaves top empty so right cap paints cleanly over barrel");

  assert.match(yf.left, /^M/, "y-axis cylinder must emit near end cap in left");
  assert.match(yf.right, /^M/, "y-axis cylinder must emit barrel path in right");
  assert.match(yf.edges, /^M/, "y-axis cylinder must emit silhouette and cap rim edges");
  assert.equal(yf.top, "", "y-axis cylinder leaves top empty");
});

test("orientedBox projects tilted 3D boxes with back-face culling, AABB bounds, and face point mapping", () => {
  const lid = { x: 0, y: 0, z: 10, w: 80, d: 4, h: 52, rx: 20, pivot: [40, 0, 10] as const };
  const bounds = orientedBoxBounds(lid);
  // Right-handed Rx(+20 deg) leans the top (+z) of the 52-unit lid backward into negative Y.
  assert.ok(bounds.y < 0, `tilted lid AABB should extend into negative Y, got y=${bounds.y}`);
  assert.ok(bounds.h > 45 && bounds.h < 54, `tilted lid vertical span should be ~50, got h=${bounds.h}`);

  const frame = fit([bounds], { width: 400, pad: 16 });
  const iso = createIso(frame);
  const result = iso.orientedBox(lid);

  assert.ok(result.visibleFaces.has("front"), "tilted laptop lid must expose its front screen face");
  assert.ok(result.visibleFaces.has("right"), "tilted laptop lid must expose its right side edge");
  assert.ok(result.visibleFaces.has("top"), "tilted laptop lid must expose its top edge");
  assert.ok(!result.visibleFaces.has("back"), "tilted laptop lid must cull its back face");
  assert.match(result.faces.left, /^M/, "front screen face must emit left-shaded path");
  assert.match(result.faces.edges, /^M/, "oriented box must emit crisp visible edges");

  const screenCenter = result.mapFace("front", 0.5, 0.5);
  assert.ok(screenCenter[2] > 30, `screen center should lift above z=30, got ${screenCenter[2]}`);
  assert.ok(screenCenter[1] < 0, `screen center should lean backward in Y, got ${screenCenter[1]}`);
});

test("slabWithHoles and extrudeWithHoles emit evenodd top contours and clipped inner far walls", () => {
  const box: IsoBox = { x: 0, y: 0, z: 0, w: 100, d: 60, h: 8, r: 4 };
  const frame = fit([box], { width: 480, pad: 16 });
  const iso = createIso(frame);

  const res = iso.slabWithHoles(box, [
    { kind: "circle", x: 12, y: 12, radius: 4 },
    { kind: "rect", x: 35, y: 20, w: 30, d: 10, r: 5 },
  ]);

  // Evenodd top path has 3 closed subpaths: outer boundary + 2 holes.
  const subpathCount = (res.faces.top.match(/Z/g) ?? []).length;
  assert.equal(subpathCount, 3, `expected 3 closed subpaths in evenodd top, got ${subpathCount}`);
  assert.equal(res.holeWalls.length, 2, "expected inner far wall records for both holes");
  for (const hole of res.holeWalls) {
    assert.match(hole.clip, /^M.*Z$/, "hole clip must be a closed path");
    assert.ok(hole.left.length > 0 || hole.right.length > 0, "hole must emit visible inner far walls");
    assert.match(hole.edges, /^M/, "hole must emit inner rim edges");
  }

  const extRes = iso.extrudeWithHoles(
    [[0, 0], [80, 0], [80, 50], [0, 50]],
    0,
    6,
    [{ kind: "polygon", points: [[20, 15], [50, 15], [35, 35]] }],
  );
  assert.equal((extRes.faces.top.match(/Z/g) ?? []).length, 2);
  assert.equal(extRes.holeWalls.length, 1);
});

test("top-level view/rotate rotates the 3D scene and reveals 4-sided face details", () => {
  const baseSpec = `
parts:
  - id: server
    x: 0
    y: 0
    w: 60
    d: 40
    h: 24
    detail:
      vents: front
      panel: back
      light:
        side: front
        state: on
    features:
      - type: ring
        face: back
        u: 0.5
        v: 0.5
        radius: 6
        spokes: 4
`;
  const frontView = renderIsoSvg(parseIsoSpec(`view: front-right\n${baseSpec}`), "v-fr");
  const backView = renderIsoSvg(parseIsoSpec(`view: back-left\n${baseSpec}`), "v-bl");
  const rot180View = renderIsoSvg(parseIsoSpec(`rotate: 180\n${baseSpec}`), "v-bl");

  // Front view shows front light + front vents, hides back ring/panel.
  assert.match(frontView, /class="light"/, "front-right view must render front status light");
  // Back view (180 deg) hides front light and reveals the back-face panel & spoked ring.
  assert.doesNotMatch(backView, /class="light"/, "back-left view must cull front-only light");
  assert.match(backView, /class="etch"/, "back-left view must reveal back-face panel and spoked ring");
  assert.equal(backView, rot180View, "view: back-left and rotate: 180 must render identical SVG");

  // All 4 compass aliases parse cleanly; invalid angle throws.
  assert.equal(parseIsoSpec(`view: sw\n${baseSpec}`).view, 90);
  assert.equal(parseIsoSpec(`view: ne\n${baseSpec}`).view, 270);
  assert.throws(() => parseIsoSpec(`rotate: 45\n${baseSpec}`), /rotate|view/i);
});

test("face features render grids, honeycombs, concentric spoked rings, rects, and accented waveforms", () => {
  const svg = renderIsoSvg(
    parseIsoSpec(`
parts:
  - id: scope
    x: 0
    y: 0
    w: 90
    d: 50
    h: 44
    features:
      - type: grid
        face: front
        style: lines
        cols: 8
        rows: 4
        u: 0.08
        v: 0.12
        w: 0.52
        h: 0.62
      - type: polyline
        face: front
        state: on
        points:
          - [0.10, 0.50]
          - [0.22, 0.25]
          - [0.34, 0.65]
          - [0.56, 0.35]
      - type: grid
        face: right
        style: honeycomb
        cols: 5
        rows: 3
      - type: ring
        face: top
        u: 0.5
        v: 0.5
        radius: 14
        rings: 3
        spokes: 6
      - type: rect
        face: front
        u: 0.70
        v: 0.70
        w: 0.20
        h: 0.14
        fill: accent
`),
    "features-test",
  );

  assert.match(svg, /class="etch"/, "grid, honeycomb, and rings must emit etch paths");
  assert.match(svg, /class="accent-stroke"/, "state: on face polyline must emit accent-stroke path");
  assert.match(svg, /class="fill-accent"/, "fill: accent face rect must emit fill-accent path");
});

test("holes on boxes, extrudes, and layers emit evenodd tops and clipped inner walls", () => {
  const svg = renderIsoSvg(
    parseIsoSpec(`
w: 90
d: 54
h: 6
gap: 14
layers:
  - id: pcb
    name: PCB
    holes:
      - { type: circle, x: 8, y: 8, radius: 3 }
      - { type: circle, x: 82, y: 46, radius: 3 }
  - id: glass
    name: Display glass
    holes:
      - { type: rect, x: 30, y: 6, w: 30, d: 6, r: 3 }
`),
    "holes-test",
  );

  assert.match(svg, /fill-rule="evenodd"/, "slabs with holes must render evenodd top faces");
  assert.match(svg, /<clipPath id="holes-test-c-1">/, "holes must emit scoped clipPath for inner far walls");
});

test("enclosure supports cylinder and extrude children, plus tilted boxes, x/y cylinders, standalone rings/lines, ghost, and repeat", () => {
  const svg = renderIsoSvg(
    parseIsoSpec(`
parts:
  - id: hdd
    type: enclosure
    x: 0
    y: 0
    w: 96
    d: 68
    h: 22
    wall: 4
    floor: 3
    children:
      - id: platters
        type: cylinder
        x: 32
        y: 30
        radius: 22
        h: 3
        stack: 3
        gap: 2
        ring: true
      - id: arm
        type: extrude
        z: 10
        h: 3
        state: on
        points:
          - [58, 12]
          - [78, 16]
          - [74, 24]
          - [50, 32]
  - id: lid
    x: 110
    y: 0
    w: 60
    d: 4
    h: 40
    rx: 18
    pivot: [140, 0, 0]
    features:
      - type: grid
        face: front
        style: cells
        cols: 2
        rows: 3
        active: [[0, 1]]
  - id: wheel
    type: cylinder
    axis: x
    x: 170
    y: 25
    z: 20
    radius: 10
    h: 6
    spokes: 4
  - id: rotor-env
    type: ring
    plane: z
    x: 140
    y: 60
    z: 28
    radius: 18
    dashed: true
    state: on
  - id: wire
    type: line
    points: [[96, 30, 8], [110, 30, 8], [110, 30, 20]]
    dashed: true
    state: on
  - id: ghost-stack
    type: cylinder
    x: 210
    y: 30
    radius: 12
    h: 8
    stack: 2
    ghost: true
  - id: keys
    x: 0
    y: 84
    w: 8
    d: 8
    h: 5
    r: 1.5
    repeat:
      cols: 4
      rows: 2
      dx: 10
      dy: 10
      active: [[2, 0]]
      skip: [[3, 1]]
`),
    "full-showcase-test",
  );

  assert.doesNotMatch(svg, /silmaril-iso-error/);
  assert.match(svg, /class="ghost"/, "ghost cylinder must emit ghost class");
  assert.match(svg, /class="[^"]*dashed/, "dashed ring/line must emit dashed class");
  assert.match(svg, /class="fill-accent"/, "active cell on tilted lid must emit fill-accent");
  // Repeat grid of 4x2 with 1 skipped cell expands to 7 keycap boxes (1 active in state on).
  const parsed = parseIsoSpec(`
parts:
  - x: 0
    y: 0
    w: 8
    d: 8
    h: 5
    repeat:
      cols: 4
      rows: 2
      dx: 10
      dy: 10
      active: [[2, 0]]
      skip: [[3, 1]]
`);
  assert.equal(parsed.parts.length, 7);
  assert.equal(parsed.parts.filter((p) => p.state === "on").length, 1);
});

test("all four view angles render every new primitive cleanly without NaN or errors", () => {
  const sceneBody = `
parts:
  - id: bay
    type: enclosure
    x: 0
    y: 0
    w: 90
    d: 70
    h: 28
    wall: 4
    floor: 4
    detail:
      vents: all
      panel: back
      light: { side: left, state: on }
    children:
      - type: cylinder
        x: 34
        y: 30
        z: 1
        radius: 18
        h: 4
        rings: 3
        spokes: 4
      - type: cylinder
        axis: x
        x: 56
        y: 30
        z: 10
        radius: 5
        h: 18
      - type: extrude
        z: 6
        h: 3
        points: [[6, 6], [28, 12], [24, 18], [6, 14]]
        holes:
          - type: circle
            x: 12
            y: 11
            radius: 2.5
  - id: lid
    type: box
    x: 0
    y: -6
    z: 28
    w: 90
    d: 5
    h: 55
    rx: 22
    pivot: [45, 0, 28]
    features:
      - type: rect
        face: front
        u: 0.08
        v: 0.1
        w: 0.84
        h: 0.8
        fill: surface
      - type: polyline
        face: front
        state: on
        points: [[0.14, 0.5], [0.4, 0.25], [0.65, 0.7], [0.85, 0.45]]
  - id: pcb
    type: box
    x: 110
    y: 10
    w: 60
    d: 50
    h: 8
    holes:
      - type: circle
        x: 18
        y: 25
        radius: 7
      - type: rect
        x: 34
        y: 16
        w: 16
        d: 18
        r: 4
    features:
      - type: grid
        face: top
        style: honeycomb
        cols: 4
        rows: 3
        u: 0.1
        v: 0.1
        w: 0.8
        h: 0.8
  - type: ring
    plane: x
    x: 180
    y: 35
    z: 15
    radius: 10
    rings: 2
    spokes: 4
    dashed: true
  - type: line
    points: [[110, 35, 10], [180, 35, 15]]
    dashed: true
    state: on
cables:
  - from: bay
    to: pcb
    dashed: true
    state: on
`;

  const views = ["front-right", "front-left", "back-left", "back-right"] as const;
  const outputs = views.map((view) => renderIsoBlock(`view: ${view}\n${sceneBody}`, `rot-${view}`));
  for (let i = 0; i < outputs.length; i += 1) {
    assert.doesNotMatch(outputs[i], /silmaril-iso-error/, `view ${views[i]} must not error`);
    assert.doesNotMatch(outputs[i], /NaN|Infinity/, `view ${views[i]} must not emit NaN/Infinity`);
    assert.match(outputs[i], /class="cable on dashed"/, `view ${views[i]} must keep dashed cable`);
    assert.match(outputs[i], /fill-rule="evenodd"/, `view ${views[i]} must keep punched holes`);
  }
  // Distinct views produce distinct projected geometry.
  assert.notEqual(outputs[0], outputs[1]);
  assert.notEqual(outputs[0], outputs[2]);
  assert.notEqual(outputs[1], outputs[3]);
});

test("strict validation rejects invalid view, conflicting view/rotate, bad feature/hole/axis, and repeat caps", () => {
  assert.throws(() => parseIsoSpec("view: diagonal\nparts:\n  - { w: 10, d: 10, h: 10 }"), /Invalid view/);
  assert.throws(
    () => parseIsoSpec("view: 90\nrotate: 180\nparts:\n  - { w: 10, d: 10, h: 10 }"),
    /Conflicting "view"/,
  );
  assert.throws(
    () => parseIsoSpec("parts:\n  - { type: cylinder, radius: 10, h: 10, axis: w }"),
    /Invalid axis/,
  );
  assert.throws(
    () => parseIsoSpec("parts:\n  - { w: 20, d: 20, h: 10, features: [{ type: star }] }"),
    /Unsupported feature type/,
  );
  assert.throws(
    () => parseIsoSpec("parts:\n  - { w: 20, d: 20, h: 10, holes: [{ type: hex, x: 5, y: 5 }] }"),
    /Invalid hole type/,
  );
  assert.throws(
    () => parseIsoSpec("parts:\n  - { w: 10, d: 10, h: 10, repeat: { cols: 20, rows: 20 } }"),
    /exceeds maximum of 256 clones/,
  );
  // Three 200-clone repeats exceed MAX_ISO_PARTS (512).
  assert.throws(
    () => parseIsoSpec(`
parts:
  - { w: 5, d: 5, h: 5, repeat: { cols: 20, rows: 10 } }
  - { w: 5, d: 5, h: 5, repeat: { cols: 20, rows: 10 } }
  - { w: 5, d: 5, h: 5, repeat: { cols: 20, rows: 10 } }
`),
    /exceeds maximum of 512 rendered solids/,
  );
});

test("orientedBox exposes face: bottom features with top-to-bottom v orientation when hinged open", () => {
  const proj = createIso({ scale: 1, origin: [200, 200] });
  const lid = proj.orientedBox({
    x: 0,
    y: 5,
    z: 9,
    w: 176,
    d: 112,
    h: 6,
    rx: 106,
    pivot: [0, 5, 9],
  });
  assert.ok(lid.visibleFaces.has("bottom"), "hinged rx: 106 lid exposes its bottom face");
  assert.ok(!lid.visibleFaces.has("top"), "hinged rx: 106 lid hides its outer top shell");
  const topEdge = lid.mapFace("bottom", 0.5, 0);
  const hingeEdge = lid.mapFace("bottom", 0.5, 1);
  assert.ok(
    topEdge[2] > hingeEdge[2] + 90,
    `expected v=0 to map to the raised top edge (z=${topEdge[2]}) above v=1 hinge (z=${hingeEdge[2]})`,
  );

  const spec = `
title: Hinged laptop lid with bottom-face screen
width: auto
parts:
  - id: lid
    x: 0
    y: 5
    z: 9
    w: 176
    d: 112
    h: 6
    rx: 106
    pivot: [0, 5, 9]
    features:
      - face: bottom
        type: rect
        u: 0.05
        v: 0.07
        w: 0.9
        h: 0.86
      - face: bottom
        type: polyline
        state: on
        points: [[0.2, 0.2], [0.8, 0.2]]
`;
  const html = renderIsoBlock(spec, "hinged-bottom-face");
  assert.doesNotMatch(html, /silmaril-iso-error/, "face: bottom must parse without error");
  assert.match(html, /class="accent-stroke"/, "visible bottom-face polyline must render accent stroke");
  assert.doesNotMatch(html, /NaN|Infinity/);
});

test("opt-in style: technical and universal arbitrary CSS colors work across every iso element", () => {
  const spec = parseIsoSpec(`
title: Technical style with arbitrary colors
style: technical
accent: "#e03e2d"
colors:
  surface: "#fafafa"
  edge: rgb(42, 46, 52)
  etch: hsl(210 10% 60%)
width: 640
parts:
  - id: base
    type: box
    x: 0
    y: 0
    z: 0
    w: 80
    d: 60
    h: 16
    color: oklch(62% 0.22 28)
    stroke: "#222222"
    features:
      - face: top
        type: rect
        u: 0.1
        v: 0.1
        w: 0.35
        h: 0.35
        fill: "#ff6600"
        stroke: navy
      - face: top
        type: grid
        u: 0.55
        v: 0.1
        w: 0.35
        h: 0.35
        cols: 2
        rows: 2
        style: filled
        color: coral
      - face: top
        type: polyline
        points: [[0.1, 0.7], [0.9, 0.7]]
        stroke: "rgb(10, 130, 80)"
    label:
      name: Base
      value: Custom
      color: crimson
  - id: tray
    type: enclosure
    x: 96
    y: 0
    z: 0
    w: 60
    d: 50
    h: 20
    wall: 4
    floor: 4
    fill: "#e8eef5"
    children:
      - type: rising
        x: 6
        y: 6
        w: 20
        d: 24
        h: 14
        color: rebeccapurple
  - id: rotor
    type: ring
    plane: z
    x: 40
    y: 30
    z: 24
    radius: 14
    fill: "rgba(224, 62, 45, 0.25)"
    stroke: "#c0392b"
  - id: rail
    type: line
    points: [[0, 0, 26], [80, 0, 26]]
    color: darkorange
cables:
  - from: base
    to: tray
    color: "#1b998b"
labels:
  - target: tray
    name: Tray
    placement: side
    color: "color-mix(in oklab, #e03e2d, #000000 15%)"
`);
  assert.equal(spec.style, "technical");
  assert.equal(spec.colors?.accent, "#e03e2d");

  const svg = renderIsoSvg(spec, "colors-all");
  assert.match(svg, /class="iso iso--technical"/);
  assert.match(svg, /--iso-surface:#fafafa/);
  assert.match(svg, /--iso-accent:#e03e2d/);
  assert.match(svg, /--iso-edge:rgb\(42, 46, 52\)/);
  assert.match(svg, /class="colored" style="--iso-accent:oklch\(62% 0\.22 28\);--iso-edge:#222222"/);
  assert.match(svg, /class="custom-fill" style="--iso-part-fill:#e8eef5"/);
  assert.match(svg, /class="colored" style="--iso-accent:rebeccapurple"/);
  assert.match(svg, /style="fill:#ff6600;stroke:none"/);
  assert.match(svg, /style="stroke:navy"/);
  assert.match(svg, /style="fill:coral;stroke:none"/);
  assert.match(svg, /style="stroke:rgb\(10, 130, 80\)"/);
  assert.match(svg, /style="fill:rgba\(224, 62, 45, 0\.25\);stroke:none"/);
  assert.match(svg, /style="stroke:#c0392b"/);
  assert.match(svg, /style="stroke:darkorange"/);
  assert.match(svg, /class="cable" style="stroke:#1b998b"/);
  assert.match(svg, /--iso-edge:crimson;--iso-ink:crimson;--muted:crimson/);
  assert.match(svg, /--iso-edge:color-mix\(in oklab, #e03e2d, #000000 15%\)/);
  assert.doesNotMatch(svg, /NaN|Infinity/);
});

test("iso color parser rejects unsafe CSS injection values and unknown styles", () => {
  assert.throws(
    () => parseIsoSpec(`style: neon\nparts:\n  - { w: 20, d: 20, h: 10 }\n`),
    /style/i,
  );
  const badColors = [
    "red; background: url(evil)",
    "url(https://evil.example/x.svg)",
    "var(--secret)",
    "expression(alert(1))",
    "#12",
    "rgb(1, 2, 3))",
    "not a color!",
  ];
  for (const bad of badColors) {
    assert.throws(
      () => parseIsoSpec(`accent: "${bad}"\nparts:\n  - { w: 20, d: 20, h: 10 }\n`),
      /Invalid color/i,
      `accent must reject "${bad}"`,
    );
    assert.throws(
      () => parseIsoSpec(`parts:\n  - { w: 20, d: 20, h: 10, color: "${bad}" }\n`),
      /Invalid color/i,
      `part.color must reject "${bad}"`,
    );
    assert.throws(
      () => parseIsoSpec(`parts:\n  - { w: 20, d: 20, h: 10, features: [{ face: top, type: rect, u: 0.1, v: 0.1, w: 0.2, h: 0.2, fill: "${bad}" }] }\n`),
      /Invalid color|fill/i,
      `feature.fill must reject "${bad}"`,
    );
  }
});

test("box taper, rounded orientedBox, slits grid, fan blades, rect corner radius, and left-gutter side labels", () => {
  const spec = parseIsoSpec(`
style: technical
parts:
  - id: cap
    x: 0
    y: 0
    z: 0
    w: 40
    d: 30
    h: 12
    r: 3
    taper: 0.2
    features:
      - { face: top, type: rect, u: 0.1, v: 0.1, w: 0.8, h: 0.8, r: 2, fill: none }
      - { face: front, type: grid, style: slits, u: 0.1, v: 0.2, w: 0.8, h: 0.6, cols: 5, rows: 1 }
      - { face: right, type: ring, u: 0.5, v: 0.5, radius: 8, rings: [8, 3], blades: 7 }
  - id: lid
    x: 60
    y: 0
    z: 0
    w: 40
    d: 30
    h: 6
    r: 4
    rx: -30
    pivot: [60, 0, 0]
labels:
  - target: cap
    name: Left callout
    value: left gutter
    placement: side
    side: end
  - target: lid
    name: Right callout
    value: right gutter
    placement: side
    side: start
`);
  const svg = renderIsoSvg(spec, "new-features");
  // Tapered box produces sloped top face with valid polygon/path geometry and no NaN.
  assert.doesNotMatch(svg, /NaN|Infinity/);
  // Rounded rect feature emits a multi-point polygon (> 4 vertices) on the top face.
  const roundedRectMatch = svg.match(/<path class="etch" d="M[^"]+Z"\/>/g) ?? [];
  assert.ok(roundedRectMatch.some((p) => (p.match(/L/g)?.length ?? 0) >= 8), "expected rounded rect feature path with >= 8 segments");
  // Slits grid renders 5 open single-stroke etch segments in one path (no Z closure).
  const openEtchPaths = [...svg.matchAll(/<path class="etch" d="([^"]+)"\/>/g)]
    .map((m) => m[1])
    .filter((d) => !d.includes("Z"));
  assert.ok(
    openEtchPaths.some((d) => (d.match(/M/g)?.length ?? 0) === 5 && (d.match(/L/g)?.length ?? 0) === 5),
    "expected slits grid to emit 5 open single-stroke segments",
  );
  // Fan blades render 7 shaded swept paddles combined into a single class="left" path (7 closed subpaths).
  const leftPathDs = [...svg.matchAll(/<path class="left" d="([^"]+)"\/>/g)].map((m) => m[1]);
  assert.ok(
    leftPathDs.some((d) => (d.match(/Z/g)?.length ?? 0) === 7),
    "expected 7 shaded fan blade subpaths in class=\"left\" path",
  );
  // Left-gutter side label anchors text with text-anchor="end" and stays inside positive viewBox X.
  assert.match(svg, /<text class="name" x="([0-9.]+)" y="[0-9.]+" text-anchor="end"[^>]*>Left callout<\/text>/);
  assert.match(svg, /<text class="name" x="([0-9.]+)" y="[0-9.]+" text-anchor="start"[^>]*>Right callout<\/text>/);
  // Invalid taper and blades bounds are rejected.
  assert.throws(() => parseIsoSpec(`parts:\n  - { w: 20, d: 20, h: 10, taper: -0.1 }\n`), /taper/i);
  assert.throws(() => parseIsoSpec(`parts:\n  - { w: 20, d: 20, h: 10, features: [{ face: top, type: ring, u: 0.5, v: 0.5, radius: 5, blades: -1 }] }\n`), /blades/i);
});

test("technical top labels preserve explicit side: end fallback and stop leaders below bottom text line", () => {
  const spec = parseIsoSpec(`
style: technical
width: 240
pad: 16
parts:
  - { id: wing, x: 0, y: 0, z: 0, w: 40, d: 20, h: 20 }
  - { id: bus, x: 60, y: 0, z: 0, w: 40, d: 20, h: 30 }
labels:
  - { anchor: [24, 10, 20], name: "Solar array", value: "3 panels per wing wide", placement: top, side: end }
  - { target: bus, name: "Antenna", value: "1.6 m reflector", placement: top, side: start }
`);
  const svg = renderIsoSvg(spec, "technical-top-leaders");
  // Explicit side: end keeps text-anchor="end" when stem clearance >= 48px instead of flipping to start.
  assert.match(svg, /<text class="name" x="[0-9.]+" y="14" text-anchor="end"[^>]*>Solar array<\/text>/);
  assert.match(svg, /<text class="value" x="[0-9.]+" y="29" text-anchor="end"[^>]*>3 panels per wing wide<\/text>/);

  // In technical style, vertical top leaders stop below the second text line (y2 = 34, below baseline y = 29).
  const topLabels = extractTopLabels(svg);
  assert.equal(topLabels.length, 2);
  for (const item of topLabels) {
    assert.ok(
      item.leaderY2 > item.textBottomY,
      `${item.name}: technical leader y2=${item.leaderY2} must stop below textBottomY=${item.textBottomY}`,
    );
  }

  // Technical light CSS uses uniform stroke-width: 1, #171717 ink, and regular-weight .name headings.
  const html = render("# Technical\n\n```iso\nstyle: technical\nparts:\n  - { x: 0, y: 0, z: 0, w: 20, d: 20, h: 10 }\n```\n", {
    theme: "light",
  }).html;
  assert.match(html, /svg\.iso\.iso--technical\s*\{[\s\S]*?--iso-ink:\s*#171717;[\s\S]*?stroke-width:\s*1;/);
  assert.match(html, /svg\.iso\.iso--technical \.name\s*\{\s*font-weight:\s*400;\s*\}/);
});




