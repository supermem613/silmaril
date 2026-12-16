import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, isAbsolute, join, resolve } from 'node:path';

export const SILMARIL_NOT_IMPLEMENTED_INLINE = "SILMARIL_NOT_IMPLEMENTED_INLINE";

// Typical slide images are 50 KB–5 MB; 20 MiB gives 4x headroom while blocking runaway downloads.
export const DEFAULT_FETCH_TIMEOUT_MS = 15_000;
export const DEFAULT_MAX_IMAGE_BYTES = 20 * 1024 * 1024;

export interface InlineResult {
  markdown: string;
}

const BASE64_DATA_URI_HEADER = /^data:(image\/(?:png|jpeg|gif|svg\+xml|webp|avif));base64$/i;
const BASE64_PAYLOAD_PATTERN = /^[a-z\d+/=]+$/i;
const WHITESPACE_PATTERN = /\s/;

export function normalizeImageDataUri(reference: string): string | null {
  const trimmed = reference.trim();
  const commaIndex = trimmed.indexOf(',');
  if (commaIndex === -1 || commaIndex >= trimmed.length - 1) {
    return null;
  }
  const header = trimmed.slice(0, commaIndex);
  const headerMatch = header.match(BASE64_DATA_URI_HEADER);
  if (headerMatch) {
    const rawPayload = trimmed.slice(commaIndex + 1);
    const hasWhitespace = WHITESPACE_PATTERN.test(rawPayload);
    const compactPayload = hasWhitespace ? rawPayload.replace(/\s+/g, '') : rawPayload;
    if (compactPayload.length > 0 && BASE64_PAYLOAD_PATTERN.test(compactPayload)) {
      const normalizedHeader = `data:${headerMatch[1].toLowerCase()};base64`;
      return !hasWhitespace && header === normalizedHeader ? trimmed : `${normalizedHeader},${compactPayload}`;
    }
    return null;
  }

  const utf8SvgMatch = trimmed.match(/^data:image\/svg\+xml(?:;charset=utf-8|;utf8)?,([\s\S]+)$/i);
  if (utf8SvgMatch && !/^base64,/i.test(utf8SvgMatch[1])) {
    try {
      const decoded = decodeURIComponent(utf8SvgMatch[1]);
      return `data:image/svg+xml;base64,${Buffer.from(decoded, 'utf8').toString('base64')}`;
    } catch {
      return `data:image/svg+xml;base64,${Buffer.from(utf8SvgMatch[1], 'utf8').toString('base64')}`;
    }
  }

  return null;
}

function isRemoteReference(reference: string): boolean {
  if (/^[a-z]:[\\/]/i.test(reference)) {
    return false;
  }
  return /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(reference);
}

function normalizeReference(reference: string): string {
  const trimmed = reference.trim();
  const withoutBraces = trimmed.replace(/^<|>$/g, '');
  const withoutHash = withoutBraces.split('#')[0] ?? withoutBraces;
  const withoutQuery = withoutHash.split('?')[0] ?? withoutHash;
  return withoutQuery;
}

function inferMimeType(resolvedPath: string): string {
  const lowerPath = resolvedPath.toLowerCase();
  if (lowerPath.endsWith('.png')) {
    return 'image/png';
  }
  if (lowerPath.endsWith('.jpg') || lowerPath.endsWith('.jpeg')) {
    return 'image/jpeg';
  }
  if (lowerPath.endsWith('.gif')) {
    return 'image/gif';
  }
  if (lowerPath.endsWith('.svg')) {
    return 'image/svg+xml';
  }
  if (lowerPath.endsWith('.webp')) {
    return 'image/webp';
  }
  if (lowerPath.endsWith('.avif')) {
    return 'image/avif';
  }
  if (lowerPath.endsWith('.woff')) {
    return 'font/woff';
  }
  if (lowerPath.endsWith('.woff2')) {
    return 'font/woff2';
  }
  if (lowerPath.endsWith('.ttf')) {
    return 'font/ttf';
  }
  if (lowerPath.endsWith('.otf')) {
    return 'font/otf';
  }

  return 'application/octet-stream';
}

function findFileByName(directory: string, targetName: string, maxDepth = 4): string | null {
  if (!existsSync(directory) || maxDepth < 0) {
    return null;
  }
  let entries;
  try {
    entries = readdirSync(directory, { withFileTypes: true });
  } catch {
    return null;
  }
  const lowerTarget = targetName.toLowerCase();
  for (const entry of entries) {
    if (entry.isFile() && entry.name.toLowerCase() === lowerTarget) {
      return join(directory, entry.name);
    }
  }
  if (maxDepth === 0) {
    return null;
  }
  for (const entry of entries) {
    if (!entry.isDirectory()) {
      continue;
    }
    if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === '.sd' || entry.name === 'dist') {
      continue;
    }
    const nested = findFileByName(join(directory, entry.name), targetName, maxDepth - 1);
    if (nested) {
      return nested;
    }
  }
  return null;
}

