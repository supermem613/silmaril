import { readFileSync } from "node:fs";

export function fontData(filename: "Fraunces.ttf" | "SpaceGrotesk.ttf"): ArrayBuffer {
  const bytes = readFileSync(new URL(`../../assets/typeset/${filename}`, import.meta.url));
  return Uint8Array.from(bytes).buffer;
}
