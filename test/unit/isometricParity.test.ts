import { strict as assert } from "node:assert";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";
import { parseIsoSpec, renderIsoSvg } from "../../src/pipeline/iso.js";

interface ParityModel {
  readonly slug: string;
  readonly source: string;
}

const FIXTURE_DIR = resolve("test", "fixtures", "isometric-parity");
const MODELS_PATH = resolve(FIXTURE_DIR, "models.md");
const EXPECTED_DIR = resolve(FIXTURE_DIR, "expected");

function parseParityModels(markdown: string): ParityModel[] {
  const models: ParityModel[] = [];
  const pattern = /^##\s+([a-z0-9-]+)\s*\r?\n[\s\S]*?```iso\r?\n([\s\S]*?)```/gm;
  let match = pattern.exec(markdown);
  while (match !== null) {
    models.push({ slug: match[1].trim(), source: match[2] });
    match = pattern.exec(markdown);
  }
  return models;
}

function normalizeNewlines(value: string): string {
  return value.replace(/\r\n/g, "\n").trim();
}

const MODELS = parseParityModels(readFileSync(MODELS_PATH, "utf8"));

test("isometric parity suite contains all 20 models with exact expected SVG coverage", () => {
  assert.equal(MODELS.length, 20, "parity deck must declare all 20 reference models");
  const expectedFiles = readdirSync(EXPECTED_DIR)
    .filter((name) => name.endsWith(".svg"))
    .sort();
  const declaredFiles = MODELS.map((model) => `${model.slug}.svg`).sort();
  assert.deepEqual(
    expectedFiles,
    declaredFiles,
    "expected/*.svg files must match the 20 models declared in models.md 1-to-1",
  );
});

test("network switch draws all 24 RJ45 latch steps as part of the port outlines", () => {
  const model = MODELS.find(({ slug }) => slug === "02-network-switch");
  assert.ok(model, "expected the network switch fixture");
  const svg = renderIsoSvg(parseIsoSpec(model.source), "parity-network-switch-latches");
  const outlines = [...svg.matchAll(/<path class="etch-strong" style="stroke:(#c51e17|#ababab)" d="(M[^"M]+Z)"\/>/g)];
  const stepped = outlines.filter(([, , path]) => (path.match(/L/g) ?? []).length === 7);
  // The reference has 15 active and 9 inactive eight-corner mouths.
  const active = stepped.filter(([, stroke]) => stroke === "#c51e17").length;
  assert.deepEqual([active, stepped.length - active], [15, 9]);
});

test("router lid draws two banks of 24 open vent slots", () => {
  const model = MODELS.find(({ slug }) => slug === "15-wifi-router");
  assert.ok(model, "expected the router fixture");
  const svg = renderIsoSvg(parseIsoSpec(model.source), "parity-router-vents");
  const etched = [...svg.matchAll(/<path class="etch"[^>]* d="([^"]+)"/g)];
  const slotBanks = etched.filter(([, path]) => (path.match(/M[^M]*Z/g) ?? []).length === 24);
  assert.equal(slotBanks.length, 2);
});

test("battery pack routes both hanging wires from the board socket into the plug", () => {
  const model = MODELS.find(({ slug }) => slug === "19-battery-pack");
  assert.ok(model, "expected the battery pack fixture");
  const { parts } = parseIsoSpec(model.source);
  const board = parts.find(({ id }) => id === "bms-pcb");
  const socket = parts.find(({ id }) => id === "bms-wire-socket");
  const plug = parts.find(({ id }) => id === "bms-conn");
  assert.ok(board?.kind === "box" && plug?.kind === "box");
  const wires = parts.filter((part) => part.kind === "line" && part.id?.startsWith("bms-hang-wire-"));
  const connected = wires.filter((wire) => {
    if (wire.kind !== "line" || socket?.kind !== "box" || socket.x !== board.x + board.w) {
      return false;
    }
    const [x0, y0, z0] = wire.points[0];
    const [x1, y1, z1] = wire.points[wire.points.length - 1];
    return z0 === socket.z && x0 >= socket.x && x0 <= socket.x + socket.w && y0 > socket.y && y0 < socket.y + socket.d
      && z1 === plug.z + plug.h && x1 > plug.x && x1 < plug.x + plug.w && y1 > plug.y && y1 < plug.y + plug.d;
  });
  assert.deepEqual(connected.map(({ id }) => id).sort(), ["bms-hang-wire-1", "bms-hang-wire-2"]);
});

for (const model of MODELS) {
  test(`isometric parity SVG matches golden snapshot: ${model.slug}`, () => {
    const first = renderIsoSvg(parseIsoSpec(model.source), `parity-${model.slug}`);
    const second = renderIsoSvg(parseIsoSpec(model.source), `parity-${model.slug}`);

    assert.equal(first, second, `${model.slug}: renderIsoSvg must be deterministic`);
    assert.match(first, /^<svg\s+[^>]*class="iso(?:\s+[^"]*)?"/, `${model.slug}: must emit <svg class="iso ...">`);
    assert.match(first, /viewBox="0 0 \d+ \d+"/, `${model.slug}: must emit valid integer viewBox`);
    assert.doesNotMatch(first, /NaN|Infinity|undefined/, `${model.slug}: must not emit invalid numbers`);

    const expectedPath = resolve(EXPECTED_DIR, `${model.slug}.svg`);
    assert.ok(
      existsSync(expectedPath),
      `Missing golden SVG ${expectedPath}. Run "npm run build && node scripts/update-iso-parity.mjs".`,
    );
    const expectedSvg = normalizeNewlines(readFileSync(expectedPath, "utf8"));
    const actualSvg = normalizeNewlines(first);

    assert.equal(
      actualSvg,
      expectedSvg,
      `SVG mismatch for ${model.slug}. Inspect the diff or run "npm run build && node scripts/update-iso-parity.mjs" after visually verifying the change.`,
    );
  });
}
