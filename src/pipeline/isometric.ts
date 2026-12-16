/**
 * Fast, hardened isometric projection kernel producing compact SVG path data.
 *
 * World axes:
 * - x runs toward lower-right on screen
 * - y runs toward lower-left on screen
 * - z runs straight up on screen
 *
 * The viewer looks down from (+x, +y, +z), so a box exposes its top face (+z),
 * its left face (+y), and its right face (+x).
 */

const COS30 = Math.cos(Math.PI / 6);
const TWO_PI = Math.PI * 2;
const DEG_TO_RAD = Math.PI / 180;
const EPSILON = 1e-6;

const DEFAULT_RING_SEGMENTS = 32;
const MIN_RING_SEGMENTS = 4;
const MAX_RING_SEGMENTS = 64;
const MIN_ARC_STEPS = 2;
const MAX_ARC_STEPS = 16;

const RING_COS_32 = new Float64Array(DEFAULT_RING_SEGMENTS);
const RING_SIN_32 = new Float64Array(DEFAULT_RING_SEGMENTS);
for (let k = 0; k < DEFAULT_RING_SEGMENTS; k += 1) {
  const angle = (k / DEFAULT_RING_SEGMENTS) * TWO_PI;
  RING_COS_32[k] = Math.cos(angle);
  RING_SIN_32[k] = Math.sin(angle);
}

export type ScreenPoint = readonly [x: number, y: number];
export type GroundPoint = readonly [x: number, y: number];
export type WorldPoint = readonly [x: number, y: number, z: number];

export interface IsoBox {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly w: number;
  readonly d: number;
  readonly h: number;
  readonly r?: number;
}

export interface IsoCylinder {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly radius: number;
  readonly h: number;
}

export interface IsoOpenBoxSpec extends IsoBox {
  readonly wall: number;
  readonly floor: number;
  /** Optional minimum screen Y for the open-top clip ceiling so tall rising children never clip. */
  readonly clipCeilingY?: number;
}

export interface IsoFaces {
  readonly left: string;
  readonly right: string;
  readonly edges: string;
  readonly top: string;
}

export interface IsoOpenBoxResult {
  readonly outer: IsoFaces;
  readonly rim: string;
  readonly rimBack: string;
  readonly rimFront: string;
  readonly openClip: string;
  readonly innerRight: string;
  readonly innerLeft: string;
  readonly floor: string;
  readonly innerEdges: string;
  readonly inside: IsoBox;
}

export interface IsoRisingResult extends IsoFaces {
  readonly base: string;
  readonly silhouette: string;
  readonly drop: number;
}

export interface IsoFitResult {
  readonly scale: number;
  readonly origin: ScreenPoint;
  readonly width: number;
  readonly height: number;
}

export interface IsoProjectionOptions {
  readonly scale?: number;
  readonly origin?: ScreenPoint;
  readonly precision?: number;
}

export interface IsoProjection {
  readonly scale: number;
  readonly origin: ScreenPoint;
  iso(x: number, y: number, z?: number): ScreenPoint;
  pathOf(points: readonly ScreenPoint[], close?: boolean): string;
  seg(a: ScreenPoint, b: ScreenPoint): string;
  face(corners: readonly WorldPoint[]): string;
  quad(x: number, y: number, w: number, d: number, z: number): string;
  outline(x: number, y: number, w: number, d: number, r: number, z: number): string;
  slab(box: IsoBox, options?: { readonly frontEdge?: boolean }): IsoFaces;
  cylinder(spec: IsoCylinder): IsoFaces;
  openBox(spec: IsoOpenBoxSpec): IsoOpenBoxResult;
  rising(box: IsoBox): IsoRisingResult;
  extrude(points: readonly GroundPoint[], z: number, h: number): IsoFaces;
  ring(plane: "x" | "y" | "z", center: WorldPoint, r: number, segments?: number): string;
  onPlane(plane: "top" | "left" | "right", point: WorldPoint): string;
  shift(dx?: number, dy?: number, dz?: number): { readonly x: number; readonly y: number };
}

function assertFinite(value: number, name: string): number {
  if (!Number.isFinite(value)) {
    throw new Error(`Isometric ${name} must be a finite number.`);
  }
  return value;
}

function assertPositive(value: number, name: string): number {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`Isometric ${name} must be a positive finite number.`);
  }
  return value;
}

