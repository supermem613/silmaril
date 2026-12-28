export const ornaments = [
  "guilloche", "contours", "lattice", "arcs", "ribbon", "wave", "rule", "none",
  "orbit", "eclipse", "constellation", "spectrum", "sunburst", "halftone",
] as const;
export const defaults = { title: "ribbon", section: "wave", subsection: "rule", fullscreen: "none" } as const;
type Ornament = typeof ornaments[number];

const n = (value: number) => Number(value.toFixed(2));
const repeat = (count: number, draw: (i: number) => string) => Array.from({ length: count }, (_, i) => draw(i)).join("");

// Draw around the origin so the same design fits a vertical strip or a horizontal band.
function motif(name: Exclude<Ornament, "none">, width: number, height: number, color: string) {
  const x = width / 2, y = height / 2;
  const r = Math.min(x, y);
  const stroke = Math.max(1.6, r / 90);
  const path = (d: string, weight = stroke) => `<path stroke-width="${n(weight)}" d="${d}"/>`;
  const dot = (cx: number, size: number, cy = 0) => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(size)}" stroke="none" fill="${color}"/>`;
  let art: string;
  if (name === "guilloche") {
    const loops = r > 100 ? 60 : 30;
    art = repeat(loops, i =>
      `<ellipse cx="${n(.62*r)}" cy="0" rx="${n(.37*r)}" ry="${n(.19*r)}" transform="rotate(${360*i/loops})"/>`);
    art += `<circle cx="0" cy="0" r="${n(.19*r)}"/>` + dot(0, r*.055);
    if (x > 2*r) {
      art += path(`M${-x} 0H${n(-1.2*r)}M${n(1.2*r)} 0H${x}`);
    }
  } else if (name === "contours") {
    const rings = r > 100 ? 24 : 12;
    art = repeat(rings, i => {
      const t = i/rings, k = 1-t;
      const p = (a: number, b: number) => `${n(x*(a*k+.24*t))} ${n(y*(b*k-.22*t))}`;
      return path(`M${p(-.92,.05)}C${p(-.87,-.44)} ${p(-.6,-.29)} ${p(-.36,-.67)}`
        + `S${p(.51,-1.05)} ${p(.56,-.58)}C${p(.61,-.11)} ${p(1.15,.07)} ${p(.83,.43)}`
        + `S${p(.3,.36)} ${p(.02,.73)}S${p(-1.01,.93)} ${p(-.92,.05)}Z`, i%4 ? stroke : stroke*1.8);
    });
  } else if (name === "lattice") {
    const step = r > 100 ? 36 : r/2;
    const cols = Math.floor(x/step), rows = Math.floor(y/step);
    let grid = "";
    for (let i = 1-cols; i < cols; i++) {
      for (let j = 1-rows; j < rows; j++) {
        if ((i+j)%2) {
          continue;
        }
        const a = i*step, b = j*step;
        grid += `M${n(a)} ${n(b-step)}l${n(step)} ${n(step)} ${n(-step)} ${n(step)} ${n(-step)} ${n(-step)}Z`;
        if ((i+2*j)%5 === 0) {
          grid += `M${n(a-step)} ${n(b)}h${n(2*step)}M${n(a)} ${n(b-step)}v${n(2*step)}`;
        }
      }
    }
    art = path(grid);
  } else if (name === "arcs") {
    const radius = Math.min(x, height)*.94;
    const bands = r > 100 ? 19 : 9;
    const pitch = radius/(bands+1);
    art = repeat(bands, i => {
      const a = n((i+2)*pitch);
      return path(`M${-a} ${n(radius/2)}a${a} ${a} 0 0 1 ${2*a} 0`, pitch*.52);
    });
  } else if (name === "ribbon") {
    const count = r > 100 ? 35 : 13;
    art = path(repeat(count, i => {
      const b = (i/(count-1)-.5)*y;
      return `M${-x} ${n(b)}C${n(-x*.3)} ${n(b-y*1.6)} ${n(x*.3)} ${n(b+y*1.6)} ${x} ${n(b)}`;
    }));
  } else if (name === "wave") {
    art = path(repeat(17, i =>
      `M${-x} 0C${n(-x/2)} 0 ${n(-x/4)} ${n(y*(i-8)*.27)} 0 0S${n(x/2)} 0 ${x} 0`));
  } else if (name === "orbit") {
    const radius = n(x * .91);
    const tilt = Math.atan2(y * .78, radius) * 180 / Math.PI;
    art = repeat(3, i => `<g transform="rotate(${n((i - 1) * tilt)})">`
      + `<ellipse rx="${radius}" ry="${n(y * .34)}"/>`
      + dot(i === 1 ? -radius : radius, r * .07) + "</g>") + dot(0, r * .16);
  } else if (name === "eclipse") {
    // Join the two disk arcs at their intersections. The cutout stays transparent on any theme.
    const radius = n(.87 * r), offset = n(.42 * r);
    const h = n(Math.sqrt(radius ** 2 - offset ** 2));
    art = `<path fill="${color}" stroke="none" d="M0 ${-h}A${radius} ${radius} 0 1 0 0 ${h}A${radius} ${radius} 0 0 1 0 ${-h}Z"/>`
      + `<circle cx="${offset}" cy="0" r="${radius}"/>`
      + path(`M${-x} 0H${n(-1.46*r)}M${n(1.46*r)} 0H${x}`) + dot(offset, .06 * r);
  } else if (name === "constellation") {
    const stars = [
      [-.96, .28], [-.72, -.56], [-.52, -.12], [-.31, .63], [-.09, -.34],
      [.17, .16], [.36, -.71], [.55, -.22], [.74, .48], [.96, -.12],
    ];
    const points = stars.map(([a, b]) => `${n(a*x)} ${n(b*y)}`);
    art = path(`M${points.join("L")}M${points[2]}L${points[4]}M${points[5]}L${points[7]}`)
      + stars.map(([a, b], i) => dot(a*x, r * (i % 3 ? .052 : .095), b*y)).join("");
  } else if (name === "spectrum") {
    const bars = 61, pitch = width / bars;
    art = path(repeat(bars, i => {
      const t = i / (bars - 1);
      const peak = Math.sin(Math.PI * t) * (.48 + .26 * Math.cos(19*t) + .18 * Math.sin(57*t));
      const half = n(y * (.07 + peak));
      return `M${n((i + .5) * pitch - x)} ${-half}V${half}`;
    }), pitch * .55);
  } else if (name === "sunburst") {
    const rays = r > 100 ? 72 : 36;
    art = path(repeat(rays, i => {
      const angle = 2 * Math.PI * i / rays;
      const point = (length: number) => `${n(length * Math.cos(angle))} ${n(length * Math.sin(angle))}`;
      const outer = i % (rays / 2) === 0 ? x : r * (i % 2 ? .72 : .96);
      return `M${point(.32 * r)}L${point(outer)}`;
    }), Math.min(stroke, .035 * r)) + `<circle r="${n(.22*r)}"/>`;
  } else if (name === "halftone") {
    // Round dashes give each column a row of dots without emitting a node per dot.
    const rows = r > 100 ? 15 : r > 32 ? 7 : 3;
    const pitch = n(height / rows);
    const columns = Math.floor(width / pitch);
    art = `<g stroke-linecap="round" stroke-dasharray="0 ${pitch}">` + repeat(columns, i => {
      const t = i / (columns - 1);
      const diameter = pitch * (.12 + .7 * Math.sin(Math.PI * t) ** 2);
      const start = -pitch * (rows - 1) / 2;
      return path(`M${n((i - (columns - 1) / 2) * pitch)} ${n(start)}V${n(y)}`, diameter);
    }) + "</g>";
  } else {
    art = path(`M${-x} 0H${x}`, stroke*1.5) + dot(x, Math.min(7, r*.13));
  }
  return `<g fill="none" stroke="${color}" stroke-width="${n(stroke)}">${art}</g>`;
}

