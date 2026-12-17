import { parse as parseYaml } from "yaml";
import {
  createIso,
  depthSort,
  fit,
  type GroundPoint,
  type IsoBox,
  type IsoFaces,
  type IsoProjection,
  type WorldPoint,
} from "./isometric.js";

export type IsoState = "normal" | "on" | "partial" | "off";
export type IsoFaceSide = "front" | "side" | "both";
export type IsoLabelSide = "auto" | "start" | "end";
export type IsoLabelPlacement = "top" | "side";

export interface IsoFaceDetail {
  readonly vents?: IsoFaceSide;
  readonly ventCount?: number;
  readonly panel?: IsoFaceSide;
  readonly light?: "on" | "off";
}

export interface IsoInlineLabel {
  readonly name: string;
  readonly value?: string;
  readonly side?: IsoLabelSide;
  readonly placement?: IsoLabelPlacement;
}

export interface IsoBoxPart {
  readonly kind: "box";
  readonly id?: string;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly w: number;
  readonly d: number;
  readonly h: number;
  readonly r?: number;
  readonly state: IsoState;
  readonly detail?: IsoFaceDetail;
  readonly label?: IsoInlineLabel;
}

export interface IsoCylinderPart {
  readonly kind: "cylinder";
  readonly id?: string;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly radius: number;
  readonly h: number;
  readonly stack: number;
  readonly gap: number;
  readonly state: IsoState;
  readonly ring: boolean;
  readonly label?: IsoInlineLabel;
}

export interface IsoRisingChild {
  readonly kind: "rising";
  readonly id?: string;
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly d: number;
  readonly h: number;
  readonly r?: number;
  readonly sink: number;
  readonly state: IsoState;
  readonly groove: boolean;
  readonly label?: IsoInlineLabel;
}

export interface IsoSolidChild {
  readonly kind: "box";
  readonly id?: string;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly w: number;
  readonly d: number;
  readonly h: number;
  readonly r?: number;
  readonly state: IsoState;
  readonly label?: IsoInlineLabel;
}

export type IsoEnclosureChild = IsoRisingChild | IsoSolidChild;

export interface IsoEnclosurePart {
  readonly kind: "enclosure";
  readonly id?: string;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly w: number;
  readonly d: number;
  readonly h: number;
  readonly wall: number;
  readonly floor: number;
  readonly state: IsoState;
  readonly detail?: IsoFaceDetail;
  readonly items: readonly IsoEnclosureChild[];
  readonly label?: IsoInlineLabel;
}

export interface IsoExtrudePart {
  readonly kind: "extrude";
  readonly id?: string;
  readonly points: readonly GroundPoint[];
  readonly z: number;
  readonly h: number;
  readonly state: IsoState;
  readonly label?: IsoInlineLabel;
}

export type IsoPart = IsoBoxPart | IsoCylinderPart | IsoEnclosurePart | IsoExtrudePart;

export interface IsoCable {
  readonly points?: readonly WorldPoint[];
  readonly from?: string;
  readonly to?: string;
  readonly z?: number;
  readonly state: IsoState;
}

export interface IsoLabelSpec {
  readonly target?: string;
  readonly anchor?: WorldPoint;
  readonly name: string;
  readonly value?: string;
  readonly side: IsoLabelSide;
  readonly placement: IsoLabelPlacement;
}

export type IsoWidth = number | "auto";

export interface IsoSpec {
  readonly title?: string;
  readonly width: IsoWidth;
  readonly pad: number;
  readonly parts: readonly IsoPart[];
  readonly cables: readonly IsoCable[];
  readonly labels: readonly IsoLabelSpec[];
}

// Resource limits keep YAML parsing and SVG emission bounded against accidental or adversarial specs.
// Typical rich engineering diagrams are 0.5-3 KB with 4-24 parts; limits provide 10x+ headroom.
const MAX_ISO_SOURCE_BYTES = 65_536;
const MAX_ISO_PARTS = 256;
const MAX_ISO_CABLES = 128;
const MAX_ISO_POLYLINE_POINTS = 128;
const MAX_ISO_LABELS = 64;
const MAX_ISO_STACK = 24;
const MAX_COORDINATE = 100_000;
const MIN_ISO_WIDTH = 120;
const MAX_ISO_WIDTH = 1_600;
// Auto-width constants are calibrated from 7 real diagrams (world spanX 134-459, spanY 94-210)
// and Silmaril's .engineering-card inner width (1000px minus 2 * 3.5rem padding = 888px).
const AUTO_ISO_TARGET_SCALE = 2;
const AUTO_ISO_MIN_WIDTH = 320;
const AUTO_ISO_MAX_WIDTH = 880;
const AUTO_ISO_MAX_GEOMETRY_HEIGHT = 420;
const COS30 = Math.sqrt(3) / 2;
const DEFAULT_ISO_PAD = 16;
const MAX_ISO_PAD = 120;
const TOP_LABEL_ROW_PX = 36;
const TOP_LABEL_PAD_PX = 8;
const SIDE_LABEL_COLUMN_PX = 176;
const MAX_SIDE_LABEL_COLUMN_PX = 320;
const MAX_ISO_CACHE_ENTRIES = 128;
const MAX_ISO_CACHE_BYTES = 2 * 1024 * 1024;
const ISO_SCOPE_SENTINEL = "__SILMARIL_ISO_SCOPE__";
const GRAPHEME_SEGMENTER = new Intl.Segmenter(undefined, { granularity: "grapheme" });

const ALLOWED_STATES = new Set<IsoState>(["normal", "on", "partial", "off"]);
const ALLOWED_FACE_SIDES = new Set<IsoFaceSide>(["front", "side", "both"]);
const ALLOWED_LABEL_SIDES = new Set<IsoLabelSide>(["auto", "start", "end"]);
const ALLOWED_LABEL_PLACEMENTS = new Set<IsoLabelPlacement>(["top", "side"]);

interface IsoCacheEntry {
  readonly template: string;
  readonly bytes: number;
}

const isoRenderCache = new Map<string, IsoCacheEntry>();
let isoCacheBytes = 0;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function hashFnv1a(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readOptionalString(value: unknown, field: string): string | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }
  if (typeof value !== "string" && typeof value !== "number") {
    throw new Error(`Field "${field}" must be a string.`);
  }
  const trimmed = String(value).trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function readNumber(value: unknown, field: string, fallback?: number): number {
  if (value === undefined || value === null) {
    if (fallback !== undefined) {
      return fallback;
    }
    throw new Error(`Missing required numeric field "${field}".`);
  }
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error(`Field "${field}" must be a finite number.`);
  }
  if (Math.abs(value) > MAX_COORDINATE) {
    throw new Error(`Field "${field}" exceeds allowed coordinate range.`);
  }
  return value;
}

function readPositive(value: unknown, field: string, fallback?: number): number {
  const num = readNumber(value, field, fallback);
  if (num <= 0) {
    throw new Error(`Field "${field}" must be greater than 0.`);
  }
  return num;
}

function readNonNegative(value: unknown, field: string, fallback?: number): number {
  const num = readNumber(value, field, fallback);
  if (num < 0) {
    throw new Error(`Field "${field}" must be 0 or greater.`);
  }
  return num;
}

function readState(value: unknown, field: string): IsoState {
  if (value === undefined || value === null) {
    return "normal";
  }
  if (typeof value !== "string") {
    throw new Error(`Field "${field}" must be one of: normal, on, partial, off.`);
  }
  const normalized = value.trim().toLowerCase() as IsoState;
  if (!ALLOWED_STATES.has(normalized)) {
    throw new Error(`Invalid state "${value}" in "${field}". Expected: normal, on, partial, off.`);
  }
  return normalized;
}

function readFaceSide(value: unknown, field: string): IsoFaceSide | undefined {
  if (value === undefined || value === null || value === false) {
    return undefined;
  }
  if (value === true) {
    return "front";
  }
  if (typeof value !== "string") {
    throw new Error(`Field "${field}" must be front, side, or both.`);
  }
  const normalized = value.trim().toLowerCase() as IsoFaceSide;
  if (!ALLOWED_FACE_SIDES.has(normalized)) {
    throw new Error(`Invalid face side "${value}" in "${field}". Expected: front, side, both.`);
  }
  return normalized;
}

function readFaceDetail(value: unknown, prefix: string): IsoFaceDetail | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }
  if (!isRecord(value)) {
    throw new Error(`Field "${prefix}.detail" must be an object.`);
  }
  let vents: IsoFaceSide | undefined;
  let ventCount: number | undefined;
  if (typeof value.vents === "number") {
    const count = Math.round(readPositive(value.vents, `${prefix}.detail.vents`));
    ventCount = Math.min(16, Math.max(1, count));
    vents = "front";
  } else {
    vents = readFaceSide(value.vents, `${prefix}.detail.vents`);
  }
  const panel = readFaceSide(value.panel, `${prefix}.detail.panel`);
  let light: "on" | "off" | undefined;
  if (value.light !== undefined && value.light !== null) {
    if (value.light === true || value.light === "on") {
      light = "on";
    } else if (value.light === false || value.light === "off") {
      light = "off";
    } else {
      throw new Error(`Field "${prefix}.detail.light" must be on or off.`);
    }
  }
  if (!vents && !panel && !light) {
    return undefined;
  }
  return { vents, ventCount, panel, light };
}

function readLabelSide(value: unknown, field: string): IsoLabelSide {
  if (value === undefined || value === null) {
    return "auto";
  }
  if (typeof value !== "string") {
    throw new Error(`Field "${field}" must be auto, start, or end.`);
  }
  const normalized = value.trim().toLowerCase() as IsoLabelSide;
  if (!ALLOWED_LABEL_SIDES.has(normalized)) {
    throw new Error(`Invalid label side "${value}" in "${field}". Expected: auto, start, end.`);
  }
  return normalized;
}

function readLabelPlacement(value: unknown, field: string, fallback: IsoLabelPlacement = "top"): IsoLabelPlacement {
  if (value === undefined || value === null) {
    return fallback;
  }
  if (typeof value !== "string") {
    throw new Error(`Field "${field}" must be top or side.`);
  }
  const normalized = value.trim().toLowerCase() as IsoLabelPlacement;
  if (!ALLOWED_LABEL_PLACEMENTS.has(normalized)) {
    throw new Error(`Invalid label placement "${value}" in "${field}". Expected: top, side.`);
  }
  return normalized;
}

