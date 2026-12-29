export const textures = [
  "crosshatch", "chalk", "watercolor", "pointillism", "linocut", "mosaic", "low-poly", "flat-color",
  "cut-paper", "knit", "line-art", "wireframe", "dither", "pixel", "grain", "ascii", "contours",
  "cel-shading", "halftone", "engraving",
] as const;

type Texture = Exclude<typeof textures[number], "flat-color">;
type Layered = "watercolor" | "cut-paper" | "cel-shading";
const repeat = (count: number, draw: (i: number) => string) => Array.from({ length: count }, (_, i) => draw(i)).join("");
const n = (value: number) => Number(value.toFixed(2));
const path = (d: string, opacity = 1) => `<path d="${d}" opacity="${opacity}"/>`;
const stroke = (d: string, width: number) =>
  `<path d="${d}" fill="none" stroke="white" stroke-width="${width}" stroke-linecap="round"/>`;

// A tile owns its sequence. Previous slides and asynchronous rendering cannot change it.
function sequence() {
  let seed = 7321;
  return (range: number) => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return Math.floor(seed * range / 0x100000000);
  };
}

function flecks(count: number, size: number, random: ReturnType<typeof sequence>) {
  return repeat(count, () => `M${random(96)} ${random(96)}l${size} -1v${size}l-${size} 1Z`);
}

function facets(wire: boolean, random: ReturnType<typeof sequence>) {
  const grid = Array.from({ length: 6 }, (_, y) => Array.from({ length: 6 }, (_, x) => {
    const offset = (i: number) => n(i * 19.2 + (i % 5 ? random(13) - 6 : 0));
    return `${offset(x)} ${offset(y)}`;
  }));
  let edges = "";
  const faces = repeat(25, i => {
    const x = i % 5, y = Math.floor(i / 5);
    const a = grid[y][x], b = grid[y][x+1], c = grid[y+1][x], d = grid[y+1][x+1];
    const [start, end, left, right] = i % 2 ? [a, d, b, c] : [b, c, a, d];
    edges += `M${b}L${a}L${c}M${start}L${end}`;
    const face = (point: string) => path(`M${start}L${point}L${end}Z`, (2 + random(9)) / 10);
    return wire ? "" : face(left) + face(right);
  });
  return wire ? stroke(edges, 1.6) : faces;
}

function layers(kind: Layered, scale: number) {
  const random = sequence();
  const wash = kind === "watercolor";
  const points = Math.round((wash ? 192 : kind === "cut-paper" ? 48 : 16) / scale);
  return repeat(5, i => {
    const edge = "M" + repeat(points + 1, j => {
      const t = j / points, a = t * Math.PI * 2 / scale;
      const roughness = j && j < points ? random(wash ? 7 : 4) - 2 : 0;
      const y = 14 + i * 18 + 8 * Math.sin(a + i) + 4 * Math.sin(3*a - i) + 2 * Math.sin(7*a) + roughness;
      return `${n(400*t)} ${n(y)} `;
    });
    const fill = path(edge + "V110H0Z", wash ? .3 : .37);
    if (kind === "cut-paper") {
      return fill + `<g opacity=".7" transform="translate(0 -1.5)">${stroke(edge, 3)}</g>`;
    }
    return wash ? fill + `<g opacity=".27">${stroke(edge, 1.5)}</g>` : fill;
  });
}

