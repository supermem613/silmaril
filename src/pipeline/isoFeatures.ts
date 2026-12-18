import {
  type IsoAxis,
  type IsoBox,
  type IsoBoxFaceName,
  type IsoHole,
  type IsoHoleWall,
  type IsoProjection,
  type ScreenPoint,
  type WorldPoint,
} from "./isometric.js";

export type IsoViewAngle = 0 | 90 | 180 | 270;
export type IsoVerticalFace = "front" | "right" | "back" | "left";
export type IsoFeatureFace = "top" | "bottom" | IsoVerticalFace;
export type IsoFeatureFill = "none" | "surface" | "etch" | "accent" | "top" | "left" | "right" | (string & {});
export type IsoGridStyle = "lines" | "cells" | "filled" | "dots" | "slots" | "slits" | "honeycomb";
export type IsoFeatureState = "normal" | "on" | "partial" | "off";

export interface IsoGridFeature {
  readonly kind: "grid";
  readonly face: IsoFeatureFace;
  readonly style: IsoGridStyle;
  readonly cols: number;
  readonly rows: number;
  readonly u: number;
  readonly v: number;
  readonly w: number;
  readonly h: number;
  readonly gap: number;
  readonly active: ReadonlySet<string>;
  readonly state: IsoFeatureState;
  readonly dashed: boolean;
  readonly color?: string;
  readonly fill?: string;
  readonly stroke?: string;
}

export interface IsoRingFeature {
  readonly kind: "ring";
  readonly face: IsoFeatureFace;
  readonly u: number;
  readonly v: number;
  readonly radius: number;
  readonly rings: number | readonly number[];
  readonly spokes: number;
  readonly blades?: number;
  readonly segments: number;
  readonly fill: IsoFeatureFill;
  readonly state: IsoFeatureState;
  readonly dashed: boolean;
  readonly color?: string;
  readonly stroke?: string;
}

export interface IsoRectFeature {
  readonly kind: "rect";
  readonly face: IsoFeatureFace;
  readonly u: number;
  readonly v: number;
  readonly w: number;
  readonly h: number;
  readonly r?: number;
  readonly fill: IsoFeatureFill;
  readonly state: IsoFeatureState;
  readonly dashed: boolean;
  readonly color?: string;
  readonly stroke?: string;
}

export interface IsoPolylineFeature {
  readonly kind: "polyline";
  readonly face: IsoFeatureFace;
  readonly points: readonly (readonly [number, number])[];
  readonly close: boolean;
  readonly state: IsoFeatureState;
  readonly dashed: boolean;
  readonly color?: string;
  readonly stroke?: string;
}

export type IsoFaceFeature =
  | IsoGridFeature
  | IsoRingFeature
  | IsoRectFeature
  | IsoPolylineFeature;

const VERTICAL_FACE_CYCLE: readonly IsoVerticalFace[] = ["front", "right", "back", "left"];

export function rotPoint2D(x: number, y: number, view: IsoViewAngle): readonly [number, number] {
  if (view === 90) {
    return [y, -x];
  }
  if (view === 180) {
    return [-x, -y];
  }
  if (view === 270) {
    return [-y, x];
  }
  return [x, y];
}

export function rotPoint3D(pt: WorldPoint, view: IsoViewAngle): WorldPoint {
  if (view === 0) {
    return pt;
  }
  const [rx, ry] = rotPoint2D(pt[0], pt[1], view);
  return [rx, ry, pt[2]];
}

export function rotBox2D(
  x: number,
  y: number,
  w: number,
  d: number,
  view: IsoViewAngle,
): { readonly x: number; readonly y: number; readonly w: number; readonly d: number } {
  if (view === 90) {
    return { x: y, y: -(x + w), w: d, d: w };
  }
  if (view === 180) {
    return { x: -(x + w), y: -(y + d), w, d };
  }
  if (view === 270) {
    return { x: -(y + d), y: x, w: d, d: w };
  }
  return { x, y, w, d };
}

