import { readdirSync, readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const repoRoot = fileURLToPath(new URL('../..', import.meta.url));
const readDoc = (relativePath: string) => readFileSync(new URL(relativePath, import.meta.url), 'utf8');

function collectMarkdownFiles(directory: string): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const fullPath = join(directory, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectMarkdownFiles(fullPath));
    } else if (entry.name.toLowerCase().endsWith('.md')) {
      results.push(fullPath);
    }
  }
  return results;
}

test('all documentation files use UPPER-CASE with hyphens and lowercase .md', () => {
  const docFiles = [
    ...readdirSync(repoRoot)
      .filter((name) => name.toLowerCase().endsWith('.md'))
      .map((name) => join(repoRoot, name)),
    ...collectMarkdownFiles(join(repoRoot, 'docs')),
    ...readdirSync(join(repoRoot, 'obsidian'))
      .filter((name) => name.toLowerCase().endsWith('.md'))
      .map((name) => join(repoRoot, 'obsidian', name)),
    ...collectMarkdownFiles(join(repoRoot, 'obsidian', 'docs')),
    join(repoRoot, 'assets', 'vendor', 'README.md'),
    join(repoRoot, 'fixtures', 'README.md'),
  ];

  assert.ok(docFiles.length >= 9, 'expected to verify repository documentation files');
  for (const filePath of docFiles) {
    const fileName = filePath.split(/[\\/]/).pop() ?? '';
    assert.match(
      fileName,
      /^[A-Z0-9]+(?:-[A-Z0-9]+)*\.md$/,
      `expected doc filename to use UPPER-CASE with hyphens and lowercase .md: ${filePath}`,
    );
  }
});

test('documentation covers the serve, live reload, version, and emphasis workflow', () => {
  const readme = readDoc('../../README.md');
  const authoring = readDoc('../../docs/AUTHORING.md');
  const docs = [
    ['README.md', readme],
    ['docs/AUTHORING.md', authoring],
  ] as const;

  assert.match(readme, /\| `silmaril publish <input>` \|/i, "README should document silmaril publish in the command table");
  assert.match(readme, /`publish` accepts `--out <file>` and `--open`/i, "README should describe publish in prose");

  for (const [name, content] of docs) {
    assert.match(content, /focused/i, `${name} should describe the focused-slide flow`);
    assert.match(content, /silmaril serve/i, `${name} should document the serve command`);
    assert.match(content, /live reload/i, `${name} should describe live reload`);
    assert.match(content, /your own editor/i, `${name} should say editing happens in your own editor`);
    assert.match(content, /source of truth/i, `${name} should describe the durable source of truth`);
    assert.match(content, /silmaril · <version>/i, `${name} should document the version signature`);
    assert.match(content, /WCAG AA/i, `${name} should mention WCAG AA contrast`);
  }
});

test('documentation covers the output directive and presentation default', () => {
  const readme = readDoc('../../README.md');
  const authoring = readDoc('../../docs/AUTHORING.md');
  const schema = readDoc('../../docs/SCHEMA.md');

  for (const [name, content] of [
    ['README.md', readme],
    ['docs/AUTHORING.md', authoring],
  ] as const) {
    assert.match(content, /:::silmaril document/, `${name} should document the document directive`);
    assert.match(content, /:::silmaril presentation/, `${name} should document the explicit presentation directive`);
    assert.match(content, /presentation remains the default|defaults to presentation|without an output directive|omit the directive/i, `${name} should document the presentation default`);
  }

  assert.match(schema, /"type": "presentation"/, 'schema should document the publish output type');
  assert.match(schema, /`type` is `"presentation"`/, 'schema should explain presentation and document types');
});

test('AUTHORING.md documents the canonical authoring feature set and disabled constructs', () => {
  const authoring = readDoc('../../docs/AUTHORING.md');

  for (const pattern of [
    /Blockquotes/i,
    /`> Quote`/,
    /`###` through `######`/,
    /:::silmaril document/,
    /:::section/,
    /:::footer left/,
    /:::columns/,
    /==text==/,
    /~~text~~/,
    /`!\[alt\]\(path\)`/,
    /`!\[\[image\.png\]\]`/,
    /Internal slide\/section links/i,
    /Document intro/i,
    /Not supported by design/i,
    /Raw HTML/i,
    /YAML frontmatter/i,
  ]) {
    assert.match(authoring, pattern, `docs/AUTHORING.md should document ${pattern}`);
  }
});