function assertNonNegative(value: number, name: string): number {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`Isometric ${name} must be a non-negative finite number.`);
  }
  return value;
}

function formatNumber(value: number, factor: number): string {
  const rounded = Math.round(value * factor) / factor;
  // Normalize -0 to 0 for compact, deterministic output.
  return String(rounded === 0 ? 0 : rounded);
}

/**
 * Generates a rounded-rectangle outline on the ground plane, starting from the
 * screen-leftmost corner and passing through the front corner (`mid`) to the
 * screen-rightmost corner (`split`).
 */
export function rrect(
  x: number,
  y: number,
  w: number,
  d: number,
  r = 0,
  n = 6,
): { readonly points: GroundPoint[]; readonly mid: number; readonly split: number } {
  assertFinite(x, "x");
  assertFinite(y, "y");
  assertPositive(w, "w");
  assertPositive(d, "d");
  const clampedR = Math.min(Math.max(0, assertNonNegative(r, "r")), Math.min(w, d) / 2);
  const clampedN = Math.min(MAX_ARC_STEPS, Math.max(MIN_ARC_STEPS, Math.round(assertFinite(n, "n"))));

  const arcs: readonly (readonly [number, number, number, number])[] = [
    [x + clampedR, y + d - clampedR, 135, 90],
    [x + w - clampedR, y + d - clampedR, 90, 0],
    [x + w - clampedR, y + clampedR, 0, -45],
    [x + w - clampedR, y + clampedR, -45, -90],
    [x + clampedR, y + clampedR, -90, -180],
    [x + clampedR, y + d - clampedR, -180, -225],
  ];

  const points: GroundPoint[] = [];
  let mid = 0;
  let split = 0;

  for (let arc = 0; arc < arcs.length; arc += 1) {
    const [cx, cy, from, to] = arcs[arc];
    let steps = clampedR > 0 ? Math.max(2, Math.round((clampedN * Math.abs(to - from)) / 90)) : 1;
    // The front corner needs a dedicated vertex where the left (+y) and right (+x) faces meet.
    if (arc === 1 && (steps & 1) === 1) {
      steps += 1;
    }
    const startStep = arc === 3 ? 1 : 0;
    const halfSteps = steps / 2;
    const delta = (to - from) / steps;
    for (let step = startStep; step <= steps; step += 1) {
      const rad = (from + delta * step) * DEG_TO_RAD;
      points.push([cx + clampedR * Math.cos(rad), cy + clampedR * Math.sin(rad)]);
      if (arc === 1 && step === halfSteps) {
        mid = points.length - 1;
      }
    }
    if (arc === 2) {
      split = points.length - 1;
    }
  }

  return { points, mid, split };
}

/**
 * Computes the uniform projection scale and screen origin that fit all boxes
 * inside `width` pixels with `pad` pixels of padding on each side.
 * Streams corner bounds in one pass without intermediate arrays or spread calls.
 */