function marks(kind: Exclude<Texture, Layered>): string {
  const random = sequence();
  switch (kind) {
    case "crosshatch":
      return stroke(repeat(24, i => `M${i*8-96} 0l96 96M${i*8} 0l-96 96`), 1.6);
    case "chalk":
      return stroke(repeat(170, () => {
        const length = 3 + random(19);
        return `M${random(116)-20} ${random(110)-14}l${length} ${n(length*.63)}`;
      }), 1.9) + path(flecks(120, 1, random), .65);
    case "pointillism":
      return repeat(3, i => `<g opacity="${.5 + .25*i}">` +
        stroke(repeat(104, () => `M${random(96)} ${random(96)}h.1`), 3+i) + "</g>");
    case "linocut":
      return repeat(18, i => {
        const y = n(i*96/18);
        return path(`M0 ${y}q14 -13 48 0t48 0q-19 19 -48 4T0 ${y}Z`);
      });
    case "mosaic":
      return repeat(11, j => repeat(9, i =>
        path(`M${12*i+(j%2)*6} ${n(j*9.6)-6}l5 3v5l-5 3 -5 -3v-5Z`, (5+random(6))/10)));
    case "low-poly":
    case "wireframe":
      return facets(kind === "wireframe", random);
    case "knit":
      return repeat(8, j => repeat(8, i =>
        path(`M${i*12+6} ${j*12+12}q6 -3 5 -12q-5 3 -5 12q-6 -3 -5 -12q5 3 5 12`, (7+random(4))/10)));
    case "line-art":
      return stroke("M0 18L27 26 56 7 96 18M27 26L19 58 0 73M19 58L58 75 96 73M56 7L63 44 96 55M63 44L58 75 44 96M44 0L56 7M0 55L19 58", 2.2);
    case "dither": {
      const order = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
      return path(repeat(32, y => repeat(32, x =>
        order[(y%4)*4+x%4] < 4+Math.floor(y/4) ? `M${3*x} ${3*y}h3v3h-3Z` : "")));
    }
    case "pixel": {
      const shades = ["", "", "", ""];
      for (let i = 0; i < 144; i++) {
        shades[random(4)] += `M${i%12*8} ${Math.floor(i/12)*8}h8v8h-8Z`;
      }
      return shades.map((d, i) => path(d, (i+1)/4)).join("");
    }
    case "grain":
      return path(flecks(580, 2, random)) + path(flecks(350, 1, random), .7);
    case "ascii": {
      // Draw punctuation directly so exports do not require a monospace font.
      const chars = ["m0 3h.1", "m-2 0h4", "m-2 0h4m-2 -2v4", "m-2 -3l4 6m0 -6l-4 6", "m-1 -4v8m2 -8v8m-4 -5h6m-6 2h6"];
      return stroke(repeat(96, i => `M${i%12*8+4} ${Math.floor(i/12)*12+6}${chars[random(chars.length)]}`), 1.55);
    }
    case "contours": {
      const rings = repeat(8, i => {
        const r = (i+1)*6;
        return stroke(`M0 ${-r}Q${r} ${-r} ${r} 0T0 ${r}T${-r} 0T0 ${-r}Z`, i%3 ? 1.3 : 2.5);
      });
      return `<g transform="translate(48 48)">${rings}</g>`;
    }
    case "halftone":
      return repeat(12, y => stroke(repeat(12, x => `M${x*8+4} ${y*8+4}h.1`), n(1.8 + 5.8*Math.sin(Math.PI*y/12)**2)));
    case "engraving":
      return repeat(18, i => stroke(`M0 ${i*6-6}c16 -8 32 -8 48 0s32 8 48 0`, n(1.3 + 2.8*Math.sin(i*Math.PI/8)**2)));
  }
}

export function textureMask(id: string, kind: Texture, scale: number, width: number, height: number) {
  // A wash spans the whole painted group. Repeating it would leave a seam through tall letters.
  if (kind === "watercolor" || kind === "cut-paper" || kind === "cel-shading") {
    return `<defs><mask id="${id}" maskContentUnits="objectBoundingBox">`
      + `<rect x="-.1" y="-.1" width="1.2" height="1.2" fill="white" opacity=".34"/>`
      + `<g fill="white" transform="scale(.0025 .01)">${layers(kind, scale)}</g></mask></defs>`;
  }
  const bounds = `x="0" y="0" width="${width}" height="${height}"`;
  // White over transparency works with alpha and luminance masks. The base keeps thin strokes legible.
  return `<defs><pattern id="${id}-tile" patternUnits="userSpaceOnUse" width="96" height="96" patternTransform="scale(${scale})">`
    + `<g fill="white">${marks(kind)}</g></pattern>`
    + `<mask id="${id}" maskUnits="userSpaceOnUse" ${bounds}>`
    + `<rect ${bounds} fill="white" opacity=".26"/><rect ${bounds} fill="url(#${id}-tile)"/>`
    + "</mask></defs>";
}
