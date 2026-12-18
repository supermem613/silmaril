import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseIsoSpec, renderIsoSvg } from "../dist/pipeline/iso.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const MODELS_PATH = resolve(ROOT, "test", "fixtures", "isometric-parity", "models.md");
const EXPECTED_DIR = resolve(ROOT, "test", "fixtures", "isometric-parity", "expected");

function parseParityModels(markdown) {
  const models = [];
  const pattern = /^##\s+([a-z0-9-]+)\s*\r?\n[\s\S]*?```iso\r?\n([\s\S]*?)```/gm;
  let match;
  while ((match = pattern.exec(markdown)) !== null) {
    models.push({ slug: match[1].trim(), source: match[2] });
  }
  return models;
}

const markdown = readFileSync(MODELS_PATH, "utf8");
const models = parseParityModels(markdown);
if (models.length !== 20) {
  throw new Error(`Expected 20 iso blocks in ${MODELS_PATH}, found ${models.length}.`);
}

mkdirSync(EXPECTED_DIR, { recursive: true });
for (const model of models) {
  const svg = renderIsoSvg(parseIsoSpec(model.source), `parity-${model.slug}`);
  writeFileSync(resolve(EXPECTED_DIR, `${model.slug}.svg`), `${svg}\n`, "utf8");
}

console.log(`Wrote ${models.length} golden SVGs to ${EXPECTED_DIR}`);
