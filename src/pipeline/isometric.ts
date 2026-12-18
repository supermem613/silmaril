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
  readonly taper?: number;
}

export type IsoAxis = "x" | "y" | "z";
export type IsoBoxFaceName = "top" | "bottom" | "front" | "back" | "right" | "left";

export interface IsoCylinder {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly radius: number;
  readonly h: number;
  readonly axis?: IsoAxis;
}

export interface IsoOrientedBoxSpec extends IsoBox {
  readonly rx?: number;
  readonly ry?: number;
  readonly rz?: number;
  readonly pivot?: WorldPoint;
}

export interface IsoOrientedBoxResult {
  readonly faces: IsoFaces;
  readonly bounds: IsoBox;
  readonly visibleFaces: ReadonlySet<IsoBoxFaceName>;
  mapFace(face: IsoBoxFaceName, u: number, v: number): WorldPoint;
}

export type IsoHole =
  | { readonly kind: "circle"; readonly x: number; readonly y: number; readonly radius: number }
  | { readonly kind: "rect"; readonly x: number; readonly y: number; readonly w: number; readonly d: number; readonly r?: number }
  | { readonly kind: "polygon"; readonly points: readonly GroundPoint[] };

export interface IsoHoleWall {
  readonly clip: string;
  readonly left: string;
  readonly right: string;
  readonly edges: string;
}