export function fit(
  boxes: readonly IsoBox[],
  options: { readonly width: number; readonly pad?: number },
): IsoFitResult {
  if (boxes.length === 0) {
    throw new Error("Isometric fit requires at least one box.");
  }
  const width = assertPositive(options.width, "width");
  const pad = assertNonNegative(options.pad ?? 0, "pad");
  const innerWidth = width - 2 * pad;
  if (innerWidth <= 0) {
    throw new Error("Isometric width must exceed twice the padding.");
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (let i = 0; i < boxes.length; i += 1) {
    const box = boxes[i];
    const x0 = assertFinite(box.x, "box.x");
    const y0 = assertFinite(box.y, "box.y");
    const z0 = assertFinite(box.z, "box.z");
    const x1 = x0 + assertNonNegative(box.w, "box.w");
    const y1 = y0 + assertNonNegative(box.d, "box.d");
    const z1 = z0 + assertNonNegative(box.h, "box.h");

    // Screen x = (x - y) * COS30 is extremal at (x0, y1) and (x1, y0).
    const sxMin = (x0 - y1) * COS30;
    const sxMax = (x1 - y0) * COS30;
    if (sxMin < minX) {
      minX = sxMin;
    }
    if (sxMax > maxX) {
      maxX = sxMax;
    }

    // Screen y = (x + y) / 2 - z is extremal at (x0, y0, z1) and (x1, y1, z0).
    const syMin = (x0 + y0) * 0.5 - z1;
    const syMax = (x1 + y1) * 0.5 - z0;
    if (syMin < minY) {
      minY = syMin;
    }
    if (syMax > maxY) {
      maxY = syMax;
    }
  }

  const spanX = maxX - minX;
  const spanY = maxY - minY;
  const scale = spanX > EPSILON ? innerWidth / spanX : 1;
  const height = Math.max(1, Math.ceil(spanY * scale + 2 * pad));

  return {
    scale,
    origin: [pad - minX * scale, pad - minY * scale],
    width,
    height,
  };
}

/**
 * Back-to-front painter's depth sort using O(n^2) Kahn topological ordering with
 * deterministic centre-sum tie-breaking and cycle fallback for intersecting boxes.
 */
export function depthSort<T>(
  items: readonly T[],
  boxOf: (item: T) => IsoBox = (item) => item as unknown as IsoBox,
): T[] {
  const n = items.length;
  if (n <= 1) {
    return items.slice();
  }

  const xs = new Float64Array(n);
  const ys = new Float64Array(n);
  const zs = new Float64Array(n);
  const xEnds = new Float64Array(n);
  const yEnds = new Float64Array(n);
  const zEnds = new Float64Array(n);
  const centers = new Float64Array(n);

  for (let i = 0; i < n; i += 1) {
    const b = boxOf(items[i]);
    xs[i] = b.x;
    ys[i] = b.y;
    zs[i] = b.z;
    xEnds[i] = b.x + b.w;
    yEnds[i] = b.y + b.d;
    zEnds[i] = b.z + b.h;
    centers[i] = b.x + b.w * 0.5 + b.y + b.d * 0.5 + b.z + b.h * 0.5;
  }

  // Edge j -> i means j must be painted before i (j is strictly behind i and i is not behind j).
  const inDegree = new Int32Array(n);
  const adjacency: number[][] = Array.from({ length: n }, () => []);

  for (let i = 0; i < n; i += 1) {
    for (let j = i + 1; j < n; j += 1) {
      const iBehindJ = xEnds[i] <= xs[j] + EPSILON || yEnds[i] <= ys[j] + EPSILON || zEnds[i] <= zs[j] + EPSILON;
      const jBehindI = xEnds[j] <= xs[i] + EPSILON || yEnds[j] <= ys[i] + EPSILON || zEnds[j] <= zs[i] + EPSILON;
      if (iBehindJ && !jBehindI) {
        adjacency[i].push(j);
        inDegree[j] += 1;
      } else if (jBehindI && !iBehindJ) {
        adjacency[j].push(i);
        inDegree[i] += 1;
      }
    }
  }

  const emitted = new Uint8Array(n);
  const order: T[] = new Array<T>(n);
  let emittedCount = 0;

  while (emittedCount < n) {
    let bestFree = -1;
    let bestFreeCenter = Infinity;
    let bestFallback = -1;
    let bestFallbackCenter = Infinity;

    for (let i = 0; i < n; i += 1) {
      if (emitted[i] !== 0) {
        continue;
      }
      const c = centers[i];
      if (inDegree[i] === 0) {
        if (bestFree === -1 || c < bestFreeCenter) {
          bestFree = i;
          bestFreeCenter = c;
        }
      } else if (bestFree === -1 && (bestFallback === -1 || c < bestFallbackCenter)) {
        bestFallback = i;
        bestFallbackCenter = c;
      }
    }

    const next = bestFree !== -1 ? bestFree : bestFallback;
    emitted[next] = 1;
    order[emittedCount] = items[next];
    emittedCount += 1;

    const neighbors = adjacency[next];
    for (let k = 0; k < neighbors.length; k += 1) {
      inDegree[neighbors[k]] -= 1;
    }
  }

  return order;
}

/**
 * Creates a bound isometric projection with scale, origin, and rounding precision
 * baked in so every stroke maintains a uniform screen width without group scaling.
 */
export function createIso(options: IsoProjectionOptions = {}): IsoProjection {
  const scale = assertPositive(options.scale ?? 1, "scale");
  const origin: ScreenPoint = options.origin ?? [0, 0];
  const ox = assertFinite(origin[0], "origin.x");
  const oy = assertFinite(origin[1], "origin.y");
  const precision = Math.min(4, Math.max(0, Math.round(assertFinite(options.precision ?? 2, "precision"))));
  const factor = 10 ** precision;
  const cosScale = COS30 * scale;
  const halfScale = 0.5 * scale;

  const fmt = (value: number): string => formatNumber(value, factor);

  const iso = (x: number, y: number, z = 0): ScreenPoint => [
    ox + (x - y) * cosScale,
    oy + (x + y) * halfScale - z * scale,
  ];

  const pathOf = (points: readonly ScreenPoint[], close = true): string => {
    if (points.length === 0) {
      return "";
    }
    const parts = new Array<string>(points.length);
    for (let i = 0; i < points.length; i += 1) {
      const [px, py] = points[i];
      parts[i] = `${fmt(px)} ${fmt(py)}`;
    }
    return `M${parts.join("L")}${close ? "Z" : ""}`;
  };

  const seg = (a: ScreenPoint, b: ScreenPoint): string =>
    `M${fmt(a[0])} ${fmt(a[1])}L${fmt(b[0])} ${fmt(b[1])}`;

  const face = (corners: readonly WorldPoint[]): string => {
    const projected = new Array<ScreenPoint>(corners.length);
    for (let i = 0; i < corners.length; i += 1) {
      const [x, y, z] = corners[i];
      projected[i] = iso(x, y, z);
    }
    return pathOf(projected, true);
  };

  const quad = (x: number, y: number, w: number, d: number, z: number): string =>
    face([
      [x, y, z],
      [x + w, y, z],
      [x + w, y + d, z],
      [x, y + d, z],
    ]);

  const outline = (x: number, y: number, w: number, d: number, r: number, z: number): string => {
    const { points } = rrect(x, y, w, d, r);
    const projected = new Array<ScreenPoint>(points.length);
    for (let i = 0; i < points.length; i += 1) {
      projected[i] = iso(points[i][0], points[i][1], z);
    }
    return pathOf(projected, true);
  };

  const slab = (box: IsoBox, slabOptions: { readonly frontEdge?: boolean } = {}): IsoFaces => {
    const { x, y, z, w, d, h, r = 0 } = box;
    assertFinite(z, "z");
    assertPositive(h, "h");
    const frontEdge = slabOptions.frontEdge ?? true;
    const { points, mid, split } = rrect(x, y, w, d, r);
    const frontLen = split + 1;
    const low = new Array<ScreenPoint>(frontLen);
    const high = new Array<ScreenPoint>(frontLen);
    for (let i = 0; i < frontLen; i += 1) {
      const [px, py] = points[i];
      low[i] = iso(px, py, z);
      high[i] = iso(px, py, z + h);
    }

    const leftPts = new Array<ScreenPoint>((mid + 1) * 2);
    for (let i = 0; i <= mid; i += 1) {
      leftPts[i] = low[i];
      leftPts[(mid + 1) * 2 - 1 - i] = high[i];
    }

    const rightCount = frontLen - mid;
    const rightPts = new Array<ScreenPoint>(rightCount * 2);
    for (let i = 0; i < rightCount; i += 1) {
      rightPts[i] = low[mid + i];
      rightPts[rightCount * 2 - 1 - i] = high[mid + i];
    }

    const topPts = new Array<ScreenPoint>(points.length);
    for (let i = 0; i < points.length; i += 1) {
      topPts[i] = iso(points[i][0], points[i][1], z + h);
    }

    const uprightIndices = frontEdge ? [0, mid, split] : [0, split];
    let edges = pathOf(low, false);
    for (let i = 0; i < uprightIndices.length; i += 1) {
      const idx = uprightIndices[i];
      edges += seg(low[idx], high[idx]);
    }

    return {
      left: pathOf(leftPts, true),
      right: pathOf(rightPts, true),
      edges,
      top: pathOf(topPts, true),
    };
  };

  const cylinder = (spec: IsoCylinder): IsoFaces => {
    const radius = assertPositive(spec.radius, "radius");
    return slab(
      {
        x: spec.x - radius,
        y: spec.y - radius,
        z: spec.z,
        w: 2 * radius,
        d: 2 * radius,
        h: spec.h,
        r: radius,
      },
      { frontEdge: false },
    );
  };

  const openBox = (spec: IsoOpenBoxSpec): IsoOpenBoxResult => {
    const { x, y, z, w, d, h, wall, floor } = spec;
    assertPositive(wall, "wall");
    assertNonNegative(floor, "floor");
    if (wall * 2 >= w || wall * 2 >= d) {
      throw new Error("Isometric enclosure wall thickness must leave positive interior width and depth.");
    }
    if (floor >= h) {
      throw new Error("Isometric enclosure floor thickness must be smaller than total height.");
    }
    const ix = x + wall;
    const iy = y + wall;
    const iw = w - 2 * wall;
    const id = d - 2 * wall;
    const low = z + floor;
    const high = z + h;
    const corner = iso(ix, iy, low);
    const rimLeftCorner = iso(ix, iy + id, high);
    const rimBackCorner = iso(ix, iy, high);
    const rimRightCorner = iso(ix + iw, iy, high);
    const rimFrontCorner = iso(ix + iw, iy + id, high);
    // Open-top clip follows the front rim lips and extends upward past projected child bounds
    // so protruding children emerge freely above the back rim while front walls occlude bases.
    const defaultCeilingY = Math.min(rimLeftCorner[1], rimRightCorner[1], rimBackCorner[1], 0) - 64;
    const openClipTopY = spec.clipCeilingY !== undefined
      ? Math.min(defaultCeilingY, spec.clipCeilingY)
      : defaultCeilingY;
    return {
      outer: slab({ x, y, z, w, d, h }),
      rim: outline(ix, iy, iw, id, 0, high),
      rimBack: pathOf([rimLeftCorner, rimBackCorner, rimRightCorner], false),
      rimFront: pathOf([rimLeftCorner, rimFrontCorner, rimRightCorner], false),
      openClip: pathOf(
        [
          rimLeftCorner,
          rimFrontCorner,
          rimRightCorner,
          [rimRightCorner[0], openClipTopY],
          [rimLeftCorner[0], openClipTopY],
        ],
        true,
      ),
      innerRight: face([
        [ix, iy, high],
        [ix, iy + id, high],
        [ix, iy + id, low],
        [ix, iy, low],
      ]),
      innerLeft: face([
        [ix, iy, high],
        [ix + iw, iy, high],
        [ix + iw, iy, low],
        [ix, iy, low],
      ]),
      floor: quad(ix, iy, iw, id, low),
      innerEdges:
        seg(corner, iso(ix, iy + id, low))
        + seg(corner, iso(ix + iw, iy, low))
        + seg(corner, iso(ix, iy, high)),
      inside: { x: ix, y: iy, z: low, w: iw, d: id, h: high - low },
    };
  };

  const bleed = 0.8;

  const rising = (box: IsoBox): IsoRisingResult => {
    const { x, y, z, w, d, h, r = 0 } = box;
    const { points, split } = rrect(x, y, w, d, r);
    const frontBase = new Array<ScreenPoint>(split + 1);
    for (let i = 0; i <= split; i += 1) {
      frontBase[i] = iso(points[i][0], points[i][1], z);
    }
    const left = x - bleed;
    const right = x + w + bleed;
    const near = y + d + bleed;
    const far = y - bleed;
    const bottom = z - bleed;
    const top = z + h + bleed;
    return {
      ...slab(box),
      base: pathOf(frontBase, false),
      silhouette: pathOf(
        [
          iso(left, near, top),
          iso(left, far, top),
          iso(right, far, top),
          iso(right, far, bottom),
          iso(right, near, bottom),
          iso(left, near, bottom),
        ],
        true,
      ),
      drop: Math.round(h * scale * factor) / factor,
    };
  };

  const extrude = (points: readonly GroundPoint[], z: number, h: number): IsoFaces => {
    if (points.length < 3) {
      throw new Error("Isometric extrude requires at least 3 ground points.");
    }
    assertFinite(z, "z");
    assertPositive(h, "h");

    let area = 0;
    for (let i = 0; i < points.length; i += 1) {
      const [ax, ay] = points[i];
      const [bx, by] = points[(i + 1) % points.length];
      assertFinite(ax, "point.x");
      assertFinite(ay, "point.y");
      area += ax * by - bx * ay;
    }
    const sign = Math.sign(area) || 1;

    const walls = new Array<{ a: GroundPoint; b: GroundPoint; nx: number; ny: number; seen: boolean }>(points.length);
    for (let i = 0; i < points.length; i += 1) {
      const a = points[i];
      const b = points[(i + 1) % points.length];
      const nx = (b[1] - a[1]) * sign;
      const ny = (a[0] - b[0]) * sign;
      walls[i] = { a, b, nx, ny, seen: nx + ny > EPSILON };
    }

    let left = "";
    let right = "";
    let edges = "";

    for (let i = 0; i < walls.length; i += 1) {
      const wall = walls[i];
      const [ax, ay] = wall.a;
      if (wall.seen) {
        const [bx, by] = wall.b;
        const side = pathOf(
          [iso(ax, ay, z), iso(bx, by, z), iso(bx, by, z + h), iso(ax, ay, z + h)],
          true,
        );
        if (Math.abs(wall.nx) > Math.abs(wall.ny)) {
          right += side;
        } else {
          left += side;
        }
        edges += seg(iso(ax, ay, z), iso(bx, by, z));
      }

      const prev = walls[(i - 1 + walls.length) % walls.length];
      const turn = Math.abs(
        Math.atan2(prev.nx * wall.ny - prev.ny * wall.nx, prev.nx * wall.nx + prev.ny * wall.ny),
      );
      if (wall.seen !== prev.seen || (wall.seen && turn > 0.5)) {
        edges += seg(iso(ax, ay, z), iso(ax, ay, z + h));
      }
    }

    const topPts = new Array<ScreenPoint>(points.length);
    for (let i = 0; i < points.length; i += 1) {
      topPts[i] = iso(points[i][0], points[i][1], z + h);
    }

    return { left, right, edges, top: pathOf(topPts, true) };
  };

  const ring = (
    plane: "x" | "y" | "z",
    center: WorldPoint,
    r: number,
    segments = DEFAULT_RING_SEGMENTS,
  ): string => {
    const [cx, cy, cz] = center;
    assertFinite(cx, "center.x");
    assertFinite(cy, "center.y");
    assertFinite(cz, "center.z");
    assertPositive(r, "r");
    const count = Math.min(MAX_RING_SEGMENTS, Math.max(MIN_RING_SEGMENTS, Math.round(assertFinite(segments, "segments"))));
    const projected = new Array<ScreenPoint>(count);

    for (let k = 0; k < count; k += 1) {
      let cosVal: number;
      let sinVal: number;
      if (count === DEFAULT_RING_SEGMENTS) {
        cosVal = RING_COS_32[k];
        sinVal = RING_SIN_32[k];
      } else {
        const angle = (k / count) * TWO_PI;
        cosVal = Math.cos(angle);
        sinVal = Math.sin(angle);
      }
      const u = r * cosVal;
      const v = r * sinVal;
      if (plane === "x") {
        projected[k] = iso(cx, cy + u, cz + v);
      } else if (plane === "y") {
        projected[k] = iso(cx + u, cy, cz + v);
      } else {
        projected[k] = iso(cx + u, cy + v, cz);
      }
    }
    return pathOf(projected, true);
  };

  const onPlane = (plane: "top" | "left" | "right", point: WorldPoint): string => {
    const [x, y, z] = point;
    const o = iso(x, y, z);
    const along = plane === "right" ? iso(x, y - 1, z) : iso(x + 1, y, z);
    const down = plane === "top" ? iso(x, y + 1, z) : iso(x, y, z - 1);
    const m = [along[0] - o[0], along[1] - o[1], down[0] - o[0], down[1] - o[1]].map(
      (value) => formatNumber(value, 1e4),
    );
    return `matrix(${m.join(" ")} ${fmt(o[0])} ${fmt(o[1])})`;
  };

  const shift = (dx = 0, dy = 0, dz = 0): { readonly x: number; readonly y: number } => ({
    x: Math.round((dx - dy) * cosScale * factor) / factor,
    y: Math.round(((dx + dy) * halfScale - dz * scale) * factor) / factor,
  });

  return {
    scale,
    origin: [ox, oy],
    iso,
    pathOf,
    seg,
    face,
    quad,
    outline,
    slab,
    cylinder,
    openBox,
    rising,
    extrude,
    ring,
    onPlane,
    shift,
  };
}