export function slideArt(style: keyof typeof defaults, name: Ornament, color: string, margin: number, numberWidth: number) {
  if (name === "none") {
    return "";
  }
  const at = (x: number, y: number, rotation: number, shape: string) =>
    `<g transform="translate(${n(x)} ${n(y)}) rotate(${rotation})">${shape}</g>`;
  if (style === "title") {
    if (name === "ribbon") {
      const ribbon = repeat(43, i => {
        const x = 810 + i * 6;
        return `M${x} 0C${x+344} 235 ${x-205} 342 ${x+25} 675`;
      });
      return `<path d="${ribbon}" stroke="${color}" stroke-width="2" fill="none"/>`;
    }
    return at(986, 337.5, -90, motif(name, 600, 348, color));
  }
  if (style === "section") {
    if (name === "wave") {
      const wave = repeat(21, i => `M82 558H600C745 558 775 ${416+i*12} 857 558S960 558 1118 558`);
      return `<path d="${wave}" stroke="${color}" stroke-width="1.8" fill="none"/>`;
    }
    return at(600, 558, 0, motif(name, 1036, 112, color));
  }
  if (style === "subsection") {
    const start = numberWidth ? 84 + numberWidth + 26 : 84;
    if (name === "rule") {
      return `<path d="M${n(start)} 188H1116" stroke="${color}" stroke-width="2"/><circle cx="1116" cy="188" r="7" fill="${color}"/>`;
    }
    return at((1116+start)/2, 188, 0, motif(name, n(1116-start), 94, color));
  }
  const band = motif(name, 1068, Math.min(88, margin*.6), color);
  return at(600, margin/2, 0, band) + at(600, 675-margin/2, 180, band);
}

export function documentArt(style: "folio" | "plain" | "poster" | "editorial", ink: string, accent: string) {
  if (style === "plain") {
    return "";
  }
  if (style === "folio") {
    const petals = repeat(10, i => `<ellipse cx="78" cy="76" rx="6" ry="21" transform="rotate(${36*i} 78 102)"/>`);
    return `<g fill="${accent}">${petals}</g><path d="M42 191H1158" stroke="${ink}" stroke-width="2"/>`;
  }
  if (style === "poster") {
    const slashes = repeat(23, i => `M${78+i*15} 80l13 -31`);
    return `<g stroke="${ink}" stroke-width="6"><path d="${slashes}"/><path transform="rotate(180 600 337.5)" d="${slashes}"/></g><path d="M70 610H738M462 64H1130" stroke="${accent}" stroke-width="3"/>`;
  }
  const waves = repeat(31, i =>
    `<ellipse cx="968" cy="338" rx="${n(66+i*1.4)}" ry="${n(212-i*2.2)}" transform="rotate(${i*3.5-52.5} 968 338)"/>`);
  return `<g fill="none" stroke="${accent}" stroke-width="1.8">${waves}</g>`
    + `<circle cx="968" cy="338" r="15" fill="${accent}"/>`
    + `<path d="M76 66H1124M76 609H1124" stroke="${ink}" stroke-opacity="0.55" stroke-width="1.6"/>`
    + `<path d="M76 66H168M1032 609H1124" stroke="${accent}" stroke-width="7"/>`;
}