export function rotLocalBox2D(
  cx: number,
  cy: number,
  cw: number,
  cd: number,
  parentW: number,
  parentD: number,
  view: IsoViewAngle,
): { readonly x: number; readonly y: number; readonly w: number; readonly d: number } {
  if (view === 90) {
    return { x: cy, y: parentW - cx - cw, w: cd, d: cw };
  }
  if (view === 180) {
    return { x: parentW - cx - cw, y: parentD - cy - cd, w: cw, d: cd };
  }
  if (view === 270) {
    return { x: parentD - cy - cd, y: cx, w: cd, d: cw };
  }
  return { x: cx, y: cy, w: cw, d: cd };
}

export function rotLocalPoint2D(
  cx: number,
  cy: number,
  parentW: number,
  parentD: number,
  view: IsoViewAngle,
): readonly [number, number] {
  if (view === 90) {
    return [cy, parentW - cx];
  }
  if (view === 180) {
    return [parentW - cx, parentD - cy];
  }
  if (view === 270) {
    return [parentD - cy, cx];
  }
  return [cx, cy];
}

export function rotVerticalFace(face: IsoVerticalFace, view: IsoViewAngle): IsoVerticalFace {
  if (view === 0) {
    return face;
  }
  const steps = view / 90;
  const idx = VERTICAL_FACE_CYCLE.indexOf(face);
  return VERTICAL_FACE_CYCLE[(idx + steps) % 4];
}

export function rotFeatureFace(face: IsoFeatureFace, view: IsoViewAngle): IsoFeatureFace {
  return face === "top" || face === "bottom" ? face : rotVerticalFace(face, view);
}

export function rotTopUV(u: number, v: number, view: IsoViewAngle): readonly [number, number] {
  if (view === 90) {
    return [v, 1 - u];
  }
  if (view === 180) {
    return [1 - u, 1 - v];
  }
  if (view === 270) {
    return [1 - v, u];
  }
  return [u, v];
}

function rotTopRect(
  u: number,
  v: number,
  w: number,
  h: number,
  view: IsoViewAngle,
): { readonly u: number; readonly v: number; readonly w: number; readonly h: number } {
  if (view === 90) {
    return { u: v, v: 1 - u - w, w: h, h: w };
  }
  if (view === 180) {
    return { u: 1 - u - w, v: 1 - v - h, w, h };
  }
  if (view === 270) {
    return { u: 1 - v - h, v: u, w: h, h: w };
  }
  return { u, v, w, h };
}

export function rotFeatureForView(feature: IsoFaceFeature, view: IsoViewAngle): IsoFaceFeature {
  if (view === 0) {
    return feature;
  }
  const face = rotFeatureFace(feature.face, view);
  if (feature.face !== "top") {
    return { ...feature, face };
  }

  if (feature.kind === "ring") {
    const [u, v] = rotTopUV(feature.u, feature.v, view);
    return { ...feature, face, u, v };
  }
  if (feature.kind === "rect") {
    const rect = rotTopRect(feature.u, feature.v, feature.w, feature.h, view);
    return { ...feature, face, ...rect };
  }
  if (feature.kind === "polyline") {
    return {
      ...feature,
      face,
      points: feature.points.map(([u, v]) => rotTopUV(u, v, view)),
    };
  }

  // Rotate top-face grid bounds, cols/rows, and active cell coordinates cleanly.
  const rect = rotTopRect(feature.u, feature.v, feature.w, feature.h, view);
  const swap = view === 90 || view === 270;
  const cols = swap ? feature.rows : feature.cols;
  const rows = swap ? feature.cols : feature.rows;
  const active = new Set<string>();
  for (const key of feature.active) {
    const [cStr, rStr] = key.split(",");
    const c = Number(cStr);
    const r = Number(rStr);
    let nc = c;
    let nr = r;
    if (view === 90) {
      nc = r;
      nr = feature.cols - 1 - c;
    } else if (view === 180) {
      nc = feature.cols - 1 - c;
      nr = feature.rows - 1 - r;
    } else if (view === 270) {
      nc = feature.rows - 1 - r;
      nr = c;
    }
    active.add(`${nc},${nr}`);
  }
  return { ...feature, face, ...rect, cols, rows, active };
}

