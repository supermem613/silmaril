import { transform } from 'esbuild';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const assets = fileURLToPath(new URL('../assets/typeset/', import.meta.url));
const entry = fileURLToPath(import.meta.resolve('harfbuzzjs'));

export const typesetBundle = {
  name: 'embed-typeset',
  setup(ctx) {
    ctx.onLoad({ filter: /src[\\/]typeset[\\/]fontData\.ts$/ }, async () => {
      const notices = await Promise.all([
        join(assets, 'Fraunces-OFL.txt'), join(assets, 'SpaceGrotesk-OFL.txt'),
        join(assets, 'HarfBuzz-COPYING.txt'), join(dirname(entry), '..', 'LICENSE'),
      ].map(file => readFile(file, 'utf8')));
      return {
        resolveDir: assets,
        contents: `/*! ${notices.join('\n\n')} */
          import fraunces from './Fraunces.ttf';
          import grotesk from './SpaceGrotesk.ttf';
          export function fontData(filename) {
            return (filename === 'Fraunces.ttf' ? fraunces : grotesk).buffer;
          }`,
      };
    });
    ctx.onLoad({ filter: /\.(ttf|wasm)$/ }, async ({ path }) => ({
      contents: await readFile(path), loader: 'binary',
    }));

    // The adapter and the shared pipeline must await and use the same WASM instance.
    ctx.onResolve({ filter: /^harfbuzzjs$/ }, () => ({ path: entry }));
    ctx.onLoad({ filter: /harfbuzzjs[\\/]dist[\\/]index\.mjs$/ }, async ({ path }) => {
      const source = await readFile(path, 'utf8');
      const init = 'init(await createHarfBuzz());';
      if (!source.includes(init)) {
        throw new Error('HarfBuzz initialization changed. Check the CommonJS bundle adapter.');
      }
      return {
        contents: source.replace(init, `import wasmBinary from './harfbuzz.wasm';
          export const ready = createHarfBuzz({ wasmBinary, locateFile: name => name }).then(init);`),
      };
    });
    ctx.onLoad({ filter: /harfbuzzjs[\\/]dist[\\/]harfbuzz\.js$/ }, async ({ path }) => {
      const { code } = await transform(await readFile(path, 'utf8'), {
        define: { process: 'undefined', 'import.meta.url': '""' },
      });
      return { contents: code };
    });
  },
};