function readInlineLabel(
  value: unknown,
  field: string,
  defaultPlacement: IsoLabelPlacement = "top",
): IsoInlineLabel | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }
  if (typeof value === "string" || typeof value === "number") {
    const name = String(value).trim();
    return name ? { name, side: "auto", placement: defaultPlacement } : undefined;
  }
  if (!isRecord(value)) {
    throw new Error(`Field "${field}" must be a string or an object with "name".`);
  }
  const name = readOptionalString(value.name ?? value.title, `${field}.name`);
  if (!name) {
    throw new Error(`Field "${field}.name" is required.`);
  }
  return {
    name,
    value: readOptionalString(value.value ?? value.subtitle, `${field}.value`),
    side: readLabelSide(value.side, `${field}.side`),
    placement: readLabelPlacement(value.placement, `${field}.placement`, defaultPlacement),
  };
}

function readGroundPoints(value: unknown, field: string): GroundPoint[] {
  if (!Array.isArray(value) || value.length < 3) {
    throw new Error(`Field "${field}" must be an array of at least 3 [x, y] points.`);
  }
  if (value.length > MAX_ISO_POLYLINE_POINTS) {
    throw new Error(`Field "${field}" exceeds maximum of ${MAX_ISO_POLYLINE_POINTS} points.`);
  }
  return value.map((entry, idx) => {
    if (!Array.isArray(entry) || entry.length < 2) {
      throw new Error(`Point ${idx} in "${field}" must be [x, y].`);
    }
    return [
      readNumber(entry[0], `${field}[${idx}][0]`),
      readNumber(entry[1], `${field}[${idx}][1]`),
    ] as const;
  });
}

function readWorldPoint(value: unknown, field: string): WorldPoint {
  if (!Array.isArray(value) || value.length < 2 || value.length > 3) {
    throw new Error(`Field "${field}" must be [x, y] or [x, y, z].`);
  }
  return [
    readNumber(value[0], `${field}[0]`),
    readNumber(value[1], `${field}[1]`),
    readNumber(value[2], `${field}[2]`, 0),
  ] as const;
}

function parseEnclosureChild(raw: unknown, prefix: string): IsoEnclosureChild {
  if (!isRecord(raw)) {
    throw new Error(`Item "${prefix}" must be an object.`);
  }
  const type = (readOptionalString(raw.type, `${prefix}.type`) ?? "rising").toLowerCase();
  const id = readOptionalString(raw.id, `${prefix}.id`);
  const state = readState(raw.state, `${prefix}.state`);
  const label = readInlineLabel(raw.label, `${prefix}.label`);
  const x = readNonNegative(raw.x, `${prefix}.x`, 0);
  const y = readNonNegative(raw.y, `${prefix}.y`, 0);
  const w = readPositive(raw.w, `${prefix}.w`);
  const d = readPositive(raw.d, `${prefix}.d`);
  const h = readPositive(raw.h, `${prefix}.h`);
  const r = raw.r !== undefined ? readNonNegative(raw.r, `${prefix}.r`) : undefined;

  if (type === "rising") {
    const defaultSink = state === "off" ? 1 : state === "partial" ? 0.5 : 0;
    const sinkRaw = readNumber(raw.sink, `${prefix}.sink`, defaultSink);
    const sink = Math.min(1, Math.max(0, sinkRaw));
    const groove = raw.groove === true;
    return { kind: "rising", id, x, y, w, d, h, r, sink, state, groove, label };
  }
  if (type === "box" || type === "slab") {
    const z = readNonNegative(raw.z, `${prefix}.z`, 0);
    return { kind: "box", id, x, y, z, w, d, h, r, state, label };
  }
  throw new Error(`Unsupported enclosure item type "${type}" at "${prefix}". Expected: rising or box.`);
}

function parsePart(raw: unknown, index: number): IsoPart {
  const prefix = `parts[${index}]`;
  if (!isRecord(raw)) {
    throw new Error(`Entry "${prefix}" must be an object.`);
  }
  const type = (readOptionalString(raw.type, `${prefix}.type`) ?? "box").toLowerCase();
  const id = readOptionalString(raw.id, `${prefix}.id`);
  const state = readState(raw.state, `${prefix}.state`);
  const label = readInlineLabel(raw.label, `${prefix}.label`);

  if (type === "box" || type === "slab") {
    return {
      kind: "box",
      id,
      x: readNumber(raw.x, `${prefix}.x`, 0),
      y: readNumber(raw.y, `${prefix}.y`, 0),
      z: readNumber(raw.z, `${prefix}.z`, 0),
      w: readPositive(raw.w, `${prefix}.w`),
      d: readPositive(raw.d, `${prefix}.d`),
      h: readPositive(raw.h, `${prefix}.h`),
      r: raw.r !== undefined ? readNonNegative(raw.r, `${prefix}.r`) : undefined,
      state,
      detail: readFaceDetail(raw.detail, prefix),
      label,
    };
  }

  if (type === "cylinder" || type === "disk" || type === "database") {
    const stack = Math.round(readPositive(raw.stack, `${prefix}.stack`, 1));
    if (stack > MAX_ISO_STACK) {
      throw new Error(`Field "${prefix}.stack" exceeds maximum of ${MAX_ISO_STACK}.`);
    }
    return {
      kind: "cylinder",
      id,
      x: readNumber(raw.x, `${prefix}.x`, 0),
      y: readNumber(raw.y, `${prefix}.y`, 0),
      z: readNumber(raw.z, `${prefix}.z`, 0),
      radius: readPositive(raw.radius ?? raw.r, `${prefix}.radius`),
      h: readPositive(raw.h, `${prefix}.h`),
      stack,
      gap: readNonNegative(raw.gap, `${prefix}.gap`, 3),
      state,
      ring: raw.ring === true,
      label,
    };
  }

  if (type === "enclosure" || type === "openbox" || type === "tray") {
    const w = readPositive(raw.w, `${prefix}.w`);
    const d = readPositive(raw.d, `${prefix}.d`);
    const h = readPositive(raw.h, `${prefix}.h`);
    const wall = readPositive(raw.wall, `${prefix}.wall`, 4);
    const floor = readNonNegative(raw.floor, `${prefix}.floor`, 4);
    if (wall * 2 >= w || wall * 2 >= d) {
      throw new Error(`Enclosure "${prefix}" wall thickness leaves no interior room.`);
    }
    if (floor >= h) {
      throw new Error(`Enclosure "${prefix}" floor must be less than height.`);
    }
    const rawItems = raw.children ?? raw.items ?? [];
    if (!Array.isArray(rawItems)) {
      throw new Error(`Field "${prefix}.children" must be a list.`);
    }
    const items = rawItems.map((item, childIdx) => parseEnclosureChild(item, `${prefix}.children[${childIdx}]`));
    return {
      kind: "enclosure",
      id,
      x: readNumber(raw.x, `${prefix}.x`, 0),
      y: readNumber(raw.y, `${prefix}.y`, 0),
      z: readNumber(raw.z, `${prefix}.z`, 0),
      w,
      d,
      h,
      wall,
      floor,
      state,
      detail: readFaceDetail(raw.detail, prefix),
      items,
      label,
    };
  }

  if (type === "extrude" || type === "polygon") {
    return {
      kind: "extrude",
      id,
      points: readGroundPoints(raw.points, `${prefix}.points`),
      z: readNumber(raw.z, `${prefix}.z`, 0),
      h: readPositive(raw.h, `${prefix}.h`),
      state,
      label,
    };
  }

  throw new Error(`Unsupported part type "${type}" at "${prefix}". Expected: box, cylinder, enclosure, or extrude.`);
}

function parseLayersShorthand(raw: unknown, root: Record<string, unknown>): IsoBoxPart[] {
  let config: Record<string, unknown>;
  let rawItems: unknown;
  if (Array.isArray(raw)) {
    config = root;
    rawItems = raw;
  } else if (isRecord(raw)) {
    config = raw;
    rawItems = raw.items;
  } else {
    throw new Error('Field "layers" must be a list or an object with an "items" list.');
  }
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new Error('Field "layers" must contain at least one layer.');
  }
  const baseX = readNumber(config.x, "layers.x", 0);
  const baseY = readNumber(config.y, "layers.y", 0);
  const baseZ = readNumber(config.z, "layers.z", 0);
  const defaultW = readPositive(config.w, "layers.w", 130);
  const defaultD = readPositive(config.d, "layers.d", 85);
  const defaultH = readPositive(config.h, "layers.h", 10);
  const defaultR = config.r !== undefined ? readNonNegative(config.r, "layers.r") : 3;
  const gap = readNonNegative(config.gap, "layers.gap", 14);

  const layers: IsoBoxPart[] = [];
  let currentZ = baseZ;

  for (let i = 0; i < rawItems.length; i += 1) {
    const entry = rawItems[i];
    const prefix = `layers.items[${i}]`;
    if (typeof entry === "string") {
      layers.push({
        kind: "box",
        id: `layer-${i}`,
        x: baseX,
        y: baseY,
        z: currentZ,
        w: defaultW,
        d: defaultD,
        h: defaultH,
        r: defaultR,
        state: "normal",
        label: { name: entry.trim(), side: "start", placement: "side" },
      });
      currentZ += defaultH + gap;
      continue;
    }
    if (!isRecord(entry)) {
      throw new Error(`Entry "${prefix}" must be a string or an object.`);
    }
    const w = readPositive(entry.w, `${prefix}.w`, defaultW);
    const d = readPositive(entry.d, `${prefix}.d`, defaultD);
    const h = readPositive(entry.h, `${prefix}.h`, defaultH);
    const r = entry.r !== undefined ? readNonNegative(entry.r, `${prefix}.r`) : defaultR;
    // Center narrower layers on the base footprint automatically.
    const x = entry.x !== undefined ? readNumber(entry.x, `${prefix}.x`) : baseX + (defaultW - w) * 0.5;
    const y = entry.y !== undefined ? readNumber(entry.y, `${prefix}.y`) : baseY + (defaultD - d) * 0.5;
    // Check object-valued `label` before reading string shorthand so `{ label: { name, value } }` works cleanly.
    let inlineLabel: IsoInlineLabel | undefined;
    if (isRecord(entry.label)) {
      inlineLabel = readInlineLabel(entry.label, `${prefix}.label`, "side");
    } else {
      const name = readOptionalString(entry.label ?? entry.name, `${prefix}.label`);
      const value = readOptionalString(entry.value ?? entry.subtitle, `${prefix}.value`);
      if (name) {
        inlineLabel = { name, value, side: "start", placement: "side" };
      }
    }

    layers.push({
      kind: "box",
      id: readOptionalString(entry.id, `${prefix}.id`) ?? `layer-${i}`,
      x,
      y,
      z: currentZ,
      w,
      d,
      h,
      r,
      state: readState(entry.state, `${prefix}.state`),
      detail: readFaceDetail(entry.detail, prefix),
      label: inlineLabel,
    });
    currentZ += h + gap;
  }

  return layers;
}