export function rotHoleLocal(hole: IsoHole, w: number, d: number, view: IsoViewAngle): IsoHole {
  if (view === 0) {
    return hole;
  }
  if (hole.kind === "circle") {
    const [x, y] = rotLocalPoint2D(hole.x, hole.y, w, d, view);
    return { kind: "circle", x, y, radius: hole.radius };
  }
  if (hole.kind === "rect") {
    const rect = rotLocalBox2D(hole.x, hole.y, hole.w, hole.d, w, d, view);
    return { kind: "rect", x: rect.x, y: rect.y, w: rect.w, d: rect.d, r: hole.r };
  }
  return {
    kind: "polygon",
    points: hole.points.map(([px, py]) => rotLocalPoint2D(px, py, w, d, view)),
  };
}

export function rotHoleWorld(hole: IsoHole, view: IsoViewAngle): IsoHole {
  if (view === 0) {
    return hole;
  }
  if (hole.kind === "circle") {
    const [x, y] = rotPoint2D(hole.x, hole.y, view);
    return { kind: "circle", x, y, radius: hole.radius };
  }
  if (hole.kind === "rect") {
    const rect = rotBox2D(hole.x, hole.y, hole.w, hole.d, view);
    return { kind: "rect", x: rect.x, y: rect.y, w: rect.w, d: rect.d, r: hole.r };
  }
  return {
    kind: "polygon",
    points: hole.points.map(([px, py]) => rotPoint2D(px, py, view)),
  };
}

export function rotPlane(plane: IsoAxis, view: IsoViewAngle): IsoAxis {
  if (plane === "z" || view === 0 || view === 180) {
    return plane;
  }
  return plane === "x" ? "y" : "x";
}

export function rotCylinderOriginAndAxis(
  x: number,
  y: number,
  z: number,
  totalLength: number,
  axis: IsoAxis,
  view: IsoViewAngle,
): { readonly x: number; readonly y: number; readonly z: number; readonly axis: IsoAxis } {
  if (view === 0) {
    return { x, y, z, axis };
  }
  if (axis === "z") {
    const [rx, ry] = rotPoint2D(x, y, view);
    return { x: rx, y: ry, z, axis: "z" };
  }
  if (axis === "x") {
    if (view === 90) {
      return { x: y, y: -(x + totalLength), z, axis: "y" };
    }
    if (view === 180) {
      return { x: -(x + totalLength), y: -y, z, axis: "x" };
    }
    return { x: -y, y: x, z, axis: "y" };
  }
  // axis === "y"
  if (view === 90) {
    return { x: y, y: -x, z, axis: "x" };
  }
  if (view === 180) {
    return { x: -x, y: -(y + totalLength), z, axis: "y" };
  }
  return { x: -(y + totalLength), y: x, z, axis: "x" };
}

function strokeClassFor(state: IsoFeatureState, dashed: boolean, strong = false): string {
  const base = state === "on"
    ? "accent-stroke"
    : state === "partial"
      ? "accent-stroke dashed"
      : strong
        ? "etch-strong"
        : "etch";
  if (dashed && !base.includes("dashed")) {
    return `${base} dashed`;
  }
  return base;
}

function fillPathAttrs(fill: IsoFeatureFill, accentColor?: string): string {
  if (fill === "accent") {
    return accentColor
      ? `class="fill-accent" style="fill:${accentColor}"`
      : 'class="fill-accent"';
  }
  if (fill === "etch") {
    return 'class="fill-etch"';
  }
  if (fill === "surface") {
    return 'class="fill-surface"';
  }
  if (fill === "top" || fill === "left" || fill === "right") {
    return `class="${fill}"`;
  }
  return `style="fill:${fill};stroke:none"`;
}

function strokeStyleAttr(strokeColor?: string): string {
  return strokeColor ? ` style="stroke:${strokeColor}"` : "";
}

