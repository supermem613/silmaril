import type { Editor } from 'obsidian';

export type SilmarilSnippetId =
  | 'columns'
  | 'section'
  | 'grid'
  | 'notes'
  | 'svg'
  | 'chart'
  | 'iso';

export interface SilmarilSnippetDefinition {
  readonly id: SilmarilSnippetId;
  readonly commandId: string;
  readonly name: string;
  readonly template: string;
}

export const SILMARIL_SNIPPETS: readonly SilmarilSnippetDefinition[] = [
  {
    id: 'columns',
    commandId: 'insert-silmaril-columns',
    name: 'Insert columns block',
    template: ':::columns\nLeft column\n\n---\n\nRight column\n:::\n',
  },
  {
    id: 'section',
    commandId: 'insert-silmaril-section',
    name: 'Insert section divider',
    template: '## Section title\n\n:::section\nSection subtitle\n:::\n',
  },
  {
    id: 'grid',
    commandId: 'insert-silmaril-grid',
    name: 'Insert grid block',
    template: ':::grid 3\n### Card 1\nDetails\n\n---\n\n### Card 2\nDetails\n\n---\n\n### Card 3\nDetails\n:::\n',
  },
  {
    id: 'notes',
    commandId: 'insert-silmaril-notes',
    name: 'Insert speaker notes',
    template: ':::notes\nKey talking points for this slide.\n:::\n',
  },
  {
    id: 'svg',
    commandId: 'insert-silmaril-svg',
    name: 'Insert inline SVG block',
    template:
      '```svg\n<svg viewBox="0 0 320 120" xmlns="http://www.w3.org/2000/svg">\n  <rect x="8" y="8" width="304" height="104" rx="12" fill="none" stroke="currentColor" stroke-width="2" />\n  <text x="160" y="66" text-anchor="middle" fill="currentColor" font-size="18">Diagram</text>\n</svg>\n```\n',
  },
  {
    id: 'chart',
    commandId: 'insert-silmaril-chart',
    name: 'Insert chart block',
    template:
      '```chart\ntype: bar\ntitle: Quarterly Metrics\nQ1: 42\nQ2: 68\nQ3: 84\nQ4: 96\n```\n',
  },
  {
    id: 'iso',
    commandId: 'insert-silmaril-iso',
    name: 'Insert isometric diagram block',
    template:
      '```iso\ntitle: Request path\nwidth: auto\nparts:\n  - id: gateway\n    x: 0\n    y: 0\n    w: 54\n    d: 38\n    h: 16\n    r: 3\n    state: on\n    label:\n      name: Gateway\n      value: TLS + auth\n  - id: worker\n    x: 86\n    y: 0\n    w: 54\n    d: 38\n    h: 16\n    r: 3\n    label:\n      name: Worker\n      value: 12 replicas\n  - id: db\n    type: cylinder\n    x: 184\n    y: 19\n    radius: 18\n    h: 9\n    stack: 3\n    ring: true\n    label:\n      name: Storage\n      value: 3 volumes\ncables:\n  - from: gateway\n    to: worker\n    state: on\n  - from: worker\n    to: db\n```\n',
  },
];

export function insertSnippetIntoEditor(editor: Pick<Editor, 'getCursor' | 'getLine' | 'replaceSelection'>, snippet: SilmarilSnippetDefinition): void {
  const cursor = editor.getCursor();
  const currentLine = editor.getLine(cursor.line);
  const needsLeadingNewline = cursor.ch > 0 || currentLine.trim().length > 0;
  const prefix = needsLeadingNewline ? '\n\n' : '';
  editor.replaceSelection(`${prefix}${snippet.template}`);
}