function parseCable(raw: unknown, index: number): IsoCable {
  const prefix = `cables[${index}]`;
  if (!isRecord(raw)) {
    throw new Error(`Entry "${prefix}" must be an object.`);
  }
  const state = readState(raw.state, `${prefix}.state`);
  const from = readOptionalString(raw.from, `${prefix}.from`);
  const to = readOptionalString(raw.to, `${prefix}.to`);
  if (raw.points !== undefined) {
    if (!Array.isArray(raw.points) || raw.points.length < 2) {
      throw new Error(`Field "${prefix}.points" must contain at least 2 points.`);
    }
    if (raw.points.length > MAX_ISO_POLYLINE_POINTS) {
      throw new Error(`Field "${prefix}.points" exceeds maximum of ${MAX_ISO_POLYLINE_POINTS} points.`);
    }
    const points = raw.points.map((pt, ptIdx) => readWorldPoint(pt, `${prefix}.points[${ptIdx}]`));
    return { points, state };
  }
  if (from && to) {
    const z = raw.z !== undefined ? readNumber(raw.z, `${prefix}.z`) : undefined;
    return { from, to, z, state };
  }
  throw new Error(`Cable "${prefix}" must specify either "points" or both "from" and "to".`);
}

function parseLabel(raw: unknown, index: number): IsoLabelSpec {
  const prefix = `labels[${index}]`;
  if (!isRecord(raw)) {
    throw new Error(`Entry "${prefix}" must be an object.`);
  }
  const name = readOptionalString(raw.name ?? raw.title, `${prefix}.name`);
  if (!name) {
    throw new Error(`Label "${prefix}" requires a "name".`);
  }
  const target = readOptionalString(raw.target, `${prefix}.target`);
  const anchor = raw.anchor !== undefined ? readWorldPoint(raw.anchor, `${prefix}.anchor`) : undefined;
  if (!target && !anchor) {
    throw new Error(`Label "${prefix}" must specify either "target" or "anchor".`);
  }
  return {
    target,
    anchor,
    name,
    value: readOptionalString(raw.value ?? raw.subtitle, `${prefix}.value`),
    side: readLabelSide(raw.side, `${prefix}.side`),
    placement: readLabelPlacement(raw.placement, `${prefix}.placement`, "top"),
  };
}

/**
 * Parses and strictly validates a declarative YAML/JSON `iso` diagram block.
 */
export function parseIsoSpec(source: string): IsoSpec {
  const trimmed = source.trim();
  if (!trimmed) {
    throw new Error("Isometric block is empty.");
  }
  if (Buffer.byteLength(trimmed, "utf8") > MAX_ISO_SOURCE_BYTES) {
    throw new Error(`Isometric block exceeds maximum size of ${MAX_ISO_SOURCE_BYTES} bytes.`);
  }

  const parsed = parseYaml(trimmed);
  if (!isRecord(parsed)) {
    throw new Error("Isometric block must be a YAML or JSON object.");
  }

  const title = readOptionalString(parsed.title, "title");
  let width: IsoWidth;
  if (parsed.width === undefined || parsed.width === null) {
    width = "auto";
  } else if (typeof parsed.width === "string") {
    if (parsed.width.trim().toLowerCase() !== "auto") {
      throw new Error('Field "width" must be a positive number or "auto".');
    }
    width = "auto";
  } else {
    const rawWidth = readPositive(parsed.width, "width");
    width = Math.min(MAX_ISO_WIDTH, Math.max(MIN_ISO_WIDTH, Math.round(rawWidth)));
  }
  const rawPad = readNonNegative(parsed.pad, "pad", DEFAULT_ISO_PAD);
  const pad = Math.min(MAX_ISO_PAD, Math.round(rawPad));

  const parts: IsoPart[] = [];
  if (parsed.layers !== undefined) {
    parts.push(...parseLayersShorthand(parsed.layers, parsed));
  }
  if (parsed.parts !== undefined) {
    if (!Array.isArray(parsed.parts)) {
      throw new Error('Field "parts" must be a list.');
    }
    for (let i = 0; i < parsed.parts.length; i += 1) {
      parts.push(parsePart(parsed.parts[i], i));
    }
  }

  if (parts.length === 0) {
    throw new Error('Isometric block requires at least one entry in "parts" or "layers".');
  }

  // Count expanded solids against MAX_ISO_PARTS so nested enclosures or cylinder stacks cannot bypass caps.
  let expandedCount = 0;
  for (let i = 0; i < parts.length; i += 1) {
    const part = parts[i];
    if (part.kind === "cylinder") {
      expandedCount += part.stack;
    } else if (part.kind === "enclosure") {
      expandedCount += 1 + part.items.length;
    } else {
      expandedCount += 1;
    }
    if (expandedCount > MAX_ISO_PARTS) {
      throw new Error(`Isometric diagram exceeds maximum of ${MAX_ISO_PARTS} rendered solids.`);
    }
  }

  const cables: IsoCable[] = [];
  if (parsed.cables !== undefined) {
    if (!Array.isArray(parsed.cables)) {
      throw new Error('Field "cables" must be a list.');
    }
    if (parsed.cables.length > MAX_ISO_CABLES) {
      throw new Error(`Isometric diagram exceeds maximum of ${MAX_ISO_CABLES} cables.`);
    }
    for (let i = 0; i < parsed.cables.length; i += 1) {
      cables.push(parseCable(parsed.cables[i], i));
    }
  }

  const labels: IsoLabelSpec[] = [];
  if (parsed.labels !== undefined) {
    if (!Array.isArray(parsed.labels)) {
      throw new Error('Field "labels" must be a list.');
    }
    for (let i = 0; i < parsed.labels.length; i += 1) {
      labels.push(parseLabel(parsed.labels[i], i));
    }
  }

  // Check total label count (inline + explicit) against MAX_ISO_LABELS.
  let totalLabels = labels.length;
  for (const part of parts) {
    if (part.label) {
      totalLabels += 1;
    }
    if (part.kind === "enclosure") {
      for (const child of part.items) {
        if (child.label) {
          totalLabels += 1;
        }
      }
    }
  }
  if (totalLabels > MAX_ISO_LABELS) {
    throw new Error(`Isometric diagram exceeds maximum of ${MAX_ISO_LABELS} labels.`);
  }

  return { title, width, pad, parts, cables, labels };
}

function extrudeBounds(part: IsoExtrudePart): IsoBox {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < part.points.length; i += 1) {
    const [px, py] = part.points[i];
    if (px < minX) {
      minX = px;
    }
    if (px > maxX) {
      maxX = px;
    }
    if (py < minY) {
      minY = py;
    }
    if (py > maxY) {
      maxY = py;
    }
  }
  return {
    x: minX,
    y: minY,
    z: part.z,
    w: Math.max(1, maxX - minX),
    d: Math.max(1, maxY - minY),
    h: part.h,
  };
}

function partBounds(part: IsoPart): IsoBox {
  if (part.kind === "box" || part.kind === "enclosure") {
    return { x: part.x, y: part.y, z: part.z, w: part.w, d: part.d, h: part.h };
  }
  if (part.kind === "cylinder") {
    const totalH = part.stack * part.h + (part.stack - 1) * part.gap;
    return {
      x: part.x - part.radius,
      y: part.y - part.radius,
      z: part.z,
      w: 2 * part.radius,
      d: 2 * part.radius,
      h: totalH,
    };
  }
  return extrudeBounds(part);
}

function paintFaces(faces: IsoFaces, extra = ""): string {
  return `<path class="left" d="${faces.left}"/><path class="right" d="${faces.right}"/><path class="edges" d="${faces.edges}"/><path class="top" d="${faces.top}"/>${extra}`;
}

function wrapStateGroup(state: IsoState, body: string): string {
  if (state === "normal") {
    return `<g>${body}</g>`;
  }
  return `<g class="${state}">${body}</g>`;
}