export function resolveAssetInDirectories(
  reference: string,
  baseDirectory: string,
  assetDirs: readonly string[] = [],
): string | null {
  const decoded = decodeURIComponent(normalizeReference(reference));
  if (isAbsolute(decoded)) {
    return existsSync(decoded) ? decoded : null;
  }

  const candidateDirs = [
    baseDirectory,
    ...assetDirs.map((dir) => (isAbsolute(dir) ? dir : resolve(baseDirectory, dir))),
    resolve(baseDirectory, 'assets'),
  ];

  for (const dir of candidateDirs) {
    const direct = resolve(dir, decoded);
    if (existsSync(direct)) {
      return direct;
    }
  }

  // Fallback for bare wikilink filenames (e.g., ![[diagram.png]] inside an attachments subfolder).
  if (!decoded.includes('/') && !decoded.includes('\\')) {
    const targetName = basename(decoded);
    for (const dir of candidateDirs) {
      const found = findFileByName(dir, targetName, 3);
      if (found) {
        return found;
      }
    }
  }

  return null;
}

function resolveAssetPath(reference: string, baseDirectory: string, assetDirs: readonly string[] = []): string {
  const found = resolveAssetInDirectories(reference, baseDirectory, assetDirs);
  if (found) {
    return found;
  }
  const assetPath = decodeURIComponent(normalizeReference(reference));
  if (isAbsolute(assetPath)) {
    return assetPath;
  }

  return resolve(baseDirectory, assetPath);
}

export function inlineImage(
  reference: string,
  baseDirectory: string,
  assetDirs: readonly string[] = [],
): string {
  const normalizedDataUri = normalizeImageDataUri(reference);
  if (normalizedDataUri) {
    return normalizedDataUri;
  }

  const normalizedReference = normalizeReference(reference);
  if (isRemoteReference(normalizedReference)) {
    throw new Error(`Remote asset reference is not allowed: ${normalizedReference}`);
  }

  const resolvedPath = resolveAssetPath(normalizedReference, baseDirectory, assetDirs);
  const assetBytes = readFileSync(resolvedPath);
  return `data:${inferMimeType(resolvedPath)};base64,${assetBytes.toString('base64')}`;
}

export interface FetchImageOptions {
  timeoutMs?: number;
  maxBytes?: number;
  assetDirs?: readonly string[];
}

async function fetchImage(reference: string, options: FetchImageOptions = {}): Promise<string> {
  const timeoutMs = options.timeoutMs ?? DEFAULT_FETCH_TIMEOUT_MS;
  const maxBytes = options.maxBytes ?? DEFAULT_MAX_IMAGE_BYTES;
  try {
    const response = await fetch(reference, { signal: AbortSignal.timeout(timeoutMs) });
    if (!response.ok) {
      await response.body?.cancel();
      throw new Error(`HTTP ${response.status}`);
    }

    const mimeType = (response.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
    if (!/^image\/(?:png|jpeg|gif|svg\+xml|webp|avif)$/.test(mimeType)) {
      await response.body?.cancel();
      throw new Error(`unsupported image media type ${mimeType || "(missing)"}`);
    }

    const contentLengthHeader = response.headers.get("content-length");
    if (contentLengthHeader) {
      const declaredLength = Number(contentLengthHeader);
      if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
        await response.body?.cancel();
        throw new Error(`image exceeds maximum size of ${maxBytes} bytes`);
      }
    }

    let bytes: Buffer;
    if (response.body) {
      const reader = response.body.getReader();
      const chunks: Uint8Array[] = [];
      let totalBytes = 0;
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            break;
          }
          if (value && value.byteLength > 0) {
            totalBytes += value.byteLength;
            if (totalBytes > maxBytes) {
              await reader.cancel();
              throw new Error(`image exceeds maximum size of ${maxBytes} bytes`);
            }
            chunks.push(value);
          }
        }
      } finally {
        reader.releaseLock();
      }
      bytes = Buffer.concat(chunks, totalBytes);
    } else {
      bytes = Buffer.from(await response.arrayBuffer());
      if (bytes.length > maxBytes) {
        throw new Error(`image exceeds maximum size of ${maxBytes} bytes`);
      }
    }

    if (bytes.length === 0) {
      throw new Error("empty image response");
    }
    return `data:${mimeType};base64,${bytes.toString("base64")}`;
  } catch (error) {
    throw new Error(`Unable to load image ${reference}: ${error instanceof Error ? error.message : String(error)}`, {
      cause: error,
    });
  }
}

export function createAsyncImageResolver(
  baseDirectory: string,
  options: FetchImageOptions = {},
): (source: string) => Promise<string> {
  const images = new Map<string, Promise<string>>();
  const assetDirs = options.assetDirs ?? [];
  return (source) => {
    let image = images.get(source);
    if (!image) {
      image = /^https?:\/\//i.test(source)
        ? fetchImage(source, options)
        : Promise.resolve().then(() => inlineImage(source, baseDirectory, assetDirs));
      images.set(source, image);
    }
    return image;
  };
}

export function inlineMarkdown(
  markdown: string,
  baseDirectory = process.cwd(),
  assetDirs: readonly string[] = [],
): InlineResult {
  const imagePattern = /!\[([^\]]*)\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)/g;
  const lines = markdown.split(/\r?\n/);
  let inFence = false;
  let fenceChar: string | null = null;
  const updatedLines = lines.map((line) => {
    const fence = line.trim().match(/^(`{3,}|~{3,})/);
    if (fence) {
      const char = fence[1][0];
      if (!inFence) {
        inFence = true;
        fenceChar = char;
      } else if (fenceChar === char) {
        inFence = false;
        fenceChar = null;
      }
      return line;
    }
    if (inFence) {
      return line;
    }
    return line.replace(imagePattern, (_fullMatch, altText: string, reference: string) => {
      return `![${altText}](${inlineImage(reference, baseDirectory, assetDirs)})`;
    });
  });

  return { markdown: updatedLines.join('\n') };
}
