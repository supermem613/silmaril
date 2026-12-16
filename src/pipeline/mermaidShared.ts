export const MERMAID_INIT_OPTIONS = {
  startOnLoad: false,
  securityLevel: "strict",
  htmlLabels: false,
  flowchart: {
    htmlLabels: false,
    curve: "basis",
    rankSpacing: 80,
    nodeSpacing: 50,
  },
  theme: "base",
  themeVariables: {
    primaryColor: "rgba(103, 211, 194, 0.14)",
    primaryTextColor: "#67D3C2",
    secondaryColor: "rgba(103, 211, 194, 0.14)",
    tertiaryColor: "#14191D",
    lineColor: "#B2BDC3",
    edgeLabelBackground: "#14191D",
    clusterBkg: "#14191D",
    clusterBorder: "#354047",
    fontFamily: "Segoe UI Variable Text, Aptos, Segoe UI, sans-serif",
  },
} as const;

export function normalizeMermaidSvg(svg: string): string {
  let normalized = svg.replace(/\sstyle="max-width:\s*[^"]*"/, "");
  const viewBox = normalized.match(/viewBox="([^"]+)"/)?.[1];
  if (viewBox) {
    const values = viewBox.trim().split(/\s+/).map(Number);
    if (values.length >= 4 && values.every(Number.isFinite)) {
      const width = Math.max(1, Math.ceil(values[2]));
      const height = Math.max(1, Math.ceil(values[3]));
      const start = normalized.indexOf("<svg");
      const end = normalized.indexOf(">", start);
      if (start >= 0 && end >= 0) {
        let attrs = normalized
          .slice(start + 4, end)
          .replace(/\s(?:width|height|role|aria-label|preserveAspectRatio)="[^"]*"/g, "");
        attrs = attrs.replace(/\sclass="[^"]*"/g, "");
        normalized = `${normalized.slice(0, start)}<svg${attrs} class="engineering-mermaid" width="${width}" height="${height}" role="img" aria-label="Mermaid diagram" preserveAspectRatio="xMidYMid meet"${normalized.slice(end)}`;
        return normalized;
      }
    }
  }
  if (!normalized.includes('class="engineering-mermaid"')) {
    normalized = normalized.replace(/<svg/, '<svg class="engineering-mermaid"');
  }
  normalized = normalized.replace(/\sstyle="max-width:\s*[^"]*"/, "");
  return normalized;
}