export function axisBoxFaceMapper(box: IsoBox): (face: IsoFeatureFace, u: number, v: number) => WorldPoint {
  const { x, y, z, w, d, h } = box;
  return (face, u, v) => {
    if (face === "top") {
      return [x + u * w, y + v * d, z + h];
    }
    if (face === "bottom") {
      return [x + u * w, y + (1 - v) * d, z];
    }
    if (face === "front") {
      return [x + u * w, y + d, z + (1 - v) * h];
    }
    if (face === "back") {
      return [x + (1 - u) * w, y, z + (1 - v) * h];
    }
    if (face === "right") {
      return [x + w, y + (1 - u) * d, z + (1 - v) * h];
    }
    return [x, y + u * d, z + (1 - v) * h];
  };
}

export function faceDimensionsFor(
  face: IsoFeatureFace,
  dims: { readonly w: number; readonly d: number; readonly h: number },
): readonly [number, number] {
  if (face === "top" || face === "bottom") {
    return [dims.w, dims.d];
  }
  if (face === "front" || face === "back") {
    return [dims.w, dims.h];
  }
  return [dims.d, dims.h];
}

export function renderFaceFeatures(
  k: IsoProjection,
  mapFace: (face: IsoFeatureFace, u: number, v: number) => WorldPoint,
  visibleFaces: ReadonlySet<IsoBoxFaceName>,
  dims: { readonly w: number; readonly d: number; readonly h: number },
  features: readonly IsoFaceFeature[],
): string {
  let out = "";

  const proj = (face: IsoFeatureFace, u: number, v: number): ScreenPoint => {
    const [wx, wy, wz] = mapFace(face, u, v);
    return k.iso(wx, wy, wz);
  };

  for (let i = 0; i < features.length; i += 1) {
    const f = features[i];
    if (!visibleFaces.has(f.face)) {
      continue;
    }

    if (f.kind === "rect") {
      let quadPath: string;
      if (f.r && f.r > 0) {
        const [spanU, spanV] = faceDimensionsFor(f.face, dims);
        const ru = spanU > 0 ? Math.min(f.w * 0.48, f.r / spanU) : 0;
        const rv = spanV > 0 ? Math.min(f.h * 0.48, f.r / spanV) : 0;
        const arcSteps = 4;
        const corners: readonly [number, number, number][] = [
          [f.u + f.w - ru, f.v + rv, -Math.PI / 2],
          [f.u + f.w - ru, f.v + f.h - rv, 0],
          [f.u + ru, f.v + f.h - rv, Math.PI / 2],
          [f.u + ru, f.v + rv, Math.PI],
        ];
        const pts: ScreenPoint[] = [];
        for (let c = 0; c < 4; c += 1) {
          const [cu, cv, startAng] = corners[c];
          for (let s = 0; s <= arcSteps; s += 1) {
            const ang = startAng + (s / arcSteps) * (Math.PI / 2);
            pts.push(proj(f.face, cu + ru * Math.cos(ang), cv + rv * Math.sin(ang)));
          }
        }
        quadPath = k.pathOf(pts, true);
      } else {
        quadPath = k.pathOf(
          [
            proj(f.face, f.u, f.v),
            proj(f.face, f.u + f.w, f.v),
            proj(f.face, f.u + f.w, f.v + f.h),
            proj(f.face, f.u, f.v + f.h),
          ],
          true,
        );
      }
      const effectiveStroke = f.stroke ?? f.color;
      if (f.fill !== "none") {
        out += `<path ${fillPathAttrs(f.fill, f.color)} d="${quadPath}"/>`;
      }
      if (f.fill === "none" || f.dashed || f.state === "on" || f.state === "partial" || effectiveStroke !== undefined) {
        out += `<path class="${strokeClassFor(f.state, f.dashed)}"${strokeStyleAttr(effectiveStroke)} d="${quadPath}"/>`;
      }
      continue;
    }

    if (f.kind === "polyline") {
      const pts = f.points.map(([u, v]) => proj(f.face, u, v));
      const d = k.pathOf(pts, f.close);
      const effectiveStroke = f.stroke ?? f.color;
      out += `<path class="${strokeClassFor(f.state, f.dashed, f.state === "normal")}"${strokeStyleAttr(effectiveStroke)} d="${d}"/>`;
      continue;
    }

    if (f.kind === "ring") {
      const [spanU, spanV] = faceDimensionsFor(f.face, dims);
      const ringVal = f.rings;
      const radii: number[] = typeof ringVal === "number"
        ? ringVal > 1
          ? Array.from({ length: ringVal }, (_, idx) => f.radius * (1 - (idx / (ringVal - 1)) * 0.72))
          : [f.radius]
        : [...ringVal];
      const segs = f.segments;
      const ringPaths: string[] = [];

      for (let rIdx = 0; rIdx < radii.length; rIdx += 1) {
        const rad = radii[rIdx];
        const ru = spanU > 0 ? rad / spanU : 0;
        const rv = spanV > 0 ? rad / spanV : 0;
        const pts: ScreenPoint[] = new Array<ScreenPoint>(segs);
        for (let s = 0; s < segs; s += 1) {
          const ang = (s / segs) * Math.PI * 2;
          pts[s] = proj(f.face, f.u + ru * Math.cos(ang), f.v + rv * Math.sin(ang));
        }
        ringPaths.push(k.pathOf(pts, true));
      }

      if (f.fill !== "none" && ringPaths.length > 0) {
        out += `<path ${fillPathAttrs(f.fill, f.color)} d="${ringPaths[0]}"/>`;
      }

      if (f.blades && f.blades > 0 && radii.length > 0) {
        const outerR = radii[0] * 0.94;
        const innerR = radii.length > 1 ? radii[radii.length - 1] : outerR * 0.30;
        const oru = spanU > 0 ? outerR / spanU : 0;
        const orv = spanV > 0 ? outerR / spanV : 0;
        const iru = spanU > 0 ? innerR / spanU : 0;
        const irv = spanV > 0 ? innerR / spanV : 0;
        const bladeStep = (Math.PI * 2) / f.blades;
        let bladeD = "";
        for (let b = 0; b < f.blades; b += 1) {
          const a0 = b * bladeStep;
          const sweep = bladeStep * 0.64;
          const curl = bladeStep * 0.44;
          const leadPts: ScreenPoint[] = [];
          const trailPts: ScreenPoint[] = [];
          const steps = 4;
          for (let s = 0; s <= steps; s += 1) {
            const t = s / steps;
            const ru = iru + (oru - iru) * t;
            const rv = irv + (orv - irv) * t;
            const aLead = a0 + curl * (t * t * 0.7 + t * 0.3);
            const aTrail = a0 + sweep * (0.48 + 0.52 * t) + curl * (t * t * 0.45);
            leadPts.push(proj(f.face, f.u + ru * Math.cos(aLead), f.v + rv * Math.sin(aLead)));
            trailPts.push(proj(f.face, f.u + ru * Math.cos(aTrail), f.v + rv * Math.sin(aTrail)));
          }
          bladeD += k.pathOf([...leadPts, ...trailPts.reverse()], true);
        }
        const effectiveBladeStroke = f.stroke ?? f.color;
        out += `<path class="left" d="${bladeD}"/><path class="etch"${strokeStyleAttr(effectiveBladeStroke)} d="${bladeD}"/>`;
        if (radii.length > 1) {
          out += `<path class="top" d="${ringPaths[ringPaths.length - 1]}"/>`;
        }
      }

      let strokeD = ringPaths.join("");
      if (f.spokes > 0 && radii.length > 0) {
        const outerR = radii[0];
        const innerR = radii.length > 1 ? radii[radii.length - 1] : 0;
        const oru = spanU > 0 ? outerR / spanU : 0;
        const orv = spanV > 0 ? outerR / spanV : 0;
        const iru = spanU > 0 ? innerR / spanU : 0;
        const irv = spanV > 0 ? innerR / spanV : 0;
        for (let s = 0; s < f.spokes; s += 1) {
          const ang = (s / f.spokes) * Math.PI * 2;
          const cos = Math.cos(ang);
          const sin = Math.sin(ang);
          strokeD += k.seg(
            proj(f.face, f.u + iru * cos, f.v + irv * sin),
            proj(f.face, f.u + oru * cos, f.v + orv * sin),
          );
        }
      }

      if (strokeD) {
        const effectiveStroke = f.stroke ?? f.color;
        out += `<path class="${strokeClassFor(f.state, f.dashed)}"${strokeStyleAttr(effectiveStroke)} d="${strokeD}"/>`;
      }
      continue;
    }

    // f.kind === "grid"
    const cls = strokeClassFor(f.state, f.dashed);
    const gridStrokeColor = f.stroke ?? (f.style === "lines" || f.style === "slits" || f.style === "honeycomb" ? f.color : undefined);
    if (f.style === "slits") {
      let d = "";
      if (f.cols >= f.rows) {
        const cellW = f.w / f.cols;
        const cellH = f.h / f.rows;
        const padV = cellH * f.gap * 0.5;
        for (let r = 0; r < f.rows; r += 1) {
          const v0 = f.v + r * cellH + padV;
          const v1 = f.v + (r + 1) * cellH - padV;
          for (let c = 0; c < f.cols; c += 1) {
            const u = f.u + (c + 0.5) * cellW;
            d += k.seg(proj(f.face, u, v0), proj(f.face, u, v1));
          }
        }
      } else {
        const cellW = f.w / f.cols;
        const cellH = f.h / f.rows;
        const padU = cellW * f.gap * 0.5;
        for (let c = 0; c < f.cols; c += 1) {
          const u0 = f.u + c * cellW + padU;
          const u1 = f.u + (c + 1) * cellW - padU;
          for (let r = 0; r < f.rows; r += 1) {
            const v = f.v + (r + 0.5) * cellH;
            d += k.seg(proj(f.face, u0, v), proj(f.face, u1, v));
          }
        }
      }
      if (d) {
        out += `<path class="${cls}"${strokeStyleAttr(gridStrokeColor)} d="${d}"/>`;
      }
      continue;
    }
    if (f.style === "lines") {
      let d = "";
      for (let c = 0; c <= f.cols; c += 1) {
        const u = f.u + (f.w * c) / f.cols;
        d += k.seg(proj(f.face, u, f.v), proj(f.face, u, f.v + f.h));
      }
      for (let r = 0; r <= f.rows; r += 1) {
        const v = f.v + (f.h * r) / f.rows;
        d += k.seg(proj(f.face, f.u, v), proj(f.face, f.u + f.w, v));
      }
      if (d) {
        out += `<path class="${cls}"${strokeStyleAttr(gridStrokeColor)} d="${d}"/>`;
      }
      continue;
    }

    if (f.style === "honeycomb") {
      let d = "";
      const cellW = f.w / f.cols;
      const cellH = f.h / f.rows;
      const rx = cellW * 0.44;
      const ry = cellH * 0.44;
      for (let r = 0; r < f.rows; r += 1) {
        const offsetU = (r & 1) === 1 ? cellW * 0.5 : 0;
        const maxCols = (r & 1) === 1 ? Math.max(1, f.cols - 1) : f.cols;
        for (let c = 0; c < maxCols; c += 1) {
          const cu = f.u + offsetU + (c + 0.5) * cellW;
          const cv = f.v + (r + 0.5) * cellH;
          const hex: ScreenPoint[] = [];
          for (let s = 0; s < 6; s += 1) {
            const ang = ((s * 60 + 30) * Math.PI) / 180;
            hex.push(proj(f.face, cu + rx * Math.cos(ang), cv + ry * Math.sin(ang)));
          }
          d += k.pathOf(hex, true);
        }
      }
      if (d) {
        out += `<path class="${cls}"${strokeStyleAttr(gridStrokeColor)} d="${d}"/>`;
      }
      continue;
    }

    // cells, filled, slots, dots
    let strokeD = "";
    let fillEtchD = "";
    let fillAccentD = "";
    const cellW = f.w / f.cols;
    const cellH = f.h / f.rows;
    const padU = cellW * f.gap * 0.5;
    const padV = f.style === "slots" ? cellH * Math.max(f.gap, 0.25) * 0.5 : cellH * f.gap * 0.5;

    for (let r = 0; r < f.rows; r += 1) {
      for (let c = 0; c < f.cols; c += 1) {
        const isActive = f.active.has(`${c},${r}`);
        const cu0 = f.u + c * cellW + padU;
        const cu1 = f.u + (c + 1) * cellW - padU;
        const cv0 = f.v + r * cellH + padV;
        const cv1 = f.v + (r + 1) * cellH - padV;
        if (cu1 <= cu0 || cv1 <= cv0) {
          continue;
        }
        if (f.style === "dots") {
          const cu = (cu0 + cu1) * 0.5;
          const cv = (cv0 + cv1) * 0.5;
          const du = Math.min(cellW, cellH) * 0.16;
          const dot = k.pathOf(
            [
              proj(f.face, cu, cv - du),
              proj(f.face, cu + du, cv),
              proj(f.face, cu, cv + du),
              proj(f.face, cu - du, cv),
            ],
            true,
          );
          if (isActive) {
            fillAccentD += dot;
          } else {
            fillEtchD += dot;
          }
          continue;
        }

        const quad = k.pathOf(
          [
            proj(f.face, cu0, cv0),
            proj(f.face, cu1, cv0),
            proj(f.face, cu1, cv1),
            proj(f.face, cu0, cv1),
          ],
          true,
        );
        if (isActive) {
          fillAccentD += quad;
        } else if (f.style === "filled") {
          fillEtchD += quad;
        } else {
          strokeD += quad;
        }
      }
    }

    if (fillEtchD) {
      if (f.fill && f.fill !== "none") {
        out += `<path ${fillPathAttrs(f.fill, f.color)} d="${fillEtchD}"/>`;
      } else if (f.color && f.active.size === 0) {
        out += `<path style="fill:${f.color};stroke:none" d="${fillEtchD}"/>`;
      } else {
        out += `<path class="fill-etch" d="${fillEtchD}"/>`;
      }
    }
    if (fillAccentD) {
      out += f.color
        ? `<path class="fill-accent" style="fill:${f.color}" d="${fillAccentD}"/>`
        : `<path class="fill-accent" d="${fillAccentD}"/>`;
    }
    if (strokeD) {
      const effectiveGridStroke = f.stroke ?? (f.active.size === 0 ? f.color : undefined);
      out += `<path class="${cls}"${strokeStyleAttr(effectiveGridStroke)} d="${strokeD}"/>`;
    }
  }

  return out;
}

