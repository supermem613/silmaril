export function validateBuildOutput(html: string): void {
  const issues: string[] = [];

  if (!html.includes("<html")) {
    issues.push("missing html document root");
  }
  if (!html.includes("<body")) {
    issues.push("missing body element");
  }
  if (html.lastIndexOf("</body>") === -1) {
    issues.push("missing closing body tag");
  }
  if (html.lastIndexOf("</html>") === -1) {
    issues.push("missing closing html tag");
  }
  if (html.length === 0 || !/\S/.test(html)) {
    issues.push("empty build output");
  }

  if (issues.length > 0) {
    throw new Error(issues.join("; "));
  }
}