function renderBoxFaceDetail(k: IsoProjection, box: IsoBox, detail: IsoFaceDetail): string {
  let etch = "";
  let extra = "";
  const { x, y, z, w, d, h } = box;
  const frontY = y + d;
  const sideX = x + w;
  const zLow = z + Math.min(h * 0.25, Math.max(2, h * 0.28));
  const zHigh = z + Math.max(h * 0.75, h - Math.max(2, h * 0.28));

  const frontRect = (x0: number, x1: number, za: number, zb: number): string =>
    k.face([
      [x0, frontY, zb],
      [x1, frontY, zb],
      [x1, frontY, za],
      [x0, frontY, za],
    ]);

  const sideRect = (y0: number, y1: number, za: number, zb: number): string =>
    k.face([
      [sideX, y0, zb],
      [sideX, y1, zb],
      [sideX, y1, za],
      [sideX, y0, za],
    ]);

  const hasFrontVents = (detail.vents === "front" || detail.vents === "both") && w >= 28 && h >= 10;
  const frontVentStartX = x + Math.round(w * 0.45);
  if (hasFrontVents) {
    const endX = x + w - 8;
    if (detail.ventCount && endX > frontVentStartX) {
      const count = detail.ventCount;
      const step = count > 1 ? (endX - frontVentStartX) / (count - 1) : 0;
      for (let i = 0; i < count; i += 1) {
        const vx = frontVentStartX + i * step;
        etch += k.seg(k.iso(vx, frontY, zLow), k.iso(vx, frontY, zHigh));
      }
    } else {
      const step = Math.max(4, Math.round((endX - frontVentStartX) / Math.min(14, Math.max(4, Math.floor((endX - frontVentStartX) / 5)))));
      for (let vx = frontVentStartX; vx <= endX; vx += step) {
        etch += k.seg(k.iso(vx, frontY, zLow), k.iso(vx, frontY, zHigh));
      }
    }
  }
  const hasSideVents = (detail.vents === "side" || detail.vents === "both") && d >= 36 && h >= 10;
  const sideVentStartY = y + Math.round(d * 0.45);
  if (hasSideVents) {
    const endY = y + d - 8;
    const step = Math.max(4, Math.round((endY - sideVentStartY) / Math.min(14, Math.max(4, Math.floor((endY - sideVentStartY) / 5)))));
    for (let vy = sideVentStartY; vy <= endY; vy += step) {
      etch += k.seg(k.iso(sideX, vy, zLow), k.iso(sideX, vy, zHigh));
    }
  }

  const hasLight = Boolean(detail.light && w >= 16 && h >= 8);
  const lightX0 = x + Math.min(10, Math.max(4, Math.round(w * 0.06)));
  const lightSize = Math.min(4, Math.max(2.5, Math.round(h * 0.2)));
  if (hasLight) {
    const lz0 = z + (h - lightSize) * 0.5;
    const lightClass = detail.light === "on" ? "light" : "light-off";
    extra += `<path class="${lightClass}" d="${frontRect(lightX0, lightX0 + lightSize, lz0, lz0 + lightSize)}"/>`;
  }

  // Size front and side panels to fill the available slot clear of any status light and vent bank.
  if (detail.panel === "front" || detail.panel === "both") {
    if (w >= 26 && h >= 10) {
      const insetX = Math.min(14, Math.max(6, Math.round(w * 0.1)));
      const px0 = hasLight ? Math.max(x + insetX, Math.ceil(lightX0 + lightSize + 4)) : x + insetX;
      const px1 = hasFrontVents ? frontVentStartX - 5 : x + w - insetX;
      if (px1 >= px0 + 6) {
        etch += frontRect(px0, px1, zLow, zHigh);
      }
    }
  }
  if (detail.panel === "side" || detail.panel === "both") {
    if (d >= 26 && h >= 10) {
      const insetY = Math.min(14, Math.max(6, Math.round(d * 0.1)));
      const py0 = y + insetY;
      const py1 = hasSideVents ? sideVentStartY - 5 : y + d - insetY;
      if (py1 >= py0 + 6) {
        etch += sideRect(py0, py1, zLow, zHigh);
      }
    }
  }

  return `${etch ? `<path class="etch" d="${etch}"/>` : ""}${extra}`;
}

interface ResolvedLabel {
  readonly anchor: WorldPoint;
  readonly name: string;
  readonly value?: string;
  readonly side: IsoLabelSide;
  readonly placement: IsoLabelPlacement;
}

/**
 * Renders a parsed isometric spec to a compact, deterministic, theme-aware `<svg class="iso">`.
 */
