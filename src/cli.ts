#!/usr/bin/env node

import { Command } from "commander";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const packagePath = join(dirname(fileURLToPath(import.meta.url)), "..", "package.json");
const version = (JSON.parse(readFileSync(packagePath, "utf8")) as { version: string }).version;
const program = new Command();

program
  .name("silmaril")
  .description("A deterministic Markdown pipeline for presentations and scrolling documents")
  .version(version);

program
  .command("doctor")
  .description("Verify environment and configuration")
  .option("--json", "Emit machine-readable JSON instead of human output")
  .action(async (opts: { json?: boolean }) => {
    const { doctorCommand } = await import("./commands/doctor.js");
    await doctorCommand(opts);
  });

program
  .command("schema [path...]")
  .description("Emit the machine-readable command catalog")
  .option("--summary", "Return only version, command count, and command paths")
  .action(async (pathArgs: string[] | undefined, opts: { summary?: boolean }) => {
    const { schemaCommand } = await import("./commands/schema.js");
    await schemaCommand(pathArgs ?? [], opts, version);
  });

function collectOption(value: string, previous: string[]): string[] {
  return [...previous, value];
}

function parseThemeFlag(raw: string | undefined): "dark" | "light" | undefined {
  if (raw === undefined) {
    return undefined;
  }
  const normalized = raw.trim().toLowerCase();
  if (normalized === "dark" || normalized === "light") {
    return normalized;
  }
  console.error(`Invalid --theme value: ${raw}. Expected "dark" or "light".`);
  process.exit(1);
}

program
  .command("publish <input>")
  .description("Publish a Markdown presentation or scrolling document as a single HTML file")
  .option("--out <file>", "Write the HTML to a file instead of the system temp directory")
  .option("--open", "Open the generated HTML in the default application")
  .option("--theme <theme>", "Override initial deck theme (dark or light)")
  .option("--asset-dir <dir>", "Additional directory to search for relative images and wikilinks", collectOption, [])
  .action(async (input: string, opts: { out?: string; open?: boolean; theme?: string; assetDir?: string[] }) => {
    const { publishCommand } = await import("./commands/publish.js");
    await publishCommand(input, { ...opts, theme: parseThemeFlag(opts.theme) });
  });

program
  .command("serve <input>")
  .description("Serve a Markdown presentation or scrolling document locally with live reload")
  .option("--port <port>", "Port to listen on", String(5173))
  .option("--open", "Open the presentation in the default browser")
  .option("--theme <theme>", "Override initial deck theme (dark or light)")
  .option("--asset-dir <dir>", "Additional directory to search for relative images and wikilinks", collectOption, [])
  .action(async (input: string, opts: { port?: string; open?: boolean; theme?: string; assetDir?: string[] }) => {
    const { serveCommand } = await import("./commands/serve.js");
    const port = opts.port === undefined ? undefined : Number.parseInt(opts.port, 10);
    if (port !== undefined && (!Number.isInteger(port) || port < 0 || port > 65535)) {
      console.error(`Invalid --port value: ${opts.port}`);
      process.exit(1);
    }
    await serveCommand(input, { port, open: opts.open, theme: parseThemeFlag(opts.theme), assetDir: opts.assetDir });
  });

program
  .command("embed <input>")
  .description("Embed referenced images as bottom-of-file Markdown reference data URIs")
  .option("--out <file>", "Write the self-contained Markdown to a new file")
  .option("--in-place", "Rewrite the input Markdown file in place")
  .option("--asset-dir <dir>", "Additional directory to search for relative images and wikilinks", collectOption, [])
  .action(async (input: string, opts: { out?: string; inPlace?: boolean; assetDir?: string[] }) => {
    const { embedCommand } = await import("./commands/embed.js");
    await embedCommand(input, opts);
  });

program
  .command("export <input>")
  .description("Export a Markdown presentation as a slide-per-page PDF")
  .option("--pdf", "Export as PDF (default)")
  .option("--out <file>", "Output PDF path (defaults to <input>.pdf)")
  .option("--theme <theme>", "Override initial deck theme (dark or light)")
  .option("--asset-dir <dir>", "Additional directory to search for relative images and wikilinks", collectOption, [])
  .action(async (input: string, opts: { pdf?: boolean; out?: string; theme?: string; assetDir?: string[] }) => {
    const { exportCommand } = await import("./commands/export.js");
    await exportCommand(input, { ...opts, theme: parseThemeFlag(opts.theme) });
  });

program
  .command("update")
  .description("Self-update with git pull, npm install, and rebuild")
  .option("--json", "Emit machine-readable JSON instead of human output")
  .action(async (opts: { json?: boolean }) => {
    const { updateCommand } = await import("./commands/update.js");
    await updateCommand(opts);
  });

if (process.argv.slice(2).length === 0) {
  process.stdout.write(`silmaril v${version}\n\n`);
  program.outputHelp();
  process.exit(0);
}

program.parseAsync(process.argv).catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
