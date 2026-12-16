const ALLOWED_SVG_TAGS = new Map<string, string>(
  [
    "svg",
    "g",
    "defs",
    "title",
    "desc",
    "path",
    "rect",
    "circle",
    "ellipse",
    "line",
    "polyline",
    "polygon",
    "text",
    "tspan",
    "textPath",
    "linearGradient",
    "radialGradient",
    "stop",
    "clipPath",
    "mask",
    "pattern",
    "marker",
    "symbol",
    "use",
    "filter",
    "feGaussianBlur",
    "feOffset",
    "feMerge",
    "feMergeNode",
    "feDropShadow",
    "feColorMatrix",
    "feBlend",
    "feFlood",
    "feComposite",
  ].map((tag) => [tag.toLowerCase(), tag]),
);

const ALLOWED_SVG_ATTRS = new Set<string>([
  "xmlns",
  "xmlns:xlink",
  "viewbox",
  "width",
  "height",
  "x",
  "y",
  "x1",
  "y1",
  "x2",
  "y2",
  "cx",
  "cy",
  "r",
  "rx",
  "ry",
  "dx",
  "dy",
  "d",
  "points",
  "transform",
  "preserveaspectratio",
  "id",
  "class",
  "role",
  "aria-label",
  "aria-labelledby",
  "aria-hidden",
  "fill",
  "fill-opacity",
  "fill-rule",
  "stroke",
  "stroke-width",
  "stroke-opacity",
  "stroke-linecap",
  "stroke-linejoin",
  "stroke-dasharray",
  "stroke-dashoffset",
  "stroke-miterlimit",
  "opacity",
  "color",
  "font-family",
  "font-size",
  "font-weight",
  "font-style",
  "letter-spacing",
  "text-anchor",
  "dominant-baseline",
  "alignment-baseline",
  "offset",
  "stop-color",
  "stop-opacity",
  "gradientunits",
  "gradienttransform",
  "spreadmethod",
  "patternunits",
  "patterntransform",
  "clip-path",
  "clip-rule",
  "clippathunits",
  "mask",
  "maskunits",
  "filter",
  "filterunits",
  "marker-start",
  "marker-mid",
  "marker-end",
  "markerwidth",
  "markerheight",
  "markerunits",
  "refx",
  "refy",
  "orient",
  "stddeviation",
  "in",
  "in2",
  "result",
  "mode",
  "type",
  "values",
  "operator",
  "flood-color",
  "flood-opacity",
  "vector-effect",
  "shape-rendering",
  "href",
  "xlink:href",
  "style",
]);

const SAFE_LOCAL_FRAGMENT_RE = /^#[a-zA-Z_][\w:-]*$/;
const SAFE_URL_FUNC_RE = /^url\(\s*#([a-zA-Z_][\w:-]*)\s*\)$/i;

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeText(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function safeCodePoint(code: number): string {
  if (!Number.isInteger(code) || code <= 0 || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff)) {
    return "";
  }
  return String.fromCodePoint(code);
}

function decodeBasicXmlEntities(value: string): string {
  return value
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => safeCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec: string) => safeCodePoint(Number.parseInt(dec, 10)))
    .replace(/&quot;/g, "\"")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