export function renderIsoSvg(spec: IsoSpec, scopeId = "iso"): string {
  const boundsById = new Map<string, IsoBox>();
  const fitBoxes: IsoBox[] = [];
  interface SolidFootprint {
    readonly id?: string;
    readonly bounds: IsoBox;
    readonly childIds: ReadonlySet<string>;
  }
  const solidFootprints: SolidFootprint[] = [];

  for (let i = 0; i < spec.parts.length; i += 1) {
    const part = spec.parts[i];
    const bounds = partBounds(part);
    fitBoxes.push(bounds);
    if (part.id) {
      boundsById.set(part.id, bounds);
    }
    const childIds = new Set<string>();
    if (part.kind === "enclosure") {
      const ix = part.x + part.wall;
      const iy = part.y + part.wall;
      const iz = part.z + part.floor;
      for (let j = 0; j < part.items.length; j += 1) {
        const child = part.items[j];
        const childZ = child.kind === "rising" ? iz : iz + child.z;
        const effectiveH = child.kind === "rising" ? child.h * (1 - child.sink) : child.h;
        const childBounds: IsoBox = {
          x: ix + child.x,
          y: iy + child.y,
          z: childZ,
          w: child.w,
          d: child.d,
          h: Math.max(1, effectiveH),
        };
        // Include raised envelope in fitBoxes so rising items never clip the top of the viewBox.
        fitBoxes.push({ ...childBounds, h: child.h });
        if (child.id) {
          boundsById.set(child.id, childBounds);
          childIds.add(child.id);
        }
      }
    }
    solidFootprints.push({ id: part.id, bounds, childIds });
  }

  // Collect all labels (inline on parts/enclosure items + standalone labels) to compute layout margins.
  const resolvedLabels: ResolvedLabel[] = [];
  const pushInlineLabel = (bounds: IsoBox, inline: IsoInlineLabel): void => {
    const placement = inline.placement ?? "top";
    const anchor: WorldPoint = placement === "side"
      ? [bounds.x + bounds.w, bounds.y + bounds.d * 0.5, bounds.z + bounds.h * 0.5]
      : [bounds.x + bounds.w * 0.5, bounds.y + bounds.d * 0.5, bounds.z + bounds.h];
    resolvedLabels.push({
      anchor,
      name: inline.name,
      value: inline.value,
      side: inline.side ?? "auto",
      placement,
    });
  };

  for (const part of spec.parts) {
    if (part.label) {
      pushInlineLabel(partBounds(part), part.label);
    }
    if (part.kind === "enclosure") {
      const ix = part.x + part.wall;
      const iy = part.y + part.wall;
      const iz = part.z + part.floor;
      for (const child of part.items) {
        if (child.label) {
          const childZ = child.kind === "rising" ? iz : iz + child.z;
          const effH = child.kind === "rising" ? child.h * (1 - child.sink) : child.h;
          pushInlineLabel(
            { x: ix + child.x, y: iy + child.y, z: childZ, w: child.w, d: child.d, h: effH },
            child.label,
          );
        }
      }
    }
  }

  for (const label of spec.labels) {
    let anchor: WorldPoint;
    if (label.anchor) {
      anchor = label.anchor;
    } else {
      const targetBox = boundsById.get(label.target ?? "");
      if (!targetBox) {
        throw new Error(`Label "${label.name}" references unknown target id "${label.target ?? ""}".`);
      }
      anchor = label.placement === "side"
        ? [targetBox.x + targetBox.w, targetBox.y + targetBox.d * 0.5, targetBox.z + targetBox.h * 0.5]
        : [targetBox.x + targetBox.w * 0.5, targetBox.y + targetBox.d * 0.5, targetBox.z + targetBox.h];
    }
    resolvedLabels.push({
      anchor,
      name: label.name,
      value: label.value,
      side: label.side,
      placement: label.placement,
    });
  }

  // Include explicit cable waypoints and all label anchors in fitBoxes so nothing outside solid bounds clips.
  interface ResolvedCable {
    readonly points: readonly WorldPoint[];
    readonly state: IsoState;
  }
  const sideLabelRays = resolvedLabels
    .filter((label) => label.placement === "side")
    .map((label) => {
      const [lx, ly, lz] = label.anchor;
      return {
        sx: (lx - ly) * COS30,
        sy: (lx + ly) * 0.5 - lz,
      };
    });

  const pointInsideBox2D = (px: number, py: number, box: IsoBox): boolean =>
    px >= box.x - 0.5 && px <= box.x + box.w + 0.5 && py >= box.y - 0.5 && py <= box.y + box.d + 0.5;

  const orthoSegmentHitsBox = (
    a: WorldPoint,
    b: WorldPoint,
    box: IsoBox,
  ): boolean => {
    const z = (a[2] + b[2]) * 0.5;
    if (box.z > z + 1 || box.z + box.h <= z - 1) {
      return false;
    }
    const ox0 = box.x - 1;
    const ox1 = box.x + box.w + 1;
    const oy0 = box.y - 1;
    const oy1 = box.y + box.d + 1;
    if (Math.abs(a[1] - b[1]) < 0.5) {
      return a[1] >= oy0 && a[1] <= oy1
        && Math.max(a[0], b[0]) >= ox0 && Math.min(a[0], b[0]) <= ox1;
    }
    if (Math.abs(a[0] - b[0]) < 0.5) {
      return a[0] >= ox0 && a[0] <= ox1
        && Math.max(a[1], b[1]) >= oy0 && Math.min(a[1], b[1]) <= oy1;
    }
    return false;
  };

  const segmentsCollinearOverlap = (
    a0: WorldPoint,
    a1: WorldPoint,
    b0: WorldPoint,
    b1: WorldPoint,
  ): boolean => {
    if (Math.abs(a0[2] - b0[2]) >= 1) {
      return false;
    }
    const aHoriz = Math.abs(a0[1] - a1[1]) < 0.5;
    const bHoriz = Math.abs(b0[1] - b1[1]) < 0.5;
    if (aHoriz && bHoriz && Math.abs(a0[1] - b0[1]) < 1) {
      const overlap = Math.min(Math.max(a0[0], a1[0]), Math.max(b0[0], b1[0]))
        - Math.max(Math.min(a0[0], a1[0]), Math.min(b0[0], b1[0]));
      return overlap > 1;
    }
    const aVert = Math.abs(a0[0] - a1[0]) < 0.5;
    const bVert = Math.abs(b0[0] - b1[0]) < 0.5;
    if (aVert && bVert && Math.abs(a0[0] - b0[0]) < 1) {
      const overlap = Math.min(Math.max(a0[1], a1[1]), Math.max(b0[1], b1[1]))
        - Math.max(Math.min(a0[1], a1[1]), Math.min(b0[1], b1[1]));
      return overlap > 1;
    }
    return false;
  };

  const orthoSegmentsCross = (
    a0: WorldPoint,
    a1: WorldPoint,
    b0: WorldPoint,
    b1: WorldPoint,
  ): boolean => {
    const aHoriz = Math.abs(a0[1] - a1[1]) < 0.5;
    const bVert = Math.abs(b0[0] - b1[0]) < 0.5;
    if (aHoriz && bVert) {
      const y = a0[1];
      const x = b0[0];
      return x > Math.min(a0[0], a1[0]) + 1 && x < Math.max(a0[0], a1[0]) - 1
        && y > Math.min(b0[1], b1[1]) + 1 && y < Math.max(b0[1], b1[1]) - 1;
    }
    const aVert = Math.abs(a0[0] - a1[0]) < 0.5;
    const bHoriz = Math.abs(b0[1] - b1[1]) < 0.5;
    if (aVert && bHoriz) {
      const x = a0[0];
      const y = b0[1];
      return x > Math.min(b0[0], b1[0]) + 1 && x < Math.max(b0[0], b1[0]) - 1
        && y > Math.min(a0[1], a1[1]) + 1 && y < Math.max(a0[1], a1[1]) - 1;
    }
    return false;
  };

  const segmentCrossesSideRay = (
    a: WorldPoint,
    b: WorldPoint,
    fromBox: IsoBox,
    toBox: IsoBox,
    ray: { readonly sx: number; readonly sy: number },
  ): boolean => {
    const asx = (a[0] - a[1]) * COS30;
    const asy = (a[0] + a[1]) * 0.5 - a[2];
    const bsx = (b[0] - b[1]) * COS30;
    const bsy = (b[0] + b[1]) * 0.5 - b[2];
    if (!(Math.min(asy, bsy) < ray.sy && Math.max(asy, bsy) > ray.sy)) {
      return false;
    }
    const t = (ray.sy - asy) / (bsy - asy);
    const ix = asx + t * (bsx - asx);
    if (ix <= ray.sx + 0.5) {
      return false;
    }
    // Cables paint beneath endpoint solids, so intersections inside endpoints are hidden.
    const wx = a[0] + t * (b[0] - a[0]);
    const wy = a[1] + t * (b[1] - a[1]);
    return !pointInsideBox2D(wx, wy, fromBox) && !pointInsideBox2D(wx, wy, toBox);
  };

  const resolvedCables: ResolvedCable[] = [];
  for (let i = 0; i < spec.cables.length; i += 1) {
    const cable = spec.cables[i];
    let worldPts: WorldPoint[];
    if (cable.points) {
      worldPts = [...cable.points];
    } else {
      const fromId = cable.from ?? "";
      const toId = cable.to ?? "";
      const fromBox = boundsById.get(fromId);
      const toBox = boundsById.get(toId);
      if (!fromBox) {
        throw new Error(`Cable references unknown "from" id "${fromId}".`);
      }
      if (!toBox) {
        throw new Error(`Cable references unknown "to" id "${toId}".`);
      }
      const z = cable.z ?? Math.min(fromBox.z, toBox.z);
      const ax = fromBox.x + fromBox.w * 0.5;
      const ay = fromBox.y + fromBox.d * 0.5;
      const bx = toBox.x + toBox.w * 0.5;
      const by = toBox.y + toBox.d * 0.5;

      const obstacles: IsoBox[] = [];
      for (let f = 0; f < solidFootprints.length; f += 1) {
        const fp = solidFootprints[f];
        if (
          fp.id === fromId
          || fp.id === toId
          || fp.childIds.has(fromId)
          || fp.childIds.has(toId)
        ) {
          continue;
        }
        obstacles.push(fp.bounds);
      }

      const scoreCandidate = (pts: readonly WorldPoint[], basePenalty: number): number => {
        let score = basePenalty;
        for (let s = 0; s < pts.length - 1; s += 1) {
          const p0 = pts[s];
          const p1 = pts[s + 1];
          for (let o = 0; o < obstacles.length; o += 1) {
            if (orthoSegmentHitsBox(p0, p1, obstacles[o])) {
              score += 1_000;
            }
          }
          for (let prev = 0; prev < resolvedCables.length; prev += 1) {
            const prevPts = resolvedCables[prev].points;
            for (let ps = 0; ps < prevPts.length - 1; ps += 1) {
              if (segmentsCollinearOverlap(p0, p1, prevPts[ps], prevPts[ps + 1])) {
                score += 200;
              } else if (orthoSegmentsCross(p0, p1, prevPts[ps], prevPts[ps + 1])) {
                score += 20;
              }
            }
          }
          for (let r = 0; r < sideLabelRays.length; r += 1) {
            if (segmentCrossesSideRay(p0, p1, fromBox, toBox, sideLabelRays[r])) {
              score += 50;
            }
          }
        }
        return score;
      };

      const candidates: Array<{ pts: WorldPoint[]; basePenalty: number }> = [];
      if (Math.abs(bx - ax) < 1 || Math.abs(by - ay) < 1) {
        candidates.push({ pts: [[ax, ay, z], [bx, by, z]], basePenalty: 0 });
      } else {
        candidates.push(
          { pts: [[ax, ay, z], [bx, ay, z], [bx, by, z]], basePenalty: 0 },
          { pts: [[ax, ay, z], [ax, by, z], [bx, by, z]], basePenalty: 1 },
        );
      }

      let bestPts = candidates[0].pts;
      let bestScore = scoreCandidate(bestPts, candidates[0].basePenalty);
      for (let c = 1; c < candidates.length; c += 1) {
        const sc = scoreCandidate(candidates[c].pts, candidates[c].basePenalty);
        if (sc < bestScore) {
          bestScore = sc;
          bestPts = candidates[c].pts;
        }
      }

      // If all direct/L-routes pierce an intermediate solid, try orthogonal detours around blocking boxes.
      if (bestScore >= 1_000) {
        const detourXs = new Set<number>([Math.round((ax + bx) * 0.5)]);
        const detourYs = new Set<number>([Math.round((ay + by) * 0.5)]);
        for (let o = 0; o < obstacles.length; o += 1) {
          const obs = obstacles[o];
          detourXs.add(obs.x - 10);
          detourXs.add(obs.x + obs.w + 10);
          detourYs.add(obs.y - 10);
          detourYs.add(obs.y + obs.d + 10);
        }
        for (const mx of detourXs) {
          const pts: WorldPoint[] = [[ax, ay, z], [mx, ay, z], [mx, by, z], [bx, by, z]];
          const lengthPenalty = (Math.abs(mx - ax) + Math.abs(bx - mx)) * 0.01;
          const sc = scoreCandidate(pts, 5 + lengthPenalty);
          if (sc < bestScore) {
            bestScore = sc;
            bestPts = pts;
          }
        }
        for (const my of detourYs) {
          const pts: WorldPoint[] = [[ax, ay, z], [ax, my, z], [bx, my, z], [bx, by, z]];
          const lengthPenalty = (Math.abs(my - ay) + Math.abs(by - my)) * 0.01;
          const sc = scoreCandidate(pts, 5 + lengthPenalty);
          if (sc < bestScore) {
            bestScore = sc;
            bestPts = pts;
          }
        }
      }

      worldPts = bestPts;
    }
    for (let p = 0; p < worldPts.length; p += 1) {
      const [wx, wy, wz] = worldPts[p];
      fitBoxes.push({ x: wx, y: wy, z: wz, w: 0, d: 0, h: 0 });
    }
    resolvedCables.push({ points: worldPts, state: cable.state });
  }
  for (let i = 0; i < resolvedLabels.length; i += 1) {
    const [ax, ay, az] = resolvedLabels[i].anchor;
    fitBoxes.push({ x: ax, y: ay, z: az, w: 0, d: 0, h: 0 });
  }

  const segmentGraphemes = (text: string): string[] => {
    const out: string[] = [];
    for (const seg of GRAPHEME_SEGMENTER.segment(text)) {
      out.push(seg.segment);
    }
    return out;
  };

  // Conservative per-grapheme width model calibrated against 12px medium sans / 11px mono.
  // Multi-codepoint graphemes (such as unsupported ZWJ emoji sequences) count every visible
  // base glyph so fallback rendering without a ligature still wraps within the line budget.
  const measureSingleCodePointWidth = (code: number, ch: string): number => {
    if (code > 0x7e) {
      return code >= 0x1100 ? 14 : 9.5;
    }
    if (
      ch === "W" || ch === "M" || ch === "w" || ch === "m"
      || ch === "@" || ch === "%" || ch === "#" || ch === "&"
    ) {
      return 12;
    }
    if (
      ch === "i" || ch === "I" || ch === "l" || ch === "j"
      || ch === "f" || ch === "t" || ch === "r" || ch === " "
      || ch === "." || ch === "," || ch === ":" || ch === ";"
      || ch === "!" || ch === "|" || ch === "'" || ch === "\""
    ) {
      return 5.5;
    }
    if (code >= 0x41 && code <= 0x5a) {
      return 9.2;
    }
    return 7.6;
  };

  const measureGraphemeWidth = (grapheme: string): number => {
    if (grapheme.length === 1) {
      return measureSingleCodePointWidth(grapheme.charCodeAt(0), grapheme);
    }
    let width = 0;
    let visibleBaseCount = 0;
    for (const ch of grapheme) {
      const cp = ch.codePointAt(0) ?? 0;
      // Ignore ZWJ, variation selectors, combining diacritics, and Fitzpatrick skin-tone modifiers.
      if (
        cp === 0x200d
        || cp === 0xfe0e
        || cp === 0xfe0f
        || (cp >= 0x0300 && cp <= 0x036f)
        || (cp >= 0x1ab0 && cp <= 0x1aff)
        || (cp >= 0x1dc0 && cp <= 0x1dff)
        || (cp >= 0x20d0 && cp <= 0x20ff)
        || (cp >= 0xfe20 && cp <= 0xfe2f)
        || (cp >= 0x1f3fb && cp <= 0x1f3ff)
      ) {
        continue;
      }
      visibleBaseCount += 1;
      width += cp > 0xffff ? 14 : measureSingleCodePointWidth(cp, ch);
    }
    return visibleBaseCount > 0 ? width : 14;
  };

  const measureTextWidth = (text: string): number => {
    let width = 0;
    for (const seg of GRAPHEME_SEGMENTER.segment(text)) {
      width += measureGraphemeWidth(seg.segment);
    }
    return Math.ceil(width);
  };

  const wrapLabelLines = (text: string, maxWidthPx: number): string[] => {
    const budget = Math.max(24, maxWidthPx);
    if (measureTextWidth(text) <= budget) {
      return [text];
    }
    const words = text.trim().split(/\s+/);
    const lines: string[] = [];
    let current = "";
    let currentWidth = 0;
    const spaceWidth = measureGraphemeWidth(" ");

    const pushWord = (word: string): void => {
      const wordWidth = measureTextWidth(word);
      if (wordWidth <= budget) {
        if (current.length === 0) {
          current = word;
          currentWidth = wordWidth;
        } else if (currentWidth + spaceWidth + wordWidth <= budget) {
          current = `${current} ${word}`;
          currentWidth += spaceWidth + wordWidth;
        } else {
          lines.push(current);
          current = word;
          currentWidth = wordWidth;
        }
        return;
      }
      if (current.length > 0) {
        lines.push(current);
        current = "";
        currentWidth = 0;
      }
      // Split oversized tokens strictly on grapheme boundaries so emoji/combining marks stay intact.
      const graphemes = segmentGraphemes(word);
      for (let idx = 0; idx < graphemes.length; idx += 1) {
        const g = graphemes[idx];
        const gw = measureGraphemeWidth(g);
        if (current.length > 0 && currentWidth + gw > budget) {
          lines.push(current);
          current = g;
          currentWidth = gw;
        } else {
          current += g;
          currentWidth += gw;
        }
      }
    };

    for (let i = 0; i < words.length; i += 1) {
      pushWord(words[i]);
    }
    if (current.length > 0) {
      lines.push(current);
    }
    return lines.length > 0 ? lines : [text];
  };

  const estimateLabelWidth = (label: ResolvedLabel): number => (
    Math.max(measureTextWidth(label.name), label.value ? measureTextWidth(label.value) : 0) + 8
  );

  let maxSideLabelWidth = 0;
  for (let i = 0; i < resolvedLabels.length; i += 1) {
    const label = resolvedLabels[i];
    if (label.placement === "side") {
      const est = estimateLabelWidth(label);
      if (est > maxSideLabelWidth) {
        maxSideLabelWidth = est;
      }
    }
  }

  const hasSideLabels = maxSideLabelWidth > 0;
  const sideMargin = hasSideLabels
    ? Math.min(MAX_SIDE_LABEL_COLUMN_PX, Math.max(SIDE_LABEL_COLUMN_PX, maxSideLabelWidth + 32))
    : 0;
  let geometryWidth: number;
  if (spec.width === "auto") {
    let sxMin = Infinity;
    let sxMax = -Infinity;
    let syMin = Infinity;
    let syMax = -Infinity;
    for (let i = 0; i < fitBoxes.length; i += 1) {
      const b = fitBoxes[i];
      const x0 = b.x;
      const y0 = b.y;
      const z0 = b.z;
      const x1 = x0 + b.w;
      const y1 = y0 + b.d;
      const z1 = z0 + b.h;
      const minX = (x0 - y1) * COS30;
      const maxX = (x1 - y0) * COS30;
      const minY = (x0 + y0) * 0.5 - z1;
      const maxY = (x1 + y1) * 0.5 - z0;
      if (minX < sxMin) {
        sxMin = minX;
      }
      if (maxX > sxMax) {
        sxMax = maxX;
      }
      if (minY < syMin) {
        syMin = minY;
      }
      if (maxY > syMax) {
        syMax = maxY;
      }
    }
    const spanX = Math.max(1, sxMax - sxMin);
    const spanY = Math.max(1, syMax - syMin);
    const heightBudget = Math.max(80, AUTO_ISO_MAX_GEOMETRY_HEIGHT - spec.pad * 2);
    const scale = Math.min(AUTO_ISO_TARGET_SCALE, heightBudget / spanY);
    const desiredTotalWidth = Math.ceil(spanX * scale + spec.pad * 2) + sideMargin;
    const clampedTotalWidth = Math.min(
      AUTO_ISO_MAX_WIDTH,
      Math.max(AUTO_ISO_MIN_WIDTH, desiredTotalWidth),
    );
    geometryWidth = Math.max(MIN_ISO_WIDTH, clampedTotalWidth - sideMargin);
  } else {
    geometryWidth = Math.max(MIN_ISO_WIDTH, spec.width - sideMargin);
  }

  const frame = fit(fitBoxes, { width: geometryWidth, pad: spec.pad });
  const totalWidth = frame.width + sideMargin;

  // Pre-project top labels into wrapped, crossing-free horizontal tiers so upper vertical leaders
  // never slice through lower-tier text and topMargin expands cleanly as needed.
  const maxTopTextWidthPx = Math.max(60, totalWidth - 20);
  const baseProjection = createIso({ scale: frame.scale, origin: frame.origin });
  interface PlannedTopLabel {
    readonly x: number;
    readonly baseY: number;
    readonly nameLines: readonly string[];
    readonly valueLines: readonly string[];
    readonly estWidth: number;
    readonly resolvedSide: "start" | "end";
    readonly tx: number;
    readonly left: number;
    readonly right: number;
    tier: number;
  }
  interface TopCandidate {
    readonly x: number;
    readonly baseY: number;
    readonly label: ResolvedLabel;
    readonly nameLines: string[];
    readonly valueLines: string[];
    readonly estWidth: number;
  }
  const topCandidates: TopCandidate[] = [];
  for (let i = 0; i < resolvedLabels.length; i += 1) {
    const label = resolvedLabels[i];
    if (label.placement !== "top") {
      continue;
    }
    const [rawX, rawY] = baseProjection.iso(label.anchor[0], label.anchor[1], label.anchor[2]);
    const nameLines = wrapLabelLines(label.name, maxTopTextWidthPx);
    const valueLines = label.value ? wrapLabelLines(label.value, maxTopTextWidthPx) : [];
    let maxLineWidth = 0;
    for (let j = 0; j < nameLines.length; j += 1) {
      const w = measureTextWidth(nameLines[j]);
      if (w > maxLineWidth) {
        maxLineWidth = w;
      }
    }
    for (let j = 0; j < valueLines.length; j += 1) {
      const w = measureTextWidth(valueLines[j]);
      if (w > maxLineWidth) {
        maxLineWidth = w;
      }
    }
    topCandidates.push({
      x: Math.round(rawX * 100) / 100,
      baseY: Math.round(rawY * 100) / 100,
      label,
      nameLines,
      valueLines,
      estWidth: Math.min(totalWidth - 8, maxLineWidth + 8),
    });
  }
  topCandidates.sort((a, b) => a.x - b.x || a.baseY - b.baseY);

  const buildPlacement = (
    cand: TopCandidate,
    side: "start" | "end",
  ): { side: "start" | "end"; tx: number; left: number; right: number; inBounds: boolean } => {
    const tx = side === "end" ? cand.x - 8 : cand.x + 8;
    const left = side === "end" ? tx - cand.estWidth : tx;
    const right = side === "end" ? tx : tx + cand.estWidth;
    return { side, tx, left, right, inBounds: left >= 4 && right <= totalWidth - 4 };
  };

  const allowedSides = (cand: TopCandidate): Array<"start" | "end"> =>
    cand.label.side !== "auto" ? [cand.label.side] : ["start", "end"];

  const stemCrossesSpan = (stemX: number, left: number, right: number): boolean =>
    stemX > left - 4 && stemX < right + 4;

  // Bottom-up tier peeling: any label placed on the current lowest tier whose text contains no
  // remaining label's anchor x can never be crossed by any upper-tier vertical leader.
  const remaining = new Set<number>(topCandidates.map((_, idx) => idx));
  const tiersBottomUp: PlannedTopLabel[][] = [];

  while (remaining.size > 0) {
    // Count how many remaining labels have a side blocked by each label's x so we peel blockers first.
    const blockerScore = new Map<number, number>();
    for (const idx of remaining) {
      blockerScore.set(idx, 0);
    }
    for (const idx of remaining) {
      const cand = topCandidates[idx];
      for (const side of allowedSides(cand)) {
        const p = buildPlacement(cand, side);
        if (!p.inBounds) {
          continue;
        }
        for (const otherIdx of remaining) {
          if (otherIdx !== idx && stemCrossesSpan(topCandidates[otherIdx].x, p.left, p.right)) {
            blockerScore.set(otherIdx, (blockerScore.get(otherIdx) ?? 0) + 1);
          }
        }
      }
    }

    interface EligibleOption {
      readonly candIdx: number;
      readonly side: "start" | "end";
      readonly tx: number;
      readonly left: number;
      readonly right: number;
      readonly weight: number;
    }
    const eligible: EligibleOption[] = [];
    for (const idx of remaining) {
      const cand = topCandidates[idx];
      const sides = allowedSides(cand);
      for (let s = 0; s < sides.length; s += 1) {
        const p = buildPlacement(cand, sides[s]);
        if (!p.inBounds) {
          continue;
        }
        let blocked = false;
        for (const otherIdx of remaining) {
          if (otherIdx !== idx && stemCrossesSpan(topCandidates[otherIdx].x, p.left, p.right)) {
            blocked = true;
            break;
          }
        }
        if (!blocked) {
          // Prefer peeling blockers first; break ties slightly toward "start" for readability.
          const sideBonus = sides[s] === "start" ? 0.5 : 0;
          eligible.push({
            candIdx: idx,
            side: p.side,
            tx: p.tx,
            left: p.left,
            right: p.right,
            weight: 10 + (blockerScore.get(idx) ?? 0) * 5 + sideBonus,
          });
        }
      }
    }

    const roundItems: PlannedTopLabel[] = [];
    if (eligible.length > 0) {
      // Weighted interval scheduling over eligible options, keeping at most one side per candidate.
      eligible.sort((a, b) => a.right - b.right || a.left - b.left || a.candIdx - b.candIdx);
      const dpWeight: number[] = new Array(eligible.length).fill(0);
      const dpMask: bigint[] = new Array(eligible.length).fill(0n);
      const dpChoices: number[][] = new Array(eligible.length);

      for (let k = 0; k < eligible.length; k += 1) {
        const opt = eligible[k];
        const bit = 1n << BigInt(opt.candIdx);
        let takeWeight = opt.weight;
        let takeMask = bit;
        let takeList = [k];

        for (let p = k - 1; p >= 0; p -= 1) {
          if (eligible[p].right + 8 <= opt.left && (dpMask[p] & bit) === 0n) {
            const combined = dpWeight[p] + opt.weight;
            if (combined > takeWeight) {
              takeWeight = combined;
              takeMask = dpMask[p] | bit;
              takeList = [...dpChoices[p], k];
            }
          }
        }

        if (k > 0 && dpWeight[k - 1] > takeWeight) {
          dpWeight[k] = dpWeight[k - 1];
          dpMask[k] = dpMask[k - 1];
          dpChoices[k] = dpChoices[k - 1];
        } else {
          dpWeight[k] = takeWeight;
          dpMask[k] = takeMask;
          dpChoices[k] = takeList;
        }
      }

      const chosen = dpChoices[eligible.length - 1];
      for (let c = 0; c < chosen.length; c += 1) {
        const opt = eligible[chosen[c]];
        const cand = topCandidates[opt.candIdx];
        roundItems.push({
          x: cand.x,
          baseY: cand.baseY,
          nameLines: cand.nameLines,
          valueLines: cand.valueLines,
          estWidth: cand.estWidth,
          resolvedSide: opt.side,
          tx: opt.tx,
          left: opt.left,
          right: opt.right,
          tier: 0,
        });
        remaining.delete(opt.candIdx);
      }
    } else {
      // Fallback when extreme edge clamps or forced sides leave no unblocked option: peel the least-blocked label.
      let bestIdx = -1;
      let bestCrossings = Infinity;
      let bestSide: "start" | "end" = "start";
      let bestTx = 4;
      let bestLeft = 4;
      let bestRight = 4;

      for (const idx of remaining) {
        const cand = topCandidates[idx];
        for (const side of allowedSides(cand)) {
          const p = buildPlacement(cand, side);
          let resolvedSide = p.side;
          let tx = p.tx;
          let left = p.left;
          let right = p.right;
          if (left < 4) {
            resolvedSide = "start";
            tx = 4;
            left = 4;
            right = Math.min(totalWidth - 4, 4 + cand.estWidth);
          } else if (right > totalWidth - 4) {
            resolvedSide = "end";
            tx = totalWidth - 4;
            right = totalWidth - 4;
            left = Math.max(4, right - cand.estWidth);
          }
          let crossings = 0;
          for (const otherIdx of remaining) {
            if (otherIdx !== idx && stemCrossesSpan(topCandidates[otherIdx].x, left, right)) {
              crossings += 1;
            }
          }
          if (crossings < bestCrossings) {
            bestCrossings = crossings;
            bestIdx = idx;
            bestSide = resolvedSide;
            bestTx = tx;
            bestLeft = left;
            bestRight = right;
          }
        }
      }

      const cand = topCandidates[bestIdx];
      roundItems.push({
        x: cand.x,
        baseY: cand.baseY,
        nameLines: cand.nameLines,
        valueLines: cand.valueLines,
        estWidth: cand.estWidth,
        resolvedSide: bestSide,
        tx: bestTx,
        left: bestLeft,
        right: bestRight,
        tier: 0,
      });
      remaining.delete(bestIdx);
    }

    tiersBottomUp.push(roundItems);
  }

  // Reverse so tier 0 is the topmost row and higher tiers sit closer to the geometry.
  const tiersTopDown: PlannedTopLabel[][] = tiersBottomUp.reverse();
  for (let t = 0; t < tiersTopDown.length; t += 1) {
    for (let j = 0; j < tiersTopDown[t].length; j += 1) {
      tiersTopDown[t][j].tier = t;
    }
  }

  // Promote independent labels up to the highest tier where all non-overlap and non-crossing invariants hold.
  for (let t = 1; t < tiersTopDown.length; t += 1) {
    const items = [...tiersTopDown[t]];
    for (let j = 0; j < items.length; j += 1) {
      const item = items[j];
      for (let target = 0; target < t; target += 1) {
        let canPromote = true;
        // 1. Same-tier text non-overlap and stem clearance.
        for (const other of tiersTopDown[target]) {
          if (
            !(item.right + 8 <= other.left || other.right + 8 <= item.left)
            || stemCrossesSpan(item.x, other.left, other.right)
            || stemCrossesSpan(other.x, item.left, item.right)
          ) {
            canPromote = false;
            break;
          }
        }
        // 2. Promoted item's vertical leader must not cross any lower-tier label text.
        if (canPromote) {
          for (let b = target + 1; b < tiersTopDown.length; b += 1) {
            for (const below of tiersTopDown[b]) {
              if (below !== item && stemCrossesSpan(item.x, below.left, below.right)) {
                canPromote = false;
                break;
              }
            }
            if (!canPromote) {
              break;
            }
          }
        }
        // 3. Upper-tier vertical leaders must not cross the promoted item's text.
        if (canPromote) {
          for (let a = 0; a < target; a += 1) {
            for (const above of tiersTopDown[a]) {
              if (stemCrossesSpan(above.x, item.left, item.right)) {
                canPromote = false;
                break;
              }
            }
            if (!canPromote) {
              break;
            }
          }
        }
        if (canPromote) {
          const idxInCurrent = tiersTopDown[t].indexOf(item);
          if (idxInCurrent !== -1) {
            tiersTopDown[t].splice(idxInCurrent, 1);
          }
          item.tier = target;
          tiersTopDown[target].push(item);
          break;
        }
      }
    }
  }

  const nonEmptyTiers = tiersTopDown.filter((tier) => tier.length > 0);
  const tierHeights: number[] = [];
  const plannedTopLabels: PlannedTopLabel[] = [];
  for (let t = 0; t < nonEmptyTiers.length; t += 1) {
    let tierHeight = TOP_LABEL_ROW_PX;
    for (let j = 0; j < nonEmptyTiers[t].length; j += 1) {
      const item = nonEmptyTiers[t][j];
      item.tier = t;
      const lineCount = item.nameLines.length + item.valueLines.length;
      const neededHeight = Math.max(TOP_LABEL_ROW_PX, lineCount * 15 + 8);
      if (neededHeight > tierHeight) {
        tierHeight = neededHeight;
      }
      plannedTopLabels.push(item);
    }
    tierHeights.push(tierHeight);
  }
  plannedTopLabels.sort((a, b) => a.x - b.x || a.baseY - b.baseY);

  const tierTopOffsets: number[] = [];
  let topTiersTotalHeight = 0;
  for (let t = 0; t < tierHeights.length; t += 1) {
    tierTopOffsets.push(topTiersTotalHeight);
    topTiersTotalHeight += tierHeights[t];
  }
  const topMargin = tierHeights.length > 0 ? topTiersTotalHeight + TOP_LABEL_PAD_PX : 0;
  let totalHeight = frame.height + topMargin;
  const k = createIso({
    scale: frame.scale,
    origin: [frame.origin[0], frame.origin[1] + topMargin],
  });

  const defs: string[] = [];
  let clipSeq = 0;
  const nextClipId = (): string => {
    clipSeq += 1;
    return `${scopeId}-c-${clipSeq}`;
  };

  // 1. Cables paint first so solids cleanly cover their endpoints.
  const cableMarkup: string[] = [];
  for (let i = 0; i < resolvedCables.length; i += 1) {
    const cable = resolvedCables[i];
    const screenPts = cable.points.map(([x, y, z]) => k.iso(x, y, z));
    const d = k.pathOf(screenPts, false);
    const cableClass = cable.state === "normal" ? "cable" : `cable ${cable.state}`;
    cableMarkup.push(`<path class="${cableClass}" d="${d}"/>`);
  }

  // 2. Depth-sort top-level parts back-to-front.
  const sortedParts = depthSort(spec.parts, partBounds);
  const bodyMarkup: string[] = [];

  for (let i = 0; i < sortedParts.length; i += 1) {
    const part = sortedParts[i];

    if (part.kind === "box") {
      const faces = k.slab(part);
      const detail = part.detail ? renderBoxFaceDetail(k, part, part.detail) : "";
      bodyMarkup.push(wrapStateGroup(part.state, paintFaces(faces, detail)));
      continue;
    }

    if (part.kind === "cylinder") {
      let cylinders = "";
      for (let layer = 0; layer < part.stack; layer += 1) {
        const z = part.z + layer * (part.h + part.gap);
        const faces = k.cylinder({ x: part.x, y: part.y, z, radius: part.radius, h: part.h });
        cylinders += paintFaces(faces);
      }
      if (part.ring) {
        const topZ = part.z + part.stack * part.h + (part.stack - 1) * part.gap;
        cylinders += `<path class="etch" d="${k.ring("z", [part.x, part.y, topZ], part.radius * 0.62)}"/>`;
      }
      bodyMarkup.push(wrapStateGroup(part.state, cylinders));
      continue;
    }

    if (part.kind === "extrude") {
      const faces = k.extrude(part.points, part.z, part.h);
      bodyMarkup.push(wrapStateGroup(part.state, paintFaces(faces)));
      continue;
    }

    // Open enclosure with clipped interior and back-to-front sorted children.
    // Every child's raised envelope is already included in fitBoxes, so openBox()'s default
    // clip ceiling above y = 0 sits strictly above all rising child tops.
    const box = k.openBox({
      x: part.x,
      y: part.y,
      z: part.z,
      w: part.w,
      d: part.d,
      h: part.h,
      wall: part.wall,
      floor: part.floor,
    });
    const cavityId = nextClipId();
    defs.push(`<clipPath id="${cavityId}"><path d="${box.rim}"/></clipPath>`);

    const outerDetail = part.detail ? renderBoxFaceDetail(k, part, part.detail) : "";
    const sortedChildren = depthSort(part.items, (child) => ({
      x: box.inside.x + child.x,
      y: box.inside.y + child.y,
      z: child.kind === "rising" ? box.inside.z : box.inside.z + child.z,
      w: child.w,
      d: child.d,
      h: child.h,
    }));

    const childMarkup: string[] = [];
    for (let j = 0; j < sortedChildren.length; j += 1) {
      const child = sortedChildren[j];
      if (child.kind === "box") {
        const absBox: IsoBox = {
          x: box.inside.x + child.x,
          y: box.inside.y + child.y,
          z: box.inside.z + child.z,
          w: child.w,
          d: child.d,
          h: child.h,
          r: child.r,
        };
        childMarkup.push(wrapStateGroup(child.state, paintFaces(k.slab(absBox))));
        continue;
      }

      const absBay: IsoBox = {
        x: box.inside.x + child.x,
        y: box.inside.y + child.y,
        z: box.inside.z,
        w: child.w,
        d: child.d,
        h: child.h,
        r: child.r,
      };
      const rising = k.rising(absBay);
      const bayClipId = nextClipId();
      defs.push(`<clipPath id="${bayClipId}"><path d="${rising.silhouette}"/></clipPath>`);
      const sides = child.sink < 1 ? paintFaces(rising) : `<path class="top" d="${rising.top}"/>`;
      const groove = child.groove && child.w >= 14 && child.d >= 14
        ? `<path class="etch" d="${k.quad(absBay.x + 4, absBay.y + 4, absBay.w - 8, Math.min(6, absBay.d * 0.25), absBay.z + absBay.h)}"/>`
        : "";
      const dy = Math.round(rising.drop * child.sink * 100) / 100;
      const transform = dy !== 0 ? ` transform="translate(0 ${dy})"` : "";
      childMarkup.push(
        wrapStateGroup(
          child.state,
          `<g clip-path="url(#${bayClipId})"><g${transform}>${sides}${groove}</g></g><path class="edges" d="${rising.base}"/>`,
        ),
      );
    }

    const openId = nextClipId();
    defs.push(`<clipPath id="${openId}"><path d="${box.openClip}"/></clipPath>`);
    // Cavity walls clip strictly to the closed rim; children clip to the open-top clip so rising
    // blades emerge freely above the back rim while front enclosure walls still occlude their bases.
    const enclosureBody = `${paintFaces(box.outer, outerDetail)}<g clip-path="url(#${cavityId})"><path class="right" d="${box.innerRight}"/><path class="left" d="${box.innerLeft}"/><path class="left" d="${box.floor}"/><path class="edges" d="${box.innerEdges}"/></g><path class="rim" d="${box.rimBack}"/><g clip-path="url(#${openId})">${childMarkup.join("")}</g><path class="rim" d="${box.rimFront}"/>`;
    bodyMarkup.push(wrapStateGroup(part.state, enclosureBody));
  }

  // 3. Leader labels (multi-tier top rows and vertically separated right side column).
  const labelMarkup: string[] = [];
  const sideLeaderX = frame.width + 14;
  interface ProjectedSideLabel {
    readonly x: number;
    readonly y: number;
    readonly label: ResolvedLabel;
  }
  const sideLabels: ProjectedSideLabel[] = [];

  for (let i = 0; i < resolvedLabels.length; i += 1) {
    const label = resolvedLabels[i];
    if (label.placement !== "side") {
      continue;
    }
    const [rawX, rawY] = k.iso(label.anchor[0], label.anchor[1], label.anchor[2]);
    sideLabels.push({
      x: Math.round(rawX * 100) / 100,
      y: Math.round(rawY * 100) / 100,
      label,
    });
  }

  sideLabels.sort((a, b) => a.y - b.y || a.x - b.x);
  const sideTextAreaWidth = Math.max(60, sideMargin - 28);
  let prevSideBottom = 4;
  for (let i = 0; i < sideLabels.length; i += 1) {
    const item = sideLabels[i];
    const nameLines = wrapLabelLines(item.label.name, sideTextAreaWidth);
    const valueLines = item.label.value ? wrapLabelLines(item.label.value, sideTextAreaWidth) : [];
    const totalLines = nameLines.length + valueLines.length;
    const blockHeight = totalLines * 15;
    const halfAbove = Math.max(10, Math.ceil(blockHeight * 0.5));
    const halfBelow = Math.max(10, blockHeight - halfAbove + 4);
    const labelY = Math.round(Math.max(item.y, prevSideBottom + halfAbove) * 100) / 100;
    prevSideBottom = labelY + halfBelow + 4;
    if (prevSideBottom + 4 > totalHeight) {
      totalHeight = Math.ceil(prevSideBottom + 4);
    }

    const tx = sideLeaderX + 8;
    const firstLineY = Math.round((labelY - halfAbove + 12) * 100) / 100;
    const leaderMarkup = Math.abs(labelY - item.y) < 0.5
      ? `<line class="leader" x1="${item.x}" y1="${item.y}" x2="${sideLeaderX}" y2="${item.y}"/>`
      : `<path class="leader" fill="none" d="M${item.x} ${item.y}L${sideLeaderX - 8} ${item.y}L${sideLeaderX - 8} ${labelY}L${sideLeaderX} ${labelY}"/>`;

    const renderClampedText = (
      cls: "name" | "value",
      x: number,
      y: number,
      anchor: "start" | "end",
      text: string,
      maxWidth: number,
    ): string => {
      // Only emit textLength when one intact grapheme (e.g. a long unsupported ZWJ sequence)
      // exceeds the line budget, keeping Unicode intact without overflowing the SVG viewport.
      const clampAttr = measureTextWidth(text) > maxWidth
        ? ` textLength="${Math.floor(maxWidth)}" lengthAdjust="spacingAndGlyphs"`
        : "";
      return `<text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}"${clampAttr}>${escapeXml(text)}</text>`;
    };

    let textMarkup = "";
    let lineIndex = 0;
    for (let j = 0; j < nameLines.length; j += 1) {
      const ly = Math.round((firstLineY + lineIndex * 15) * 100) / 100;
      textMarkup += renderClampedText("name", tx, ly, "start", nameLines[j], sideTextAreaWidth);
      lineIndex += 1;
    }
    for (let j = 0; j < valueLines.length; j += 1) {
      const ly = Math.round((firstLineY + lineIndex * 15) * 100) / 100;
      textMarkup += renderClampedText("value", tx, ly, "start", valueLines[j], sideTextAreaWidth);
      lineIndex += 1;
    }

    labelMarkup.push(
      leaderMarkup
      + `<circle class="anchor" cx="${item.x}" cy="${item.y}" r="2.5"/>`
      + textMarkup,
    );
  }

  for (let i = 0; i < plannedTopLabels.length; i += 1) {
    const item = plannedTopLabels[i];
    const y = Math.round((item.baseY + topMargin) * 100) / 100;
    const tierTopY = tierTopOffsets[item.tier];
    // Run the vertical leader up beside the label's first line unless an edge clamp forced text over item.x.
    const leaderEndY = stemCrossesSpan(item.x, item.left, item.right)
      ? tierTopY + tierHeights[item.tier] - 4
      : tierTopY + 6;
    const topMaxWidth = item.resolvedSide === "end"
      ? Math.max(24, item.tx - 4)
      : Math.max(24, totalWidth - 4 - item.tx);
    let textMarkup = "";
    let lineIndex = 0;
    for (let j = 0; j < item.nameLines.length; j += 1) {
      const ly = tierTopY + 14 + lineIndex * 15;
      const clampAttr = measureTextWidth(item.nameLines[j]) > topMaxWidth
        ? ` textLength="${Math.floor(topMaxWidth)}" lengthAdjust="spacingAndGlyphs"`
        : "";
      textMarkup += `<text class="name" x="${item.tx}" y="${ly}" text-anchor="${item.resolvedSide}"${clampAttr}>${escapeXml(item.nameLines[j])}</text>`;
      lineIndex += 1;
    }
    for (let j = 0; j < item.valueLines.length; j += 1) {
      const ly = tierTopY + 14 + lineIndex * 15;
      const clampAttr = measureTextWidth(item.valueLines[j]) > topMaxWidth
        ? ` textLength="${Math.floor(topMaxWidth)}" lengthAdjust="spacingAndGlyphs"`
        : "";
      textMarkup += `<text class="value" x="${item.tx}" y="${ly}" text-anchor="${item.resolvedSide}"${clampAttr}>${escapeXml(item.valueLines[j])}</text>`;
      lineIndex += 1;
    }
    labelMarkup.push(
      `<line class="leader" x1="${item.x}" y1="${y}" x2="${item.x}" y2="${leaderEndY}"/>`
      + `<circle class="anchor" cx="${item.x}" cy="${y}" r="2.5"/>`
      + textMarkup,
    );
  }

  const defsMarkup = defs.length > 0 ? `<defs>${defs.join("")}</defs>` : "";
  const ariaLabel = escapeXml(spec.title ?? "Isometric technical diagram");

  return `<svg xmlns="http://www.w3.org/2000/svg" class="iso" viewBox="0 0 ${totalWidth} ${totalHeight}" width="${totalWidth}" height="${totalHeight}" role="img" aria-label="${ariaLabel}">${defsMarkup}${cableMarkup.join("")}${bodyMarkup.join("")}${labelMarkup.join("")}</svg>`;
}

