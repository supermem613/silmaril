export type ChartType = "bar" | "hbar" | "line" | "pie";

export interface ChartDatum {
  readonly label: string;
  readonly value: number;
  readonly color?: string;
}

export interface ChartSpec {
  readonly type: ChartType;
  readonly title?: string;
  readonly unit?: string;
  readonly data: readonly ChartDatum[];
}

const CHART_PALETTE = [
  "var(--accent, #2563eb)",
  "#0ea5e9",
  "#10b981",
  "#f59e0b",
  "#ec4899",
  "#8b5cf6",
  "#14b8a6",
  "#f97316",
];

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatNumber(value: number, unit?: string): string {
  const formatted = Number.isInteger(value) ? String(value) : value.toFixed(1).replace(/\.0$/, "");
  return unit ? `${formatted}${unit}` : formatted;
}

function parseChartType(raw: string | undefined): ChartType {
  const normalized = (raw ?? "bar").trim().toLowerCase();
  if (normalized === "hbar" || normalized === "horizontal-bar" || normalized === "horizontal") {
    return "hbar";
  }
  if (normalized === "line") {
    return "line";
  }
  if (normalized === "pie" || normalized === "donut") {
    return "pie";
  }
  return "bar";
}

/**
 * Parses either a JSON chart spec or a lightweight YAML-like key/value block:
 *   type: bar
 *   title: Monthly Deploys
 *   unit: %
 *   Jan: 42
 *   Feb: 68
 */