const SAFE_COLOR_VALUE_RE = /^(?:none|transparent|currentcolor|inherit|[a-z]{3,20}|#[0-9a-f]{3,8}|rgba?\(\s*[\d.%+\s,/]+\)|hsla?\(\s*[\d.%+\s,/a-z]+\)|var\(\s*--[a-z0-9-]+\s*(?:,\s*(?:none|transparent|currentcolor|[a-z]{3,20}|#[0-9a-f]{3,8}|rgba?\(\s*[\d.%+\s,/]+\)))?\))$/i;
const SAFE_LENGTH_VALUE_RE = /^(?:inherit|auto|normal|-?\d+(?:\.\d+)?(?:px|em|rem|%|pt|ex|ch)?)$/;
const SAFE_NUMBER_VALUE_RE = /^(?:inherit|\d+(?:\.\d+)?%?)$/;
const SAFE_DASHARRAY_VALUE_RE = /^(?:none|inherit|[\d.,\s]+)$/;
const SAFE_FONT_FAMILY_RE = /^[a-z0-9\s,'"-]+$/i;
const isLocalRefOrNone = (v: string): boolean => /^(?:none|inherit)$/i.test(v) || SAFE_URL_FUNC_RE.test(v);

const STYLE_PROPERTY_VALIDATORS: Record<string, (value: string) => boolean> = {
  fill: (v) => SAFE_COLOR_VALUE_RE.test(v) || SAFE_URL_FUNC_RE.test(v),
  stroke: (v) => SAFE_COLOR_VALUE_RE.test(v) || SAFE_URL_FUNC_RE.test(v),
  color: (v) => SAFE_COLOR_VALUE_RE.test(v),
  "stop-color": (v) => SAFE_COLOR_VALUE_RE.test(v),
  "flood-color": (v) => SAFE_COLOR_VALUE_RE.test(v),
  opacity: (v) => SAFE_NUMBER_VALUE_RE.test(v),
  "fill-opacity": (v) => SAFE_NUMBER_VALUE_RE.test(v),
  "stroke-opacity": (v) => SAFE_NUMBER_VALUE_RE.test(v),
  "stop-opacity": (v) => SAFE_NUMBER_VALUE_RE.test(v),
  "flood-opacity": (v) => SAFE_NUMBER_VALUE_RE.test(v),
  "stroke-width": (v) => SAFE_LENGTH_VALUE_RE.test(v),
  "stroke-miterlimit": (v) => SAFE_NUMBER_VALUE_RE.test(v),
  "stroke-dasharray": (v) => SAFE_DASHARRAY_VALUE_RE.test(v),
  "stroke-dashoffset": (v) => SAFE_LENGTH_VALUE_RE.test(v),
  "stroke-linecap": (v) => /^(?:butt|round|square|inherit)$/i.test(v),
  "stroke-linejoin": (v) => /^(?:miter|round|bevel|inherit)$/i.test(v),
  "fill-rule": (v) => /^(?:nonzero|evenodd|inherit)$/i.test(v),
  "clip-rule": (v) => /^(?:nonzero|evenodd|inherit)$/i.test(v),
  "clip-path": isLocalRefOrNone,
  mask: isLocalRefOrNone,
  filter: isLocalRefOrNone,
  "marker-start": isLocalRefOrNone,
  "marker-mid": isLocalRefOrNone,
  "marker-end": isLocalRefOrNone,
  "font-size": (v) => SAFE_LENGTH_VALUE_RE.test(v),
  "font-weight": (v) => /^(?:normal|bold|bolder|lighter|inherit|[1-9]00)$/i.test(v),
  "font-style": (v) => /^(?:normal|italic|oblique|inherit)$/i.test(v),
  "font-family": (v) => SAFE_FONT_FAMILY_RE.test(v),
  "letter-spacing": (v) => SAFE_LENGTH_VALUE_RE.test(v),
  "text-anchor": (v) => /^(?:start|middle|end|inherit)$/i.test(v),
  "dominant-baseline": (v) => /^(?:auto|middle|central|hanging|alphabetic|ideographic|mathematical|text-before-edge|text-after-edge|inherit)$/i.test(v),
  "alignment-baseline": (v) => /^(?:auto|baseline|before-edge|text-before-edge|middle|central|after-edge|text-after-edge|ideographic|alphabetic|hanging|mathematical|inherit)$/i.test(v),
  "vector-effect": (v) => /^(?:none|non-scaling-stroke|inherit)$/i.test(v),
  "shape-rendering": (v) => /^(?:auto|optimizeSpeed|crispEdges|geometricPrecision|inherit)$/i.test(v),
  display: (v) => /^(?:inline|block|none|inherit)$/i.test(v),
  visibility: (v) => /^(?:visible|hidden|collapse|inherit)$/i.test(v),
};

function sanitizeStyleAttr(rawValue: string): { value: string | null; droppedAny: boolean } {
  const safeDecls: string[] = [];
  let droppedAny = false;
  for (const decl of rawValue.split(";")) {
    const trimmed = decl.trim();
    if (!trimmed) {
      continue;
    }
    const colon = trimmed.indexOf(":");
    if (colon <= 0) {
      droppedAny = true;
      continue;
    }
    const prop = trimmed.slice(0, colon).trim().toLowerCase();
    const val = trimmed.slice(colon + 1).trim();
    const validator = STYLE_PROPERTY_VALIDATORS[prop];
    if (!validator || !val || !validator(val)) {
      droppedAny = true;
      continue;
    }
    safeDecls.push(`${prop}:${val}`);
  }
  return {
    value: safeDecls.length > 0 ? safeDecls.join(";") : null,
    droppedAny,
  };
}

function sanitizeAttribute(
  rawName: string,
  rawValue: string,
): { attr: { name: string; value: string } | null; disallowed: boolean } {
  const lower = rawName.toLowerCase();
  if (lower.startsWith("on") || !ALLOWED_SVG_ATTRS.has(lower)) {
    return { attr: null, disallowed: true };
  }
  const decoded = decodeBasicXmlEntities(rawValue).trim();

  if (lower === "href" || lower === "xlink:href") {
    if (!SAFE_LOCAL_FRAGMENT_RE.test(decoded)) {
      return { attr: null, disallowed: true };
    }
    return { attr: { name: lower, value: decoded }, disallowed: false };
  }

  if (lower === "style") {
    const result = sanitizeStyleAttr(decoded);
    return {
      attr: result.value ? { name: "style", value: result.value } : null,
      disallowed: result.droppedAny,
    };
  }

  if (lower === "xmlns" || lower === "xmlns:xlink") {
    if (
      decoded !== "http://www.w3.org/2000/svg"
      && decoded !== "http://www.w3.org/1999/xlink"
    ) {
      return { attr: null, disallowed: true };
    }
    return { attr: { name: lower, value: decoded }, disallowed: false };
  }

  const presentationValidator = STYLE_PROPERTY_VALIDATORS[lower];
  if (presentationValidator) {
    if (!decoded || !presentationValidator(decoded)) {
      return { attr: null, disallowed: true };
    }
    return { attr: { name: rawName, value: decoded }, disallowed: false };
  }

  if (/url\s*\(/i.test(decoded) || /(?:javascript|vbscript):/i.test(decoded)) {
    return { attr: null, disallowed: true };
  }

  return { attr: { name: rawName, value: decoded }, disallowed: false };
}

interface ParsedSvgNode {
  readonly kind: "element" | "text";
  readonly tag?: string;
  readonly attrs?: ReadonlyArray<{ name: string; value: string }>;
  readonly children?: ParsedSvgNode[];
  readonly text?: string;
}

function parseAttributes(source: string, start: number): {
  attrs: Array<{ name: string; value: string }>;
  selfClosing: boolean;
  nextIndex: number;
  hasDisallowedAttr: boolean;
} | null {
  const attrs: Array<{ name: string; value: string }> = [];
  let hasDisallowedAttr = false;
  let i = start;
  const len = source.length;

  while (i < len) {
    while (i < len && /\s/.test(source[i])) {
      i += 1;
    }
    if (i >= len) {
      return null;
    }
    if (source[i] === ">") {
      return { attrs, selfClosing: false, nextIndex: i + 1, hasDisallowedAttr };
    }
    if (source[i] === "/" && source[i + 1] === ">") {
      return { attrs, selfClosing: true, nextIndex: i + 2, hasDisallowedAttr };
    }

    const nameStart = i;
    while (i < len && /[a-zA-Z0-9_:-]/.test(source[i])) {
      i += 1;
    }
    if (i === nameStart) {
      return null;
    }
    const rawName = source.slice(nameStart, i);

    while (i < len && /\s/.test(source[i])) {
      i += 1;
    }
    let rawValue = "";
    if (source[i] === "=") {
      i += 1;
      while (i < len && /\s/.test(source[i])) {
        i += 1;
      }
      const quote = source[i];
      if (quote === '"' || quote === "'") {
        i += 1;
        const valStart = i;
        const valEnd = source.indexOf(quote, valStart);
        if (valEnd === -1) {
          return null;
        }
        rawValue = source.slice(valStart, valEnd);
        i = valEnd + 1;
      } else {
        const valStart = i;
        while (i < len && !/[\s/>]/.test(source[i])) {
          i += 1;
        }
        rawValue = source.slice(valStart, i);
      }
    }

    const sanitized = sanitizeAttribute(rawName, rawValue);
    if (sanitized.attr) {
      attrs.push(sanitized.attr);
    }
    if (sanitized.disallowed) {
      hasDisallowedAttr = true;
    }
  }

  return null;
}

function serializeSvgNode(node: ParsedSvgNode): string {
  if (node.kind === "text") {
    return escapeText(node.text ?? "");
  }
  const tag = node.tag!;
  const attrText = (node.attrs ?? [])
    .map((attr) => ` ${attr.name}="${escapeAttr(attr.value)}"`)
    .join("");
  const children = node.children ?? [];
  if (children.length === 0) {
    return `<${tag}${attrText}/>`;
  }
  return `<${tag}${attrText}>${children.map(serializeSvgNode).join("")}</${tag}>`;
}

export interface SanitizeSvgOptions {
  /** When true, reject any SVG containing disallowed elements or attributes instead of dropping them. */
  readonly strict?: boolean;
}

/**
 * Parses SVG markup with a strict XML tokenizer and serializes only allowlisted SVG
 * elements, attributes, and local `#id` references. Returns `null` if malformed or
 * (in strict mode) if any unsupported element or attribute is present.
 */
export function sanitizeSvg(rawSvg: string, options: SanitizeSvgOptions = {}): string | null {
  const input = rawSvg.replace(/^\uFEFF/, "");
  const len = input.length;
  let i = 0;

  // Skip leading whitespace, XML declarations, DOCTYPE, and comments before root `<svg>`.
  while (i < len) {
    while (i < len && /\s/.test(input[i])) {
      i += 1;
    }
    if (input.startsWith("<?", i)) {
      const end = input.indexOf("?>", i + 2);
      if (end === -1) {
        return null;
      }
      i = end + 2;
      continue;
    }
    if (input.startsWith("<!--", i)) {
      const end = input.indexOf("-->", i + 4);
      if (end === -1) {
        return null;
      }
      i = end + 3;
      continue;
    }
    if (/^<!DOCTYPE\b/i.test(input.slice(i))) {
      const end = input.indexOf(">", i + 9);
      if (end === -1) {
        return null;
      }
      i = end + 1;
      continue;
    }
    break;
  }

  interface StackFrame {
    readonly rawTagLower: string;
    readonly node: ParsedSvgNode | null;
    readonly skipSubtree: boolean;
  }

  const stack: StackFrame[] = [];
  let root: ParsedSvgNode | null = null;
  let sawDisallowed = false;

  while (i < len) {
    if (input[i] === "<") {
      if (input.startsWith("<!--", i)) {
        const end = input.indexOf("-->", i + 4);
        if (end === -1) {
          return null;
        }
        i = end + 3;
        continue;
      }
      if (input.startsWith("<![CDATA[", i)) {
        const end = input.indexOf("]]>", i + 9);
        if (end === -1) {
          return null;
        }
        const text = input.slice(i + 9, end);
        const top = stack[stack.length - 1];
        if (top && !top.skipSubtree && top.node?.children) {
          top.node.children.push({ kind: "text", text });
        }
        i = end + 3;
        continue;
      }
      if (input.startsWith("</", i)) {
        i += 2;
        const nameStart = i;
        while (i < len && /[a-zA-Z0-9_:-]/.test(input[i])) {
          i += 1;
        }
        const closeTagLower = input.slice(nameStart, i).toLowerCase();
        while (i < len && /\s/.test(input[i])) {
          i += 1;
        }
        if (input[i] !== ">") {
          return null;
        }
        i += 1;
        if (stack.length === 0 || stack[stack.length - 1].rawTagLower !== closeTagLower) {
          return null;
        }
        const finished = stack.pop()!;
        if (stack.length === 0) {
          root = finished.node;
          break;
        }
        continue;
      }
      if (input.startsWith("<?", i) || input.startsWith("<!", i)) {
        return null;
      }

      // Opening tag
      i += 1;
      const nameStart = i;
      while (i < len && /[a-zA-Z0-9_:-]/.test(input[i])) {
        i += 1;
      }
      if (i === nameStart) {
        return null;
      }
      const rawTag = input.slice(nameStart, i);
      const rawTagLower = rawTag.toLowerCase();
      const parsedAttrs = parseAttributes(input, i);
      if (!parsedAttrs) {
        return null;
      }
      i = parsedAttrs.nextIndex;
      if (parsedAttrs.hasDisallowedAttr) {
        sawDisallowed = true;
      }

      if (stack.length === 0) {
        if (rawTagLower !== "svg") {
          return null;
        }
        const svgNode: ParsedSvgNode = {
          kind: "element",
          tag: "svg",
          attrs: parsedAttrs.attrs,
          children: [],
        };
        if (parsedAttrs.selfClosing) {
          root = svgNode;
          break;
        }
        stack.push({ rawTagLower: "svg", node: svgNode, skipSubtree: false });
        continue;
      }

      const parent = stack[stack.length - 1];
      const canonicalTag = ALLOWED_SVG_TAGS.get(rawTagLower);
      const allowedHere = !parent.skipSubtree && canonicalTag !== undefined && rawTagLower !== "svg";
      if (!canonicalTag || rawTagLower === "svg") {
        sawDisallowed = true;
      }

      const childNode: ParsedSvgNode | null = allowedHere
        ? { kind: "element", tag: canonicalTag, attrs: parsedAttrs.attrs, children: [] }
        : null;
      if (childNode && parent.node?.children) {
        parent.node.children.push(childNode);
      }
      if (!parsedAttrs.selfClosing) {
        stack.push({
          rawTagLower,
          node: childNode,
          skipSubtree: parent.skipSubtree || !allowedHere,
        });
      }
      continue;
    }

    const nextTag = input.indexOf("<", i);
    const textSlice = nextTag === -1 ? input.slice(i) : input.slice(i, nextTag);
    i = nextTag === -1 ? len : nextTag;
    const top = stack[stack.length - 1];
    if (top && !top.skipSubtree && top.node?.children && textSlice.length > 0) {
      top.node.children.push({ kind: "text", text: decodeBasicXmlEntities(textSlice) });
    }
  }

  if (!root || stack.length !== 0) {
    return null;
  }
  if (options.strict && sawDisallowed) {
    return null;
  }
  return serializeSvgNode(root);
}

export function renderInlineSvgBlock(rawSvg: string): string {
  const sanitized = sanitizeSvg(rawSvg);
  if (!sanitized) {
    return `<pre class="silmaril-svg-error"><code>Invalid SVG block: missing or malformed &lt;svg&gt; root element.</code></pre>\n`;
  }
  return `<figure class="silmaril-svg">${sanitized}</figure>\n`;
}

export function decodeSvgDataUri(dataUri: string): string | null {
  const base64Match = dataUri.match(/^data:image\/svg\+xml;base64,([a-z\d+/=]+)$/i);
  if (base64Match) {
    return Buffer.from(base64Match[1], "base64").toString("utf8");
  }
  const utf8Match = dataUri.match(/^data:image\/svg\+xml(?:;charset=utf-8|;utf8)?,([\s\S]+)$/i);
  if (utf8Match) {
    try {
      return decodeURIComponent(utf8Match[1]);
    } catch {
      return utf8Match[1];
    }
  }
  return null;
}

export function isThemeAwareSvg(svgMarkup: string): boolean {
  return /\bcurrentColor\b/i.test(svgMarkup) || /var\(--[a-z\d-]+\)/i.test(svgMarkup);
}

export interface InlineSvgImageOptions {
  readonly alt?: string;
  readonly width?: string;
  readonly height?: string;
  readonly align?: "left" | "right" | "center";
}

export function renderInlineSvgImage(svgMarkup: string, options: InlineSvgImageOptions = {}): string | null {
  // Strict mode keeps any SVG with unsupported or active elements isolated inside an `<img>`.
  const sanitized = sanitizeSvg(svgMarkup, { strict: true });
  if (!sanitized) {
    return null;
  }

  const classes = ["silmaril-inline-svg"];
  if (options.align) {
    classes.push(`silmaril-img--${options.align}`);
  }
  const styleParts: string[] = [];
  if (options.width) {
    styleParts.push(`width:${escapeAttr(options.width)}px`);
  }
  if (options.height) {
    styleParts.push(`height:${escapeAttr(options.height)}px`);
  }
  const styleAttr = styleParts.length > 0 ? ` style="${styleParts.join(";")}"` : "";
  const ariaAttr = options.alt ? ` role="img" aria-label="${escapeAttr(options.alt)}"` : "";

  return `<span class="${classes.join(" ")}"${styleAttr}${ariaAttr}>${sanitized}</span>`;
}