export interface IsoHoleFaces {
  readonly faces: IsoFaces;
  readonly holeWalls: readonly IsoHoleWall[];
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
  slabWithHoles(box: IsoBox, holes: readonly IsoHole[]): IsoHoleFaces;
  orientedBox(spec: IsoOrientedBoxSpec): IsoOrientedBoxResult;
  cylinder(spec: IsoCylinder): IsoFaces;
  openBox(spec: IsoOpenBoxSpec): IsoOpenBoxResult;
  rising(box: IsoBox): IsoRisingResult;
  extrude(points: readonly GroundPoint[], z: number, h: number): IsoFaces;
  extrudeWithHoles(points: readonly GroundPoint[], z: number, h: number, holes: readonly IsoHole[]): IsoHoleFaces;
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
 * Computes the world-space AABB for a cylinder aligned to the x, y, or z axis.
 */
export function cylinderBounds(spec: IsoCylinder): IsoBox {
  const x = assertFinite(spec.x, "x");
  const y = assertFinite(spec.y, "y");
  const z = assertFinite(spec.z, "z");
  const r = assertPositive(spec.radius, "radius");
  const h = assertPositive(spec.h, "h");
  const axis = spec.axis ?? "z";
  if (axis === "x") {
    return { x, y: y - r, z: z - r, w: h, d: 2 * r, h: 2 * r };
  }
  if (axis === "y") {
    return { x: x - r, y, z: z - r, w: 2 * r, d: h, h: 2 * r };
  }
  return { x: x - r, y: y - r, z, w: 2 * r, d: 2 * r, h };
}

function makeEulerTransform(
  rxDeg: number,
  ryDeg: number,
  rzDeg: number,
  pivot: WorldPoint,
): {
  readonly transformPoint: (pt: WorldPoint) => WorldPoint;
  readonly transformVector: (vec: WorldPoint) => WorldPoint;
} {
  const rx = rxDeg * DEG_TO_RAD;
  const ry = ryDeg * DEG_TO_RAD;
  const rz = rzDeg * DEG_TO_RAD;
  const cx = Math.cos(rx);
  const sx = Math.sin(rx);
  const cy = Math.cos(ry);
  const sy = Math.sin(ry);
  const cz = Math.cos(rz);
  const sz = Math.sin(rz);
  const [px, py, pz] = pivot;

  const transformVector = ([vx, vy, vz]: WorldPoint): WorldPoint => {
    // Rx
    const y1 = vy * cx - vz * sx;
    const z1 = vy * sx + vz * cx;
    // Ry
    const x2 = vx * cy + z1 * sy;
    const z2 = -vx * sy + z1 * cy;
    // Rz
    const x3 = x2 * cz - y1 * sz;
    const y3 = x2 * sz + y1 * cz;
    return [x3, y3, z2];
  };

  const transformPoint = ([vx, vy, vz]: WorldPoint): WorldPoint => {
    const [tx, ty, tz] = transformVector([vx - px, vy - py, vz - pz]);
    return [tx + px, ty + py, tz + pz];
  };

  return { transformPoint, transformVector };
}

/**
 * Computes the world-space AABB enclosing a 3D box rotated by (rx, ry, rz) degrees around its pivot.
 */
export function orientedBoxBounds(spec: IsoOrientedBoxSpec): IsoBox {
  const x = assertFinite(spec.x, "x");
  const y = assertFinite(spec.y, "y");
  const z = assertFinite(spec.z, "z");
  const w = assertPositive(spec.w, "w");
  const d = assertPositive(spec.d, "d");
  const h = assertPositive(spec.h, "h");
  const rx = assertFinite(spec.rx ?? 0, "rx");
  const ry = assertFinite(spec.ry ?? 0, "ry");
  const rz = assertFinite(spec.rz ?? 0, "rz");
  const pivot: WorldPoint = spec.pivot ?? [x + w * 0.5, y + d * 0.5, z];
  const { transformPoint } = makeEulerTransform(rx, ry, rz, pivot);

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;

  for (let ix = 0; ix < 2; ix += 1) {
    for (let iy = 0; iy < 2; iy += 1) {
      for (let iz = 0; iz < 2; iz += 1) {
        const [tx, ty, tz] = transformPoint([x + ix * w, y + iy * d, z + iz * h]);
        if (tx < minX) {
          minX = tx;
        }
        if (tx > maxX) {
          maxX = tx;
        }
        if (ty < minY) {
          minY = ty;
        }
        if (ty > maxY) {
          maxY = ty;
        }
        if (tz < minZ) {
          minZ = tz;
        }
        if (tz > maxZ) {
          maxZ = tz;
        }
      }
    }
  }

  return {
    x: minX,
    y: minY,
    z: minZ,
    w: Math.max(EPSILON, maxX - minX),
    d: Math.max(EPSILON, maxY - minY),
    h: Math.max(EPSILON, maxZ - minZ),
  };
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
    const { x, y, z, w, d, h, r = 0, taper = 0 } = box;
    assertFinite(z, "z");
    assertPositive(h, "h");
    const frontEdge = slabOptions.frontEdge ?? true;
    const { points, mid, split } = rrect(x, y, w, d, r);
    const t = Math.min(0.45, Math.max(0, taper));
    const cx = x + w * 0.5;
    const cy = y + d * 0.5;
    const topPointAt = (px: number, py: number): GroundPoint =>
      t > 0 ? [cx + (px - cx) * (1 - 2 * t), cy + (py - cy) * (1 - 2 * t)] : [px, py];
    const frontLen = split + 1;
    const low = new Array<ScreenPoint>(frontLen);
    const high = new Array<ScreenPoint>(frontLen);
    for (let i = 0; i < frontLen; i += 1) {
      const [px, py] = points[i];
      const [tx, ty] = topPointAt(px, py);
      low[i] = iso(px, py, z);
      high[i] = iso(tx, ty, z + h);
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
      const [tx, ty] = topPointAt(points[i][0], points[i][1]);
      topPts[i] = iso(tx, ty, z + h);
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

  const holePolygonPoints = (hole: IsoHole): readonly GroundPoint[] => {
    if (hole.kind === "circle") {
      const r = assertPositive(hole.radius, "hole.radius");
      return rrect(hole.x - r, hole.y - r, 2 * r, 2 * r, r).points;
    }
    if (hole.kind === "rect") {
      return rrect(hole.x, hole.y, hole.w, hole.d, hole.r ?? 0).points;
    }
    if (hole.points.length < 3) {
      throw new Error("Isometric polygon hole requires at least 3 ground points.");
    }
    return hole.points;
  };

  const buildHoleWall = (points: readonly GroundPoint[], z: number, h: number): IsoHoleWall => {
    let area = 0;
    for (let i = 0; i < points.length; i += 1) {
      const [ax, ay] = points[i];
      const [bx, by] = points[(i + 1) % points.length];
      area += ax * by - bx * ay;
    }
    const sign = Math.sign(area) || 1;
    // Flip outward normal sign because material surrounds a hole: walls with inward normal facing (+1, +1) are visible.
    const walls = new Array<{ a: GroundPoint; b: GroundPoint; nx: number; ny: number; seen: boolean }>(points.length);
    for (let i = 0; i < points.length; i += 1) {
      const a = points[i];
      const b = points[(i + 1) % points.length];
      const nx = -(b[1] - a[1]) * sign;
      const ny = -(a[0] - b[0]) * sign;
      walls[i] = { a, b, nx, ny, seen: nx + ny > EPSILON };
    }

    let left = "";
    let right = "";
    let edges = "";
    const topPts = new Array<ScreenPoint>(points.length);
    for (let i = 0; i < points.length; i += 1) {
      topPts[i] = iso(points[i][0], points[i][1], z + h);
    }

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

    return {
      clip: pathOf(topPts, true),
      left,
      right,
      edges,
    };
  };

  const slabWithHoles = (box: IsoBox, holes: readonly IsoHole[]): IsoHoleFaces => {
    const base = slab(box);
    if (holes.length === 0) {
      return { faces: base, holeWalls: [] };
    }
    let top = base.top;
    const holeWalls: IsoHoleWall[] = [];
    for (let i = 0; i < holes.length; i += 1) {
      const pts = holePolygonPoints(holes[i]);
      const wall = buildHoleWall(pts, box.z, box.h);
      top += wall.clip;
      holeWalls.push(wall);
    }
    return {
      faces: { left: base.left, right: base.right, edges: base.edges, top },
      holeWalls,
    };
  };

  const orientedBox = (spec: IsoOrientedBoxSpec): IsoOrientedBoxResult => {
    const x = assertFinite(spec.x, "x");
    const y = assertFinite(spec.y, "y");
    const z = assertFinite(spec.z, "z");
    const w = assertPositive(spec.w, "w");
    const d = assertPositive(spec.d, "d");
    const h = assertPositive(spec.h, "h");
    const rx = assertFinite(spec.rx ?? 0, "rx");
    const ry = assertFinite(spec.ry ?? 0, "ry");
    const rz = assertFinite(spec.rz ?? 0, "rz");
    const pivot: WorldPoint = spec.pivot ?? [x + w * 0.5, y + d * 0.5, z];
    const { transformPoint, transformVector } = makeEulerTransform(rx, ry, rz, pivot);
    const cornerR = Math.max(0, spec.r ?? 0);

    let top = "";
    let left = "";
    let right = "";
    let edges = "";
    const visibleFaces = new Set<IsoBoxFaceName>();

    if (cornerR > EPSILON) {
      const { points: ring2D } = rrect(x, y, w, d, cornerR);
      const n = ring2D.length;
      const botScreen = new Array<ScreenPoint>(n);
      const topScreen = new Array<ScreenPoint>(n);
      for (let i = 0; i < n; i += 1) {
        const [px, py] = ring2D[i];
        const bw = transformPoint([px, py, z]);
        const tw = transformPoint([px, py, z + h]);
        botScreen[i] = iso(bw[0], bw[1], bw[2]);
        topScreen[i] = iso(tw[0], tw[1], tw[2]);
      }

      const [tnx, tny, tnz] = transformVector([0, 0, 1]);
      const topVisible = tnx + tny + tnz > EPSILON;
      const botVisible = -(tnx + tny + tnz) > EPSILON;
      if (topVisible) {
        visibleFaces.add("top");
      }
      if (botVisible) {
        visibleFaces.add("bottom");
      }

      // Compute outward normal of each rounded perimeter strip in world space to classify visible walls.
      let area = 0;
      for (let i = 0; i < n; i += 1) {
        const [ax, ay] = ring2D[i];
        const [bx, by] = ring2D[(i + 1) % n];
        area += ax * by - bx * ay;
      }
      const sign = Math.sign(area) || 1;
      for (let i = 0; i < n; i += 1) {
        const a = ring2D[i];
        const b = ring2D[(i + 1) % n];
        const lnx = (b[1] - a[1]) * sign;
        const lny = (a[0] - b[0]) * sign;
        const [wnx, wny, wnz] = transformVector([lnx, lny, 0]);
        if (wnx + wny + wnz > EPSILON) {
          const j = (i + 1) % n;
          const quadPath = pathOf([botScreen[i], botScreen[j], topScreen[j], topScreen[i]], true);
          if (wnz >= 0.55) {
            top += quadPath;
          } else if (wny - wnx >= 0) {
            left += quadPath;
          } else {
            right += quadPath;
          }
          edges += seg(botScreen[i], botScreen[j]) + seg(topScreen[i], topScreen[j]);
        }
      }

      for (const sideDef of [
        { name: "front" as IsoBoxFaceName, normal: [0, 1, 0] as WorldPoint },
        { name: "back" as IsoBoxFaceName, normal: [0, -1, 0] as WorldPoint },
        { name: "right" as IsoBoxFaceName, normal: [1, 0, 0] as WorldPoint },
        { name: "left" as IsoBoxFaceName, normal: [-1, 0, 0] as WorldPoint },
      ]) {
        const [snx, sny, snz] = transformVector(sideDef.normal);
        if (snx + sny + snz > EPSILON) {
          visibleFaces.add(sideDef.name);
        }
      }

      const capScreen = topVisible ? topScreen : botVisible ? botScreen : null;
      if (capScreen) {
        const capNormal: WorldPoint = topVisible ? [tnx, tny, tnz] : [-tnx, -tny, -tnz];
        const capPath = pathOf(capScreen, true);
        if (capNormal[2] >= 0.55) {
          top += capPath;
        } else if (capNormal[1] - capNormal[0] >= 0) {
          left += capPath;
        } else {
          right += capPath;
        }
        edges += capPath;
      }
    } else {
      const localCorners: readonly WorldPoint[] = [
        [x, y, z],
        [x + w, y, z],
        [x + w, y + d, z],
        [x, y + d, z],
        [x, y, z + h],
        [x + w, y, z + h],
        [x + w, y + d, z + h],
        [x, y + d, z + h],
      ];
      const worldCorners = localCorners.map((pt) => transformPoint(pt));
      const screenCorners = worldCorners.map(([wx, wy, wz]) => iso(wx, wy, wz));

      const faceDefs: readonly {
        readonly name: IsoBoxFaceName;
        readonly indices: readonly [number, number, number, number];
        readonly normal: WorldPoint;
      }[] = [
        { name: "top", indices: [4, 5, 6, 7], normal: [0, 0, 1] },
        { name: "bottom", indices: [0, 3, 2, 1], normal: [0, 0, -1] },
        { name: "front", indices: [3, 2, 6, 7], normal: [0, 1, 0] },
        { name: "back", indices: [1, 0, 4, 5], normal: [0, -1, 0] },
        { name: "right", indices: [1, 2, 6, 5], normal: [1, 0, 0] },
        { name: "left", indices: [0, 3, 7, 4], normal: [-1, 0, 0] },
      ];

      const emittedEdges = new Set<string>();

      for (let i = 0; i < faceDefs.length; i += 1) {
        const def = faceDefs[i];
        const [nx, ny, nz] = transformVector(def.normal);
        // Isometric viewer direction is parallel to (+1, +1, +1).
        if (nx + ny + nz <= EPSILON) {
          continue;
        }
        visibleFaces.add(def.name);
        const pts = def.indices.map((idx) => screenCorners[idx]);
        const facePath = pathOf(pts, true);
        if (nz >= 0.55) {
          top += facePath;
        } else if (ny - nx >= 0) {
          left += facePath;
        } else {
          right += facePath;
        }
        for (let e = 0; e < 4; e += 1) {
          const a = def.indices[e];
          const b = def.indices[(e + 1) % 4];
          const key = a < b ? `${a}-${b}` : `${b}-${a}`;
          if (!emittedEdges.has(key)) {
            emittedEdges.add(key);
            edges += seg(screenCorners[a], screenCorners[b]);
          }
        }
      }
    }

    const mapFace = (faceName: IsoBoxFaceName, u: number, v: number): WorldPoint => {
      if (faceName === "top") {
        return transformPoint([x + u * w, y + v * d, z + h]);
      }
      if (faceName === "bottom") {
        // Flip v so (du x dv) follows the outward -z normal and v=0 maps to the raised top edge when hinged around y.
        return transformPoint([x + u * w, y + (1 - v) * d, z]);
      }
      if (faceName === "front") {
        return transformPoint([x + u * w, y + d, z + (1 - v) * h]);
      }
      if (faceName === "back") {
        return transformPoint([x + (1 - u) * w, y, z + (1 - v) * h]);
      }
      if (faceName === "right") {
        return transformPoint([x + w, y + (1 - u) * d, z + (1 - v) * h]);
      }
      return transformPoint([x, y + u * d, z + (1 - v) * h]);
    };

    return {
      faces: { left, right, edges, top },
      bounds: orientedBoxBounds(spec),
      visibleFaces,
      mapFace,
    };
  };

  const cylinder = (spec: IsoCylinder): IsoFaces => {
    const radius = assertPositive(spec.radius, "radius");
    const h = assertPositive(spec.h, "h");
    const axis = spec.axis ?? "z";
    if (axis === "z") {
      return slab(
        {
          x: spec.x - radius,
          y: spec.y - radius,
          z: spec.z,
          w: 2 * radius,
          d: 2 * radius,
          h,
          r: radius,
        },
        { frontEdge: false },
      );
    }

    assertFinite(spec.x, "x");
    assertFinite(spec.y, "y");
    assertFinite(spec.z, "z");

    // Analytical silhouette tangent angles on an orthographic isometric circle in YZ (axis="x")
    // or XZ (axis="y") are exactly 315 deg and 135 deg, with the visible far-cap arc passing
    // through 45 deg (facing away from the +x / +y axis direction on screen).
    const arcSteps = 16;
    const farArc = new Array<ScreenPoint>(arcSteps + 1);
    const nearArc = new Array<ScreenPoint>(arcSteps + 1);
    for (let i = 0; i <= arcSteps; i += 1) {
      const deg = -45 + (180 * i) / arcSteps;
      const rad = deg * DEG_TO_RAD;
      const u = radius * Math.cos(rad);
      const v = radius * Math.sin(rad);
      if (axis === "x") {
        farArc[i] = iso(spec.x, spec.y + u, spec.z + v);
        nearArc[i] = iso(spec.x + h, spec.y + u, spec.z + v);
      } else {
        farArc[i] = iso(spec.x + u, spec.y, spec.z + v);
        nearArc[i] = iso(spec.x + u, spec.y + h, spec.z + v);
      }
    }

    // Disjoint barrel crescent bounded by far visible arc and reversed near visible arc.
    const barrelPts = new Array<ScreenPoint>((arcSteps + 1) * 2);
    for (let i = 0; i <= arcSteps; i += 1) {
      barrelPts[i] = farArc[i];
      barrelPts[(arcSteps + 1) * 2 - 1 - i] = nearArc[i];
    }
    const barrelPath = pathOf(barrelPts, true);

    const nearCapPts = new Array<ScreenPoint>(DEFAULT_RING_SEGMENTS);
    for (let k = 0; k < DEFAULT_RING_SEGMENTS; k += 1) {
      const u = radius * RING_COS_32[k];
      const v = radius * RING_SIN_32[k];
      nearCapPts[k] = axis === "x"
        ? iso(spec.x + h, spec.y + u, spec.z + v)
        : iso(spec.x + u, spec.y + h, spec.z + v);
    }
    const nearCapPath = pathOf(nearCapPts, true);

    const edges =
      pathOf(farArc, false)
      + seg(farArc[0], nearArc[0])
      + seg(farArc[arcSteps], nearArc[arcSteps])
      + nearCapPath;

    if (axis === "x") {
      return { left: barrelPath, right: nearCapPath, edges, top: "" };
    }
    return { left: nearCapPath, right: barrelPath, edges, top: "" };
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

  const extrudeWithHoles = (
    points: readonly GroundPoint[],
    z: number,
    h: number,
    holes: readonly IsoHole[],
  ): IsoHoleFaces => {
    const base = extrude(points, z, h);
    if (holes.length === 0) {
      return { faces: base, holeWalls: [] };
    }
    let top = base.top;
    const holeWalls: IsoHoleWall[] = [];
    for (let i = 0; i < holes.length; i += 1) {
      const pts = holePolygonPoints(holes[i]);
      const wall = buildHoleWall(pts, z, h);
      top += wall.clip;
      holeWalls.push(wall);
    }
    return {
      faces: { left: base.left, right: base.right, edges: base.edges, top },
      holeWalls,
    };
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
    slabWithHoles,
    orientedBox,
    cylinder,
    openBox,
    rising,
    extrude,
    extrudeWithHoles,
    ring,
    onPlane,
    shift,
  };
}