export function renderHoleWalls(
  holeWalls: readonly IsoHoleWall[],
  nextClipId: () => string,
  defs: string[],
): string {
  let out = "";
  for (let i = 0; i < holeWalls.length; i += 1) {
    const wall = holeWalls[i];
    const clipId = nextClipId();
    defs.push(`<clipPath id="${clipId}"><path d="${wall.clip}"/></clipPath>`);
    let body = "";
    if (wall.left) {
      body += `<path class="left" d="${wall.left}"/>`;
    }
    if (wall.right) {
      body += `<path class="right" d="${wall.right}"/>`;
    }
    if (wall.edges) {
      body += `<path class="edges" d="${wall.edges}"/>`;
    }
    if (body) {
      out += `<g clip-path="url(#${clipId})">${body}</g>`;
    }
  }
  return out;
}

export function renderCylinderCapDetail(
  k: IsoProjection,
  center: WorldPoint,
  axis: IsoAxis,
  radius: number,
  ringCount: number,
  spokes: number,
  dashed = false,
): string {
  let d = "";
  const radii: number[] = [];
  if (ringCount === 1) {
    radii.push(radius * 0.62);
  } else if (ringCount > 1) {
    for (let i = 0; i < ringCount; i += 1) {
      radii.push(radius * (0.82 - (i / (ringCount - 1)) * 0.56));
    }
  }

  for (let i = 0; i < radii.length; i += 1) {
    d += k.ring(axis, center, radii[i]);
  }

  if (spokes > 0) {
    const outerR = radii.length > 0 ? Math.max(radii[0], radius * 0.85) : radius * 0.85;
    const innerR = radii.length > 1 ? radii[radii.length - 1] : radius * 0.22;
    const [cx, cy, cz] = center;
    const pt = (r: number, ang: number): ScreenPoint => {
      const u = r * Math.cos(ang);
      const v = r * Math.sin(ang);
      if (axis === "x") {
        return k.iso(cx, cy + u, cz + v);
      }
      if (axis === "y") {
        return k.iso(cx + u, cy, cz + v);
      }
      return k.iso(cx + u, cy + v, cz);
    };
    for (let s = 0; s < spokes; s += 1) {
      const ang = (s / spokes) * Math.PI * 2;
      d += k.seg(pt(innerR, ang), pt(outerR, ang));
    }
  }

  if (!d) {
    return "";
  }
  return `<path class="${dashed ? "etch dashed" : "etch"}" d="${d}"/>`;
}