export function parseChartSpec(source: string): ChartSpec {
  const trimmed = source.trim();
  if (!trimmed) {
    throw new Error("Chart block is empty.");
  }

  if (trimmed.startsWith("{")) {
    const parsed = JSON.parse(trimmed) as {
      type?: string;
      title?: string;
      unit?: string;
      data?: Array<{ label: string; value: number; color?: string }> | Record<string, number>;
    };
    const data: ChartDatum[] = [];
    if (Array.isArray(parsed.data)) {
      for (const item of parsed.data) {
        if (typeof item?.label === "string" && typeof item?.value === "number" && Number.isFinite(item.value)) {
          data.push({ label: item.label, value: item.value, color: item.color });
        }
      }
    } else if (parsed.data && typeof parsed.data === "object") {
      for (const [label, value] of Object.entries(parsed.data)) {
        if (typeof value === "number" && Number.isFinite(value)) {
          data.push({ label, value });
        }
      }
    }
    if (data.length === 0) {
      throw new Error("Chart JSON must include a non-empty \"data\" array or object.");
    }
    return {
      type: parseChartType(parsed.type),
      title: typeof parsed.title === "string" ? parsed.title : undefined,
      unit: typeof parsed.unit === "string" ? parsed.unit : undefined,
      data,
    };
  }

  let type: ChartType = "bar";
  let title: string | undefined;
  let unit: string | undefined;
  const data: ChartDatum[] = [];

  for (const rawLine of trimmed.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) {
      continue;
    }
    const separatorIndex = line.indexOf(":");
    if (separatorIndex === -1) {
      continue;
    }
    const key = line.slice(0, separatorIndex).trim();
    const rawValue = line.slice(separatorIndex + 1).trim();
    const lowerKey = key.toLowerCase();

    if (lowerKey === "type" && data.length === 0) {
      type = parseChartType(rawValue);
      continue;
    }
    if (lowerKey === "title" && data.length === 0) {
      title = rawValue.replace(/^["']|["']$/g, "");
      continue;
    }
    if (lowerKey === "unit" && data.length === 0) {
      unit = rawValue.replace(/^["']|["']$/g, "");
      continue;
    }
    if (lowerKey === "data" && rawValue === "") {
      continue;
    }

    const cleanLabel = key.replace(/^-\s*/, "").replace(/^["']|["']$/g, "");
    const numeric = Number(rawValue.replace(/,/g, ""));
    if (cleanLabel && Number.isFinite(numeric)) {
      data.push({ label: cleanLabel, value: numeric });
    }
  }

  if (data.length === 0) {
    throw new Error("Chart block contains no numeric data rows.");
  }

  return { type, title, unit, data };
}

function renderBarChart(spec: ChartSpec): string {
  const width = 640;
  const height = 320;
  const padTop = spec.title ? 52 : 28;
  const padBottom = 56;
  const padLeft = 56;
  const padRight = 24;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const maxVal = Math.max(1, ...spec.data.map((d) => Math.max(0, d.value)));
  const slotW = plotW / spec.data.length;
  const barW = Math.min(64, slotW * 0.62);

  const parts: string[] = [];
  if (spec.title) {
    parts.push(`<text x="${width / 2}" y="26" text-anchor="middle" font-size="16" font-weight="600" fill="currentColor">${escapeXml(spec.title)}</text>`);
  }

  for (let tick = 0; tick <= 4; tick += 1) {
    const val = (maxVal * tick) / 4;
    const y = padTop + plotH - (plotH * tick) / 4;
    parts.push(`<line x1="${padLeft}" y1="${y.toFixed(1)}" x2="${width - padRight}" y2="${y.toFixed(1)}" stroke="currentColor" stroke-opacity="0.14" stroke-dasharray="3 3" />`);
    parts.push(`<text x="${padLeft - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="currentColor" fill-opacity="0.65">${escapeXml(formatNumber(val, spec.unit))}</text>`);
  }

  parts.push(`<line x1="${padLeft}" y1="${padTop + plotH}" x2="${width - padRight}" y2="${padTop + plotH}" stroke="currentColor" stroke-opacity="0.35" />`);

  spec.data.forEach((datum, index) => {
    const clamped = Math.max(0, datum.value);
    const barH = (clamped / maxVal) * plotH;
    const cx = padLeft + slotW * index + slotW / 2;
    const x = cx - barW / 2;
    const y = padTop + plotH - barH;
    const color = datum.color ?? CHART_PALETTE[index % CHART_PALETTE.length];
    parts.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${barH.toFixed(1)}" rx="4" fill="${escapeXml(color)}" />`);
    parts.push(`<text x="${cx.toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="600" fill="currentColor">${escapeXml(formatNumber(datum.value, spec.unit))}</text>`);
    parts.push(`<text x="${cx.toFixed(1)}" y="${(padTop + plotH + 22).toFixed(1)}" text-anchor="middle" font-size="12" fill="currentColor" fill-opacity="0.82">${escapeXml(datum.label)}</text>`);
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${escapeXml(spec.title ?? "Bar chart")}">${parts.join("")}</svg>`;
}

function renderHorizontalBarChart(spec: ChartSpec): string {
  const width = 640;
  const rowH = 38;
  const padTop = spec.title ? 48 : 20;
  const padBottom = 20;
  const padLeft = 148;
  const padRight = 76;
  const height = Math.max(160, padTop + padBottom + spec.data.length * rowH);
  const plotW = width - padLeft - padRight;
  const maxVal = Math.max(1, ...spec.data.map((d) => Math.max(0, d.value)));

  const parts: string[] = [];
  if (spec.title) {
    parts.push(`<text x="${width / 2}" y="26" text-anchor="middle" font-size="16" font-weight="600" fill="currentColor">${escapeXml(spec.title)}</text>`);
  }

  spec.data.forEach((datum, index) => {
    const clamped = Math.max(0, datum.value);
    const barW = (clamped / maxVal) * plotW;
    const y = padTop + index * rowH + 6;
    const barH = 24;
    const color = datum.color ?? CHART_PALETTE[index % CHART_PALETTE.length];
    parts.push(`<text x="${padLeft - 12}" y="${(y + 16).toFixed(1)}" text-anchor="end" font-size="13" fill="currentColor" fill-opacity="0.88">${escapeXml(datum.label)}</text>`);
    parts.push(`<rect x="${padLeft}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${barH}" rx="4" fill="${escapeXml(color)}" />`);
    parts.push(`<text x="${(padLeft + barW + 8).toFixed(1)}" y="${(y + 16).toFixed(1)}" text-anchor="start" font-size="12" font-weight="600" fill="currentColor">${escapeXml(formatNumber(datum.value, spec.unit))}</text>`);
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${escapeXml(spec.title ?? "Horizontal bar chart")}">${parts.join("")}</svg>`;
}

function renderLineChart(spec: ChartSpec): string {
  const width = 640;
  const height = 320;
  const padTop = spec.title ? 52 : 28;
  const padBottom = 56;
  const padLeft = 56;
  const padRight = 32;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const values = spec.data.map((d) => d.value);
  const minVal = Math.min(0, ...values);
  const maxVal = Math.max(1, ...values);
  const span = Math.max(1e-6, maxVal - minVal);

  const parts: string[] = [];
  if (spec.title) {
    parts.push(`<text x="${width / 2}" y="26" text-anchor="middle" font-size="16" font-weight="600" fill="currentColor">${escapeXml(spec.title)}</text>`);
  }

  for (let tick = 0; tick <= 4; tick += 1) {
    const val = minVal + (span * tick) / 4;
    const y = padTop + plotH - (plotH * tick) / 4;
    parts.push(`<line x1="${padLeft}" y1="${y.toFixed(1)}" x2="${width - padRight}" y2="${y.toFixed(1)}" stroke="currentColor" stroke-opacity="0.14" stroke-dasharray="3 3" />`);
    parts.push(`<text x="${padLeft - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="currentColor" fill-opacity="0.65">${escapeXml(formatNumber(val, spec.unit))}</text>`);
  }

  const coords = spec.data.map((datum, index) => {
    const x = spec.data.length === 1 ? padLeft + plotW / 2 : padLeft + (plotW * index) / (spec.data.length - 1);
    const y = padTop + plotH - ((datum.value - minVal) / span) * plotH;
    return { x, y, datum };
  });

  const polyline = coords.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  parts.push(`<polyline fill="none" stroke="${CHART_PALETTE[0]}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" points="${polyline}" />`);

  for (const point of coords) {
    parts.push(`<circle cx="${point.x.toFixed(1)}" cy="${point.y.toFixed(1)}" r="4.5" fill="${CHART_PALETTE[0]}" />`);
    parts.push(`<text x="${point.x.toFixed(1)}" y="${(point.y - 10).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="600" fill="currentColor">${escapeXml(formatNumber(point.datum.value, spec.unit))}</text>`);
    parts.push(`<text x="${point.x.toFixed(1)}" y="${(padTop + plotH + 22).toFixed(1)}" text-anchor="middle" font-size="12" fill="currentColor" fill-opacity="0.82">${escapeXml(point.datum.label)}</text>`);
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${escapeXml(spec.title ?? "Line chart")}">${parts.join("")}</svg>`;
}

function renderPieChart(spec: ChartSpec): string {
  const width = 600;
  const height = 300;
  const cx = 180;
  const cy = spec.title ? 168 : 152;
  const radius = 104;
  const total = spec.data.reduce((sum, item) => sum + Math.max(0, item.value), 0) || 1;

  const parts: string[] = [];
  if (spec.title) {
    parts.push(`<text x="${width / 2}" y="28" text-anchor="middle" font-size="16" font-weight="600" fill="currentColor">${escapeXml(spec.title)}</text>`);
  }

  let currentAngle = -Math.PI / 2;
  spec.data.forEach((datum, index) => {
    const share = Math.max(0, datum.value) / total;
    const sweep = share * Math.PI * 2;
    const color = datum.color ?? CHART_PALETTE[index % CHART_PALETTE.length];

    if (share >= 0.9999) {
      parts.push(`<circle cx="${cx}" cy="${cy}" r="${radius}" fill="${escapeXml(color)}" />`);
    } else if (share > 0) {
      const endAngle = currentAngle + sweep;
      const x1 = cx + radius * Math.cos(currentAngle);
      const y1 = cy + radius * Math.sin(currentAngle);
      const x2 = cx + radius * Math.cos(endAngle);
      const y2 = cy + radius * Math.sin(endAngle);
      const largeArc = sweep > Math.PI ? 1 : 0;
      parts.push(`<path d="M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z" fill="${escapeXml(color)}" />`);
      currentAngle = endAngle;
    }

    const legendY = (spec.title ? 72 : 56) + index * 26;
    const pct = Math.round(share * 100);
    parts.push(`<rect x="330" y="${legendY - 11}" width="14" height="14" rx="3" fill="${escapeXml(color)}" />`);
    parts.push(`<text x="352" y="${legendY}" font-size="13" fill="currentColor">${escapeXml(datum.label)} (${escapeXml(formatNumber(datum.value, spec.unit))} · ${pct}%)</text>`);
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${escapeXml(spec.title ?? "Pie chart")}">${parts.join("")}</svg>`;
}

export function renderChartBlock(source: string): string {
  try {
    const spec = parseChartSpec(source);
    let svg: string;
    switch (spec.type) {
      case "hbar":
        svg = renderHorizontalBarChart(spec);
        break;
      case "line":
        svg = renderLineChart(spec);
        break;
      case "pie":
        svg = renderPieChart(spec);
        break;
      default:
        svg = renderBarChart(spec);
        break;
    }
    return `<figure class="silmaril-chart">${svg}</figure>\n`;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return `<pre class="silmaril-chart-error"><code>Chart error: ${escapeXml(message)}</code></pre>\n`;
  }
}