/**
 * Replaces only generated clipPath IDs and clip-path URL references so literal sentinel text
 * inside user-authored titles, labels, captions, or accessible names is never rewritten.
 */
function applyIsoScopeId(template: string, scopeId: string): string {
  return template
    .replaceAll(`<clipPath id="${ISO_SCOPE_SENTINEL}-c-`, `<clipPath id="${scopeId}-c-`)
    .replaceAll(`clip-path="url(#${ISO_SCOPE_SENTINEL}-c-`, `clip-path="url(#${scopeId}-c-`);
}

/**
 * Renders a fenced ```iso (or ```isometric) Markdown block to a `<figure class="silmaril-iso">`
 * with bounded byte-budget LRU memoization and deterministic per-fence scoped clipPath IDs.
 */
export function renderIsoBlock(source: string, instanceKey?: string): string {
  // Enforce the source-size limit before touching the cache so oversized payloads are never retained.
  const sourceBytes = Buffer.byteLength(source, "utf8");
  if (sourceBytes > MAX_ISO_SOURCE_BYTES) {
    return `<pre class="silmaril-iso-error"><code>Isometric error: ${escapeXml(`Isometric block exceeds maximum size of ${MAX_ISO_SOURCE_BYTES} bytes.`)}</code></pre>\n`;
  }

  const hash = hashFnv1a(source.trim());
  const scopeId = instanceKey ? `iso-${hash}-${instanceKey}` : `iso-${hash}`;

  const cached = isoRenderCache.get(source);
  if (cached !== undefined) {
    // Refresh recency for true LRU eviction.
    isoRenderCache.delete(source);
    isoRenderCache.set(source, cached);
    return applyIsoScopeId(cached.template, scopeId);
  }

  let template: string;
  try {
    const spec = parseIsoSpec(source);
    const svg = renderIsoSvg(spec, ISO_SCOPE_SENTINEL);
    const caption = spec.title ? `<figcaption>${escapeXml(spec.title)}</figcaption>` : "";
    template = `<figure class="silmaril-iso">${svg}${caption}</figure>\n`;
  } catch (error) {
    // Do not cache rejected specs so malformed inputs cannot evict valid diagrams or consume memory.
    const message = error instanceof Error ? error.message : String(error);
    return `<pre class="silmaril-iso-error"><code>Isometric error: ${escapeXml(message)}</code></pre>\n`;
  }

  const entryBytes = sourceBytes + Buffer.byteLength(template, "utf8");
  if (entryBytes <= MAX_ISO_CACHE_BYTES) {
    while (
      isoRenderCache.size >= MAX_ISO_CACHE_ENTRIES
      || (isoRenderCache.size > 0 && isoCacheBytes + entryBytes > MAX_ISO_CACHE_BYTES)
    ) {
      const oldest = isoRenderCache.entries().next().value;
      if (!oldest) {
        break;
      }
      isoRenderCache.delete(oldest[0]);
      isoCacheBytes -= oldest[1].bytes;
    }
    isoRenderCache.set(source, { template, bytes: entryBytes });
    isoCacheBytes += entryBytes;
  }

  return applyIsoScopeId(template, scopeId);
}