export function renderRing3D(
  k: IsoProjection,
  plane: IsoAxis,
  center: WorldPoint,
  radius: number,
  rings: number | readonly number[],
  spokes: number,
  segments: number,
  fill: IsoFeatureFill,
  state: IsoFeatureState,
  dashed: boolean,
  color?: string,
  stroke?: string,
): string {
  const radii: number[] = typeof rings === "number"
    ? rings > 1
      ? Array.from({ length: rings }, (_, idx) => radius * (1 - (idx / (rings - 1)) * 0.72))
      : [radius]
    : [...rings];
  const paths = radii.map((r) => k.ring(plane, center, r, segments));
  let out = "";
  if (fill !== "none" && paths.length > 0) {
    out += `<path ${fillPathAttrs(fill, color)} d="${paths[0]}"/>`;
  }
  let strokeD = paths.join("");
  if (spokes > 0 && radii.length > 0) {
    const outerR = radii[0];
    const innerR = radii.length > 1 ? radii[radii.length - 1] : 0;
    const [cx, cy, cz] = center;
    const pt = (r: number, ang: number): ScreenPoint => {
      const u = r * Math.cos(ang);
      const v = r * Math.sin(ang);
      if (plane === "x") {
        return k.iso(cx, cy + u, cz + v);
      }
      if (plane === "y") {
        return k.iso(cx + u, cy, cz + v);
      }
      return k.iso(cx + u, cy + v, cz);
    };
    for (let s = 0; s < spokes; s += 1) {
      const ang = (s / spokes) * Math.PI * 2;
      strokeD += k.seg(pt(innerR, ang), pt(outerR, ang));
    }
  }
  if (strokeD) {
    const effectiveStroke = stroke ?? color;
    out += `<path class="${strokeClassFor(state, dashed, true)}"${strokeStyleAttr(effectiveStroke)} d="${strokeD}"/>`;
  }
  return out;
}

export function ringBounds(plane: IsoAxis, center: WorldPoint, radius: number): IsoBox {
  const [x, y, z] = center;
  if (plane === "x") {
    return { x, y: y - radius, z: z - radius, w: 0.1, d: 2 * radius, h: 2 * radius };
  }
  if (plane === "y") {
    return { x: x - radius, y, z: z - radius, w: 2 * radius, d: 0.1, h: 2 * radius };
  }
  return { x: x - radius, y: y - radius, z, w: 2 * radius, d: 2 * radius, h: 0.1 };
}

export function polylineBounds(points: readonly WorldPoint[]): IsoBox {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (let i = 0; i < points.length; i += 1) {
    const [x, y, z] = points[i];
    if (x < minX) {
      minX = x;
    }
    if (x > maxX) {
      maxX = x;
    }
    if (y < minY) {
      minY = y;
    }
    if (y > maxY) {
      maxY = y;
    }
    if (z < minZ) {
      minZ = z;
    }
    if (z > maxZ) {
      maxZ = z;
    }
  }
  return {
    x: minX,
    y: minY,
    z: minZ,
    w: Math.max(0.1, maxX - minX),
    d: Math.max(0.1, maxY - minY),
    h: Math.max(0.1, maxZ - minZ),
  };
}
