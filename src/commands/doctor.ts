import { emitJsonFailure, emitJsonSuccess } from "../output.js";
import { findMermaidBrowser } from "../pipeline/mermaidReal.js";

// CheckResult shape is the convention across rotunda/reflux/kash/sp-tools.
// Keep it stable: tooling and `--json` consumers depend on it.
export interface CheckResult {
  name: string;
  ok: boolean;
  detail: string;
  hint?: string;
}

function checkNode(): CheckResult {
  const major = parseInt(process.versions.node.split(".")[0], 10);
  if (major < 22) {
    return {
      name: "node",
      ok: false,
      detail: `Node ${process.versions.node} (need >=22)`,
      hint: "Install Node 22 or later from https://nodejs.org",
    };
  }
  return { name: "node", ok: true, detail: `Node ${process.versions.node}` };
}

async function checkBrowser(): Promise<CheckResult> {
  const selection = await findMermaidBrowser();
  if (!selection) {
    return {
      name: "browser",
      ok: false,
      detail: "No Chromium, Chrome, or Edge browser found for Mermaid rendering and PDF export",
      hint: "Run `npx playwright-core install chromium` or install Microsoft Edge / Google Chrome",
    };
  }
  return {
    name: "browser",
    ok: true,
    detail: `${selection.browserSource}: ${selection.executablePath}`,
  };
}

export async function runChecks(): Promise<CheckResult[]> {
  return [
    checkNode(),
    await checkBrowser(),
  ];
}

export async function doctorCommand(_opts: { json?: boolean }): Promise<void> {
  try {
    const results = await runChecks();
    const allOk = results.every((r) => r.ok);

    emitJsonSuccess("doctor", { ok: allOk, checks: results });
    process.exit(allOk ? 0 : 1);
  } catch (error) {
    const hint = error instanceof Error ? error.message : String(error);
    emitJsonFailure("doctor", "doctor-failed", hint);
    process.exit(1);
  }
}
