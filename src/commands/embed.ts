import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, isAbsolute, join, resolve } from "node:path";
import { emitJsonFailure, emitJsonSuccess } from "../output.js";
import { embedMarkdownImages } from "../pipeline/embed.js";

export interface EmbedCommandOptions {
  out?: string;
  inPlace?: boolean;
  assetDir?: string[];
}

function defaultEmbeddedOutputPath(inputPath: string): string {
  const dir = dirname(inputPath);
  const ext = extname(inputPath) || ".md";
  const stem = basename(inputPath, ext);
  return join(dir, `${stem}.embedded${ext}`);
}

export async function embedCommand(input: string, opts: EmbedCommandOptions = {}): Promise<void> {
  let temporaryPath: string | null = null;
  try {
    const inputPath = isAbsolute(input) ? input : resolve(process.cwd(), input);
    const outputPath = opts.out
      ? (isAbsolute(opts.out) ? opts.out : resolve(process.cwd(), opts.out))
      : opts.inPlace
        ? inputPath
        : defaultEmbeddedOutputPath(inputPath);
    const markdown = readFileSync(inputPath, "utf8");
    const assetDirs = (opts.assetDir ?? []).map((dir) => (isAbsolute(dir) ? dir : resolve(process.cwd(), dir)));

    const result = await embedMarkdownImages(markdown, {
      baseDirectory: dirname(inputPath),
      assetDirs,
    });

    mkdirSync(dirname(outputPath), { recursive: true });
    temporaryPath = `${outputPath}.${process.pid}.tmp`;
    writeFileSync(temporaryPath, result.markdown, "utf8");
    if (existsSync(outputPath)) {
      unlinkSync(outputPath);
    }
    renameSync(temporaryPath, outputPath);
    temporaryPath = null;

    emitJsonSuccess("embed", {
      inputPath,
      outputPath,
      embeddedCount: result.embeddedCount,
      skippedCount: result.skippedCount,
      referenceCount: result.references.length,
    });
    process.exit(0);
  } catch (error) {
    if (temporaryPath && existsSync(temporaryPath)) {
      rmSync(temporaryPath, { force: true });
    }
    emitJsonFailure("embed", "embed-failed", error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}
