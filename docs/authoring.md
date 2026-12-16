# Silmaril authoring specification

This document is the canonical reference for Markdown authoring in Silmaril. Silmaril converts one Markdown file into a self-contained offline HTML presentation or single-page scrolling document.

````markdown
# Architecture review

How requests move from the gateway to storage

## Request path

1. The gateway authenticates the caller.
2. The API validates the request.
3. The worker persists the result.

> All steps stay idempotent across retries.

## Failure handling

```mermaid
flowchart LR
  Request --> API
  API --> Queue
  Queue --> Worker
```
````

## Feature matrix

| Category | Feature | Syntax | Notes |
| --- | --- | --- | --- |
| Structure | Deck / document title | `# Title` | Optional; defaults to filename; plain text (HTML-escaped). |
| Structure | Deck / document subtitle | First plain-text paragraph directly after `#` | Optional; plain text; preserves line breaks; only blank lines allowed between `#` and subtitle. |
| Structure | Document intro | Markdown before first `##` (`document` mode) | Optional; renders everything after title/subtitle (minus directives and leading YAML frontmatter) above the first `##` section. |
| Structure | Slide / section | `## Heading` | Unit of content; generates stable slug IDs (`-2`, `-3` on duplicates); optional in `document` mode when intro content is present. |
| Directive | Output mode | `:::silmaril document` / `:::silmaril presentation` | Preamble only; empty body; defaults to `presentation` when omitted. |
| Directive | Section slide | `:::section` ... `:::` | Entire body under `##`; optional plain-text subtitle; centered layout. |
| Directive | Deck footer | `:::footer left` / `:::footer right` | Preamble only (after `#`); one inline-Markdown line per side. |
| Directive | Side-by-side columns | `:::columns` ... `---` ... `:::` | Inside slide/section/intro bodies; equal-width columns; recursive Markdown. |
| Block | Paragraphs & line breaks | Blank line; trailing `\` or two spaces | Standard CommonMark paragraphs and `<br>` hard breaks. |
| Block | Sub-headings | `###` through `######` | Headings inside slide/section bodies. |
| Block | Blockquotes | `> Quote`, `>> Nested` | Multi-paragraph and nested quotes supported; styled with accent border in both presentation cards and document sections. |
| Block | Lists | `-`, `*`, `+`, `1.` | Unordered, ordered, and nested lists. |
| Block | Tables | GFM pipe tables | Header row plus optional `:---`, `:---:`, `---:` column alignment. |
| Block | Horizontal rule | `---`, `***`, `___` | Thematic break outside `:::columns` (inside `:::columns`, `---` splits columns). |
| Block | Code blocks | `` ```lang ``, `~~~lang`, 4-space indent | Syntax highlighted via `highlight.js`; unknown languages fall back to plain text. |
| Block | Mermaid diagrams | `` ```mermaid `` | Full Mermaid v12 via headless browser (`publish`, `serve`, Obsidian, `renderAsync`); built-in flowchart renderer in sync `render()`. |
| Inline | Strong emphasis | `**bold**`, `__bold__` | Styled in amber with WCAG AA contrast across dark and light modes. |
| Inline | Italic emphasis | `*italic*`, `_italic_` | Standard emphasis (`<em>`). |
| Inline | Highlight | `==text==` | Renders `<mark>`; single line only; inner text is literal (no nested Markdown). |
| Inline | Strikethrough | `~~text~~` | Renders `<s>`. |
| Inline | Inline code | `` `code` `` | Escaped literally inside `<code>`. |
| Links | External & mailto links | `[label](https://...)`, `[label](mailto:...)`, `<https://...>` | Opens in a new tab (`target="_blank" rel="noreferrer noopener"`). |
| Links | Internal slide/section links | `[label](#slide-slug)` | Same-document anchor targeting a slide or section slug ID. |
| Images | Standard & reference images | `![alt](path)`, `![alt][ref]`, `![alt](<path with spaces.png>)` | Local files, `data:image/...` URIs, and remote HTTP/HTTPS URLs (async/CLI/Obsidian) embedded as base64. |
| Images | Obsidian wiki embeds | `![[image.png]]`, `![[image.png\|alt]]`, `![[image.png\|300x200]]` | Opt-in via `resolveWikiImage` (enabled automatically in the Obsidian plugin). |
| Disabled | Raw HTML, bare URLs, smart quotes, relative links, task checkboxes, footnotes, math, YAML frontmatter | — | Escaped, stripped to plain text, or left literal by design (see [Not supported](#not-supported-by-design)). |

---

## 1. Document structure

### YAML frontmatter

Optional leading YAML frontmatter (`---` ... `---`) sets deck metadata:

- `theme`: `dark` or `light` (sets the default theme when `--theme` is not passed)
- `title`, `subtitle`: fallback title/subtitle when not provided after `#`
- `assets`: single path or list of directories searched for relative and wikilink images
- `footer` (`left` / `right`) or `footer-left` / `footer-right`: fallback footer lines

Unknown frontmatter keys are ignored.

### Title (`#`)

- Use one optional `#` heading for the presentation or document title.
- When `#` is omitted, Silmaril uses the Markdown filename (or `options.title` / `"presentation"` in the library API).
- The title is plain text: Markdown syntax and HTML characters are escaped literally.
- Headings inside fenced code blocks (`` ``` `` or `~~~`) remain code and do not set the title or start slides.

### Subtitle

- A plain-text paragraph immediately below the `#` title (before the first `##` heading) is an optional subtitle. Only blank lines are allowed between `#` and the subtitle paragraph.
- Physical line breaks inside that paragraph become `<br>` line breaks in the output.
- The subtitle is plain text: Markdown formatting and HTML are displayed literally.
- If a directive (`:::silmaril`, `:::footer`) or Markdown block comes directly after `#`, Silmaril sets no subtitle. Block constructs that do not become subtitles and terminate a subtitle paragraph are: blockquotes (`>`), lists (`-`, `+`, `*`, `1.`), headings (`#`–`######`), code fences (`` ``` ``, `~~~`), 4-space indented code, HTML comments (`<!--`), thematic breaks (`---`, `***`, `___`), pipe tables (`|`), images (`![`), and `:::` directives.
- In presentation mode, the subtitle appears on the board overview below the title in muted text without changing the browser `<title>`, slide count, or focused-slide view, and later preamble content is ignored. In document mode, the subtitle appears in the document header below the title, and all remaining preamble content renders as Markdown below the header.

### Document intro (preamble content)

In **document mode** (`:::silmaril document`), Silmaril removes `:::silmaril`, `:::footer`, and any leading YAML frontmatter (`--- ... ---`), then renders all remaining content after the title and optional immediate subtitle (and before the first `##` heading) as normal Markdown directly below the document header.

- All standard Markdown constructs work in the document intro: blockquotes (`>`), paragraphs, lists, tables, code blocks, Mermaid diagrams, links, images, and `:::columns`.
- The document intro does not increment `slideCount` or create a `##` section anchor. Documents without any `##` headings still render their intro content.
- In **presentation mode**, preamble content after the optional subtitle is ignored.

**Example: immediate subtitle plus `> TL;DR:` intro (with YAML frontmatter)**

```markdown
---
tags: [cutover]
---
# Production cutover
Dec 2026

:::silmaril document
:::

> TL;DR: Traffic shifts in two stages with ==zero downtime==.

This note tracks the cutover plan and rollback checks.

## Stage 1

Drain the legacy cluster.
```

In this example:
- Leading YAML frontmatter (`--- ... ---`) is ignored.
- `Dec 2026` comes directly after `# Production cutover`, so it renders as the document subtitle.
- `:::silmaril document` is consumed as a directive.
- The `> TL;DR:` blockquote and paragraph render as normal Markdown above `## Stage 1`.

**Example: directive directly after `#` (no subtitle, rich Markdown lead)**

```markdown
# Design review

:::silmaril document
:::

This **design** replaces the legacy router before Q2.

## Context

Current latency exceeds the target budget.
```

In this example, `:::silmaril document` appears immediately after `# Design review`, so Silmaril sets no plain-text subtitle and renders `This **design** replaces the legacy router before Q2.` as formatted Markdown.

### Slides and sections (`##`)

- Each `##` heading outside a fenced code block starts a slide (presentation mode) or a natural-height section (document mode).
- Each heading receives a deterministic slug ID (lowercased, non-alphanumeric runs collapsed to `-`). Repeated titles receive numbered suffixes in source order (`overview`, `overview-2`, `overview-3`).
- In presentation mode, content before the first `##` heading is preamble only and does not create a slide. In document mode, remaining preamble content renders as an untitled intro above the first `##` section.

---

## 2. Silmaril directives (`:::`)

Silmaril uses `:::` block directives for layout and document metadata because raw HTML passthrough is disabled (`html: false`).

### Output type (`:::silmaril`)

Without an output directive, Silmaril defaults to presentation output. Place an explicit directive in the title preamble before the first `##` heading to choose the output mode:

```markdown
# Architecture review

:::silmaril document
:::

## Context

Natural-height document content.
```

- Supported values: `:::silmaril presentation` and `:::silmaril document`.
- Rules: must appear before the first `##` heading, must contain no body text, must close with `:::`, and may appear at most once. Missing types, unknown types, non-empty bodies, unterminated blocks, and duplicates are rejected with an error.

### Section slides (`:::section`)

Use `:::section` directly below a `##` heading to create a centered divider slide or section header:

```markdown
## Architecture
:::section
Paths, storage, and recovery
:::
```

Leave the block empty for a title-only section slide:

```markdown
## Architecture
:::section
:::
```

- The optional body is plain text: line breaks are preserved, and Markdown formatting is displayed literally.
- Rules: `:::section` must be the entire body of the slide. An unterminated block or any text after the closing `:::` is rejected with an error.

### Deck-wide footers (`:::footer`)

Place `:::footer left` and/or `:::footer right` blocks in the title preamble (after the `#` title, before the first `##` heading):

```markdown
# Architecture review

Engineering design review

:::footer left
![Logo](./logo.png) Acme Engineering
:::

:::footer right
Internal · 2026
:::

## Request path
```

- Each side is optional and accepts exactly one non-empty line rendered as inline Markdown (including local, embedded, or remote images, emphasis, highlight, strikethrough, and links).
- Rules: duplicate sides, unknown sides, nested blocks, unterminated blocks, empty blocks, and multiline content are rejected with an error.
- Presentation output: footers stay fixed in the bottom-left and bottom-right viewport corners across the board overview and focused slides without consuming slide-card space.
- Document output: footers appear once at the end of the document in normal flow and do not repeat between sections.

### Side-by-side columns (`:::columns`)

Use `:::columns` inside any slide or document section body to render equal-width side-by-side columns:

```markdown
:::columns
Left column body with paragraphs, lists, and **emphasis**.

---

Right column body with its own Markdown, including nested lists and code blocks.
:::
```

- Top-level `---` lines inside `:::columns` divide columns (`N` dividers produce `N + 1` equal-width columns). Inside `:::columns`, `---` is a column divider rather than a horizontal rule. `---` inside fenced code blocks is left untouched.
- Each column is recursively rendered as full slide Markdown (headings, lists, blockquotes, tables, images, code, Mermaid).
- The layout renders as an equal-width row and stacks vertically on narrow viewports (`<= 768px`) and in print output.
- Nested `:::columns`, custom width ratios, and per-column alignment are not supported.

---

## 3. Block Markdown

Inside `##` slide and section bodies, Silmaril uses `markdown-it` (CommonMark + GFM tables and strikethrough) with `html: false`, `linkify: false`, `typographer: false`, and `xhtmlOut: false`.

### Paragraphs and line breaks

- Separate paragraphs with a blank line.
- End a line with a trailing backslash (`\`) or two trailing spaces to insert a hard line break (`<br>`).

### Sub-headings (`###`–`######`)

- Use `###` through `######` for headings inside a slide or document section.
- `#` and `##` outside fenced code blocks remain reserved for the deck title and slide/section boundaries.

### Blockquotes (`>`)

- Standard and nested blockquotes are supported, including multi-paragraph quotes and nested Markdown:

```markdown
> Keep each service boundary explicit.
>
> > Retries must remain idempotent.
```

- Presentation cards and document sections both style blockquotes with a left accent border, muted text, and a tinted background.

### Lists

- Unordered lists (`-`, `*`, `+`) and ordered lists (`1.`) are supported, including nested lists.

### Tables

- GFM pipe tables are supported, including column alignment (`:---`, `:---:`, `---:`):

```markdown
| Stage | Owner | Latency |
| :--- | :---: | ---: |
| Gateway | Edge | 4 ms |
| Worker | Core | 18 ms |
```

### Horizontal rules

- Outside `:::columns`, thematic breaks (`---`, `***`, `___`) render as `<hr>`.

### Code blocks

- Fenced code blocks (`` ``` `` or `~~~`) with an optional language tag are syntax-highlighted with `highlight.js`. Unknown or omitted languages fall back to plain text.
- Four-space indented code blocks render as plain `<pre><code>` blocks.
- Headings (`#`, `##`), `:::` directives, and image syntax inside code blocks remain literal code.

### Mermaid diagrams

- Fenced `` ```mermaid `` blocks render diagrams as inline SVG so output stays offline:
  - **Async path (`silmaril publish`, `silmaril serve`, Obsidian plugin, `renderAsync()`)**: renders full Mermaid v12 diagram syntax via a headless Chromium/Edge browser engine.
  - **Synchronous `render()`**: uses Silmaril's built-in deterministic flowchart renderer supporting `flowchart`/`graph` (`TD`/`LR`), rectangle/diamond/ellipse nodes, `-->`/`---`/`-.->`/`-.-`/`==>`/`===` connectors, edge labels, `subgraph` containers, and `<br>` line breaks in labels.

---

## 4. Inline Markdown

- **Strong emphasis**: `**text**` or `__text__`. Rendered in amber with WCAG AA contrast across dark and light display modes.
- **Italic emphasis**: `*text*` or `_text_`.
- **Highlight**: `==text==` renders `<mark>`. Must stay on one line; inner text is treated as literal plain text (nested Markdown inside `==...==` is not parsed).
- **Strikethrough**: `~~text~~` renders `<s>`.
- **Inline code**: `` `code` `` escapes its contents literally inside `<code>`.

---

## 5. Links

Silmaril keeps output self-contained and safe by classifying every link target:

- **External links** (`http://`, `https://`, `mailto:`): render as `<a target="_blank" rel="noreferrer noopener">`. Both standard Markdown links (`[Docs](https://example.com)`) and angle-bracket autolinks (`<https://example.com>`) are supported.
- **Internal slide/section links** (`#slug` matching `^#[A-Za-z0-9][A-Za-z0-9_-]*$`): render as same-document anchors (`<a href="#slide-slug">`) without `target="_blank"`.
- **Disallowed links** (relative file paths such as `[Report](report.html)` and unsafe schemes such as `javascript:`): stripped to plain link text with no `<a>` tag.

---

## 6. Images

### Supported syntax

- Inline images: `![Architecture](./diagram.png)`
- Reference-style images: `![Architecture][arch]` with `[arch]: ./diagram.png`
- Angle-bracket paths with spaces: `![Diagram](<diagram (final).svg>)`
- Obsidian wiki-style embeds (opt-in via `resolveWikiImage`; enabled in the Obsidian plugin):
  - `![[Pasted image.png]]`
  - `![[Pasted image.png|Custom alt text]]`
  - `![[Pasted image.png|300]]` (width) or `![[Pasted image.png|300x200]]` (width × height)
- Image syntax inside inline code or fenced code blocks remains literal code.

### Sources and formats

- **Supported formats**: `PNG`, `JPEG`, `GIF`, `SVG`, `WebP`, and `AVIF`.
- **Local files**: resolved relative to the Markdown file's directory (or `assetBaseDir` in the library API) and embedded as base64 `data:image/...` URIs.
- **Embedded data URIs**: existing `data:image/<format>;base64,...` URIs pass through directly.
- **Remote HTTP/HTTPS URLs**: supported in `silmaril publish`, `silmaril serve`, the Obsidian plugin, and `renderAsync()` (rejected in synchronous `render()`). Each render downloads a remote URL once and reuses its bytes across slides. Redirects are followed and query strings are preserved. Remote servers must return a supported image `Content-Type` (HTML pages are rejected). A download failure, unsupported media type, or empty body aborts rendering without overwriting an existing output file.

---

## 7. Presentation vs. document behavior

| Aspect | Presentation (default / `:::silmaril presentation`) | Document (`:::silmaril document`) |
| --- | --- | --- |
| Layout | Whole-board overview plus fixed `1000 × 700` slide cards | Continuous natural-height scrolling page |
| Preamble content | `#` title, optional immediate subtitle, and directives only; later preamble is ignored | `#` title, optional immediate subtitle, directives, plus all remaining Markdown rendered above the first `##` section |
| Navigation | Arrow keys between overview and focused-slide mode, with quiet edge cues | Normal browser scrolling; `##` headings are stable anchors |
| Content fitting | Overflowing cards shrink fonts and spacing by one shared factor; unshrinkable overflow scrolls instead of cropping | No fitting or shrinking; sections grow to natural height |
| Footers | Fixed bottom-left / bottom-right viewport corners | Rendered once at the end of the document in normal flow |
| Signature | `silmaril · <version>` in the lower-right corner of the board | `silmaril · <version>` in the top-right corner of the page |

### Content fitting details (presentation mode)

When a presentation card overflows, Silmaril reduces its heading, body fonts, and spacing together by one shared factor, measuring after text wraps to keep the largest factor that fits. Slides that already fit keep normal sizes, and images and diagrams shrink within available space. Fitting reruns on image loads, font loads, and viewport resizes. There is no minimum font size; split overly dense slides for larger text. If fixed content (such as table borders) cannot fit at any scale, the card scrolls instead of silently cropping.

---

## 8. Grids, speaker notes, visual blocks, and PDF export

### Multi-card grids (`:::grid`)

Use `:::grid` (or `:::grid 2`, `:::grid 3`, `:::grid 4`) with `---` card dividers for responsive card grids:

```markdown
:::grid 3
### Latency
p99 under 40ms

---

### Availability
99.99% multi-region

---

### Cost
-32% YoY
:::
```

### Speaker notes (`:::notes`)

Add a `:::notes` block inside any slide (including section slides). Notes are hidden from the projected slide and shown inside the interactive presenter drawer when you press `P` (along with slide progress, next slide title, and an elapsed timer):

```markdown
## Rollout plan

Phased traffic shift across regions.

:::notes
Remind the audience about the canary rollback window.
:::
```

### Portable images, sizing, captions, and `silmaril embed`

- **Self-contained Markdown (`silmaril embed`)**: Run `silmaril embed talk.md --in-place` (or `--out talk.portable.md`) to convert local, vault, and remote images into deduplicated reference-style `data:` URIs at the bottom of the Markdown file (`![Diagram][diagram]` + `[diagram]: data:image/png;base64,...`). Reference definitions placed anywhere at the bottom of the deck work across every slide.
- **Asset folders & wikilinks**: Images resolve from the note directory, an adjacent `assets/` directory, any directories passed via `--asset-dir` or frontmatter `assets:`, and Obsidian-style `![[diagram.png|480]]` wikilinks.
- **Sizing, alignment, and captions**: Use pipe hints inside alt text — `![Arch|480](img.png)`, `![Arch|480x300|right](img.png)`, or `![Arch|left](img.png)`. Adding a Markdown title wraps the image in a `<figure>` with `<figcaption>`: `![Arch|500](img.png "Request topology")`.

### Inline SVG, theme-aware SVG, charts, callouts, and math

- **Inline SVG blocks**: Write raw SVG inside a ```` ```svg ```` fence. Silmaril strips scripts, event handlers, `<foreignObject>`, and unsafe URLs before rendering inline in the slide DOM so `currentColor` and `var(--...)` adapt to dark and light themes automatically.
- **Theme-aware SVG images**: Linked `.svg` files using `currentColor` or `var(--...)` (or marked with `![Diagram|inline](icon.svg)`) are sanitized and embedded directly into the slide DOM so they adapt when toggling theme.
- **Declarative SVG charts**: Use a ```` ```chart ```` fence (`bar`, `hbar`, `line`, `pie`) with JSON or YAML-like `key: value` syntax to render crisp, theme-aware vector charts with zero external dependencies.
- **Callouts**: GitHub/Obsidian callouts (`> [!NOTE]`, `> [!TIP]`, `> [!IMPORTANT]`, `> [!WARNING]`, `> [!CAUTION]`) render as styled semantic panels in dark and light themes.
- **Math**: Inline `$...# Silmaril authoring specification

This document is the canonical reference for Markdown authoring in Silmaril. Silmaril converts one Markdown file into a self-contained offline HTML presentation or single-page scrolling document.

````markdown
# Architecture review

How requests move from the gateway to storage

## Request path

1. The gateway authenticates the caller.
2. The API validates the request.
3. The worker persists the result.

> All steps stay idempotent across retries.

## Failure handling

```mermaid
flowchart LR
  Request --> API
  API --> Queue
  Queue --> Worker
```
````

## Feature matrix

| Category | Feature | Syntax | Notes |
| --- | --- | --- | --- |
| Structure | Deck / document title | `# Title` | Optional; defaults to filename; plain text (HTML-escaped). |
| Structure | Deck / document subtitle | First plain-text paragraph directly after `#` | Optional; plain text; preserves line breaks; only blank lines allowed between `#` and subtitle. |
| Structure | Document intro | Markdown before first `##` (`document` mode) | Optional; renders everything after title/subtitle (minus directives and leading YAML frontmatter) above the first `##` section. |
| Structure | Slide / section | `## Heading` | Unit of content; generates stable slug IDs (`-2`, `-3` on duplicates); optional in `document` mode when intro content is present. |
| Directive | Output mode | `:::silmaril document` / `:::silmaril presentation` | Preamble only; empty body; defaults to `presentation` when omitted. |
| Directive | Section slide | `:::section` ... `:::` | Entire body under `##`; optional plain-text subtitle; centered layout. |
| Directive | Deck footer | `:::footer left` / `:::footer right` | Preamble only (after `#`); one inline-Markdown line per side. |
| Directive | Side-by-side columns | `:::columns` ... `---` ... `:::` | Inside slide/section/intro bodies; equal-width columns; recursive Markdown. |
| Block | Paragraphs & line breaks | Blank line; trailing `\` or two spaces | Standard CommonMark paragraphs and `<br>` hard breaks. |
| Block | Sub-headings | `###` through `######` | Headings inside slide/section bodies. |
| Block | Blockquotes | `> Quote`, `>> Nested` | Multi-paragraph and nested quotes supported; styled with accent border in both presentation cards and document sections. |
| Block | Lists | `-`, `*`, `+`, `1.` | Unordered, ordered, and nested lists. |
| Block | Tables | GFM pipe tables | Header row plus optional `:---`, `:---:`, `---:` column alignment. |
| Block | Horizontal rule | `---`, `***`, `___` | Thematic break outside `:::columns` (inside `:::columns`, `---` splits columns). |
| Block | Code blocks | `` ```lang ``, `~~~lang`, 4-space indent | Syntax highlighted via `highlight.js`; unknown languages fall back to plain text. |
| Block | Mermaid diagrams | `` ```mermaid `` | Full Mermaid v12 via headless browser (`publish`, `serve`, Obsidian, `renderAsync`); built-in flowchart renderer in sync `render()`. |
| Inline | Strong emphasis | `**bold**`, `__bold__` | Styled in amber with WCAG AA contrast across dark and light modes. |
| Inline | Italic emphasis | `*italic*`, `_italic_` | Standard emphasis (`<em>`). |
| Inline | Highlight | `==text==` | Renders `<mark>`; single line only; inner text is literal (no nested Markdown). |
| Inline | Strikethrough | `~~text~~` | Renders `<s>`. |
| Inline | Inline code | `` `code` `` | Escaped literally inside `<code>`. |
| Links | External & mailto links | `[label](https://...)`, `[label](mailto:...)`, `<https://...>` | Opens in a new tab (`target="_blank" rel="noreferrer noopener"`). |
| Links | Internal slide/section links | `[label](#slide-slug)` | Same-document anchor targeting a slide or section slug ID. |
| Images | Standard & reference images | `![alt](path)`, `![alt][ref]`, `![alt](<path with spaces.png>)` | Local files, `data:image/...` URIs, and remote HTTP/HTTPS URLs (async/CLI/Obsidian) embedded as base64. |
| Images | Obsidian wiki embeds | `![[image.png]]`, `![[image.png\|alt]]`, `![[image.png\|300x200]]` | Opt-in via `resolveWikiImage` (enabled automatically in the Obsidian plugin). |
| Disabled | Raw HTML, bare URLs, smart quotes, relative links, task checkboxes, footnotes, math, YAML frontmatter | — | Escaped, stripped to plain text, or left literal by design (see [Not supported](#not-supported-by-design)). |

---

## 1. Document structure

### YAML frontmatter

Optional leading YAML frontmatter (`---` ... `---`) sets deck metadata:

- `theme`: `dark` or `light` (sets the default theme when `--theme` is not passed)
- `title`, `subtitle`: fallback title/subtitle when not provided after `#`
- `assets`: single path or list of directories searched for relative and wikilink images
- `footer` (`left` / `right`) or `footer-left` / `footer-right`: fallback footer lines

Unknown frontmatter keys are ignored.

### Title (`#`)

- Use one optional `#` heading for the presentation or document title.
- When `#` is omitted, Silmaril uses the Markdown filename (or `options.title` / `"presentation"` in the library API).
- The title is plain text: Markdown syntax and HTML characters are escaped literally.
- Headings inside fenced code blocks (`` ``` `` or `~~~`) remain code and do not set the title or start slides.

### Subtitle

- A plain-text paragraph immediately below the `#` title (before the first `##` heading) is an optional subtitle. Only blank lines are allowed between `#` and the subtitle paragraph.
- Physical line breaks inside that paragraph become `<br>` line breaks in the output.
- The subtitle is plain text: Markdown formatting and HTML are displayed literally.
- If a directive (`:::silmaril`, `:::footer`) or Markdown block comes directly after `#`, Silmaril sets no subtitle. Block constructs that do not become subtitles and terminate a subtitle paragraph are: blockquotes (`>`), lists (`-`, `+`, `*`, `1.`), headings (`#`–`######`), code fences (`` ``` ``, `~~~`), 4-space indented code, HTML comments (`<!--`), thematic breaks (`---`, `***`, `___`), pipe tables (`|`), images (`![`), and `:::` directives.
- In presentation mode, the subtitle appears on the board overview below the title in muted text without changing the browser `<title>`, slide count, or focused-slide view, and later preamble content is ignored. In document mode, the subtitle appears in the document header below the title, and all remaining preamble content renders as Markdown below the header.

### Document intro (preamble content)

In **document mode** (`:::silmaril document`), Silmaril removes `:::silmaril`, `:::footer`, and any leading YAML frontmatter (`--- ... ---`), then renders all remaining content after the title and optional immediate subtitle (and before the first `##` heading) as normal Markdown directly below the document header.

- All standard Markdown constructs work in the document intro: blockquotes (`>`), paragraphs, lists, tables, code blocks, Mermaid diagrams, links, images, and `:::columns`.
- The document intro does not increment `slideCount` or create a `##` section anchor. Documents without any `##` headings still render their intro content.
- In **presentation mode**, preamble content after the optional subtitle is ignored.

**Example: immediate subtitle plus `> TL;DR:` intro (with YAML frontmatter)**

```markdown
---
tags: [cutover]
---
# Production cutover
Dec 2026

:::silmaril document
:::

> TL;DR: Traffic shifts in two stages with ==zero downtime==.

This note tracks the cutover plan and rollback checks.

## Stage 1

Drain the legacy cluster.
```

In this example:
- Leading YAML frontmatter (`--- ... ---`) is ignored.
- `Dec 2026` comes directly after `# Production cutover`, so it renders as the document subtitle.
- `:::silmaril document` is consumed as a directive.
- The `> TL;DR:` blockquote and paragraph render as normal Markdown above `## Stage 1`.

**Example: directive directly after `#` (no subtitle, rich Markdown lead)**

```markdown
# Design review

:::silmaril document
:::

This **design** replaces the legacy router before Q2.

## Context

Current latency exceeds the target budget.
```

In this example, `:::silmaril document` appears immediately after `# Design review`, so Silmaril sets no plain-text subtitle and renders `This **design** replaces the legacy router before Q2.` as formatted Markdown.

### Slides and sections (`##`)

- Each `##` heading outside a fenced code block starts a slide (presentation mode) or a natural-height section (document mode).
- Each heading receives a deterministic slug ID (lowercased, non-alphanumeric runs collapsed to `-`). Repeated titles receive numbered suffixes in source order (`overview`, `overview-2`, `overview-3`).
- In presentation mode, content before the first `##` heading is preamble only and does not create a slide. In document mode, remaining preamble content renders as an untitled intro above the first `##` section.

---

## 2. Silmaril directives (`:::`)

Silmaril uses `:::` block directives for layout and document metadata because raw HTML passthrough is disabled (`html: false`).

### Output type (`:::silmaril`)

Without an output directive, Silmaril defaults to presentation output. Place an explicit directive in the title preamble before the first `##` heading to choose the output mode:

```markdown
# Architecture review

:::silmaril document
:::

## Context

Natural-height document content.
```

- Supported values: `:::silmaril presentation` and `:::silmaril document`.
- Rules: must appear before the first `##` heading, must contain no body text, must close with `:::`, and may appear at most once. Missing types, unknown types, non-empty bodies, unterminated blocks, and duplicates are rejected with an error.

### Section slides (`:::section`)

Use `:::section` directly below a `##` heading to create a centered divider slide or section header:

```markdown
## Architecture
:::section
Paths, storage, and recovery
:::
```

Leave the block empty for a title-only section slide:

```markdown
## Architecture
:::section
:::
```

- The optional body is plain text: line breaks are preserved, and Markdown formatting is displayed literally.
- Rules: `:::section` must be the entire body of the slide. An unterminated block or any text after the closing `:::` is rejected with an error.

### Deck-wide footers (`:::footer`)

Place `:::footer left` and/or `:::footer right` blocks in the title preamble (after the `#` title, before the first `##` heading):

```markdown
# Architecture review

Engineering design review

:::footer left
![Logo](./logo.png) Acme Engineering
:::

:::footer right
Internal · 2026
:::

## Request path
```

- Each side is optional and accepts exactly one non-empty line rendered as inline Markdown (including local, embedded, or remote images, emphasis, highlight, strikethrough, and links).
- Rules: duplicate sides, unknown sides, nested blocks, unterminated blocks, empty blocks, and multiline content are rejected with an error.
- Presentation output: footers stay fixed in the bottom-left and bottom-right viewport corners across the board overview and focused slides without consuming slide-card space.
- Document output: footers appear once at the end of the document in normal flow and do not repeat between sections.

### Side-by-side columns (`:::columns`)

Use `:::columns` inside any slide or document section body to render equal-width side-by-side columns:

```markdown
:::columns
Left column body with paragraphs, lists, and **emphasis**.

---

Right column body with its own Markdown, including nested lists and code blocks.
:::
```

- Top-level `---` lines inside `:::columns` divide columns (`N` dividers produce `N + 1` equal-width columns). Inside `:::columns`, `---` is a column divider rather than a horizontal rule. `---` inside fenced code blocks is left untouched.
- Each column is recursively rendered as full slide Markdown (headings, lists, blockquotes, tables, images, code, Mermaid).
- The layout renders as an equal-width row and stacks vertically on narrow viewports (`<= 768px`) and in print output.
- Nested `:::columns`, custom width ratios, and per-column alignment are not supported.

---

## 3. Block Markdown

Inside `##` slide and section bodies, Silmaril uses `markdown-it` (CommonMark + GFM tables and strikethrough) with `html: false`, `linkify: false`, `typographer: false`, and `xhtmlOut: false`.

### Paragraphs and line breaks

- Separate paragraphs with a blank line.
- End a line with a trailing backslash (`\`) or two trailing spaces to insert a hard line break (`<br>`).

### Sub-headings (`###`–`######`)

- Use `###` through `######` for headings inside a slide or document section.
- `#` and `##` outside fenced code blocks remain reserved for the deck title and slide/section boundaries.

### Blockquotes (`>`)

- Standard and nested blockquotes are supported, including multi-paragraph quotes and nested Markdown:

```markdown
> Keep each service boundary explicit.
>
> > Retries must remain idempotent.
```

- Presentation cards and document sections both style blockquotes with a left accent border, muted text, and a tinted background.

### Lists

- Unordered lists (`-`, `*`, `+`) and ordered lists (`1.`) are supported, including nested lists.

### Tables

- GFM pipe tables are supported, including column alignment (`:---`, `:---:`, `---:`):

```markdown
| Stage | Owner | Latency |
| :--- | :---: | ---: |
| Gateway | Edge | 4 ms |
| Worker | Core | 18 ms |
```

### Horizontal rules

- Outside `:::columns`, thematic breaks (`---`, `***`, `___`) render as `<hr>`.

### Code blocks

- Fenced code blocks (`` ``` `` or `~~~`) with an optional language tag are syntax-highlighted with `highlight.js`. Unknown or omitted languages fall back to plain text.
- Four-space indented code blocks render as plain `<pre><code>` blocks.
- Headings (`#`, `##`), `:::` directives, and image syntax inside code blocks remain literal code.

### Mermaid diagrams

- Fenced `` ```mermaid `` blocks render diagrams as inline SVG so output stays offline:
  - **Async path (`silmaril publish`, `silmaril serve`, Obsidian plugin, `renderAsync()`)**: renders full Mermaid v12 diagram syntax via a headless Chromium/Edge browser engine.
  - **Synchronous `render()`**: uses Silmaril's built-in deterministic flowchart renderer supporting `flowchart`/`graph` (`TD`/`LR`), rectangle/diamond/ellipse nodes, `-->`/`---`/`-.->`/`-.-`/`==>`/`===` connectors, edge labels, `subgraph` containers, and `<br>` line breaks in labels.

---

## 4. Inline Markdown

- **Strong emphasis**: `**text**` or `__text__`. Rendered in amber with WCAG AA contrast across dark and light display modes.
- **Italic emphasis**: `*text*` or `_text_`.
- **Highlight**: `==text==` renders `<mark>`. Must stay on one line; inner text is treated as literal plain text (nested Markdown inside `==...==` is not parsed).
- **Strikethrough**: `~~text~~` renders `<s>`.
- **Inline code**: `` `code` `` escapes its contents literally inside `<code>`.

---

## 5. Links

Silmaril keeps output self-contained and safe by classifying every link target:

- **External links** (`http://`, `https://`, `mailto:`): render as `<a target="_blank" rel="noreferrer noopener">`. Both standard Markdown links (`[Docs](https://example.com)`) and angle-bracket autolinks (`<https://example.com>`) are supported.
- **Internal slide/section links** (`#slug` matching `^#[A-Za-z0-9][A-Za-z0-9_-]*$`): render as same-document anchors (`<a href="#slide-slug">`) without `target="_blank"`.
- **Disallowed links** (relative file paths such as `[Report](report.html)` and unsafe schemes such as `javascript:`): stripped to plain link text with no `<a>` tag.

---

## 6. Images

### Supported syntax

- Inline images: `![Architecture](./diagram.png)`
- Reference-style images: `![Architecture][arch]` with `[arch]: ./diagram.png`
- Angle-bracket paths with spaces: `![Diagram](<diagram (final).svg>)`
- Obsidian wiki-style embeds (opt-in via `resolveWikiImage`; enabled in the Obsidian plugin):
  - `![[Pasted image.png]]`
  - `![[Pasted image.png|Custom alt text]]`
  - `![[Pasted image.png|300]]` (width) or `![[Pasted image.png|300x200]]` (width × height)
- Image syntax inside inline code or fenced code blocks remains literal code.

### Sources and formats

- **Supported formats**: `PNG`, `JPEG`, `GIF`, `SVG`, `WebP`, and `AVIF`.
- **Local files**: resolved relative to the Markdown file's directory (or `assetBaseDir` in the library API) and embedded as base64 `data:image/...` URIs.
- **Embedded data URIs**: existing `data:image/<format>;base64,...` URIs pass through directly.
- **Remote HTTP/HTTPS URLs**: supported in `silmaril publish`, `silmaril serve`, the Obsidian plugin, and `renderAsync()` (rejected in synchronous `render()`). Each render downloads a remote URL once and reuses its bytes across slides. Redirects are followed and query strings are preserved. Remote servers must return a supported image `Content-Type` (HTML pages are rejected). A download failure, unsupported media type, or empty body aborts rendering without overwriting an existing output file.

---

## 7. Presentation vs. document behavior

| Aspect | Presentation (default / `:::silmaril presentation`) | Document (`:::silmaril document`) |
| --- | --- | --- |
| Layout | Whole-board overview plus fixed `1000 × 700` slide cards | Continuous natural-height scrolling page |
| Preamble content | `#` title, optional immediate subtitle, and directives only; later preamble is ignored | `#` title, optional immediate subtitle, directives, plus all remaining Markdown rendered above the first `##` section |
| Navigation | Arrow keys between overview and focused-slide mode, with quiet edge cues | Normal browser scrolling; `##` headings are stable anchors |
| Content fitting | Overflowing cards shrink fonts and spacing by one shared factor; unshrinkable overflow scrolls instead of cropping | No fitting or shrinking; sections grow to natural height |
| Footers | Fixed bottom-left / bottom-right viewport corners | Rendered once at the end of the document in normal flow |
| Signature | `silmaril · <version>` in the lower-right corner of the board | `silmaril · <version>` in the top-right corner of the page |

### Content fitting details (presentation mode)

When a presentation card overflows, Silmaril reduces its heading, body fonts, and spacing together by one shared factor, measuring after text wraps to keep the largest factor that fits. Slides that already fit keep normal sizes, and images and diagrams shrink within available space. Fitting reruns on image loads, font loads, and viewport resizes. There is no minimum font size; split overly dense slides for larger text. If fixed content (such as table borders) cannot fit at any scale, the card scrolls instead of silently cropping.

---

, display `$...$`, and ```` ```math ```` fences render offline via KaTeX native MathML (no external fonts or CDN required).

### PDF export

```sh
node dist/cli.js export talk.md --pdf --out talk.pdf
```

`silmaril export --pdf` renders one landscape slide per page using `@media print` and your local headless Chromium/Edge/Chrome browser.

---

## Not supported by design

- **Raw HTML** (`html: false`): HTML blocks and inline HTML tags are escaped as literal text.
- **Bare URL autolinking** (`linkify: false`): plain `https://example.com` stays text; wrap URLs in `[label](https://...)` or `<https://...>`.
- **Smart punctuation** (`typographer: false`): straight quotes, `--`, and `...` remain literal.
- **Relative and unsafe links**: collapsed to plain text with no `<a>` tag.
- **Unknown YAML frontmatter keys**: leading `---` frontmatter supports `theme`, `title`, `subtitle`, `assets`, and `footer`; other keys are ignored.
- **GFM task-list checkboxes**: `- [ ]` and `- [x]` render as regular bullet items with literal `[ ]`/`[x]` text.
- **Footnotes and definition lists**: not enabled.
- **Nested `:::columns`**, custom column width ratios, and per-column alignment.
- **Markdown formatting in `#` title, deck subtitle, or `:::section` subtitle**: all three are plain text.

---

## Workflow and library API

### Publish

```sh
node dist/cli.js publish talk.md
node dist/cli.js publish talk.md --out talk.html
node dist/cli.js publish talk.md --open
```

Without `--out`, Silmaril writes `<source-name>.html` to the system temp directory. See [the schema guide](SCHEMA.md) for JSON output details and [the quick example](examples/QUICK.md) for a starter file.

### Edit with live reload

```sh
node dist/cli.js serve talk.md
node dist/cli.js serve talk.md --port 4000
node dist/cli.js serve talk.md --open
```

`silmaril serve` starts a local server with live reload on port 5173 by default. Edit the Markdown in your own editor and the browser reloads on save, so the Markdown file stays the durable source of truth. Rendering is full fidelity, including Mermaid.

### Library API

```js
import { render, renderAsync } from "silmaril";

const markdown = "# Review\n\n## Context\n\nRender this from memory.";
const syncResult = render(markdown, {
  title: "Review deck",
  assetBaseDir: "/assets",
});

const asyncResult = await renderAsync(
  "## Diagram\n\n![Architecture](https://example.com/architecture.png)",
);
```

- `render(markdown, options)` synchronously returns `{ html, slideCount, type }` (`"presentation"` or `"document"`). Supports local and embedded images plus the built-in flowchart Mermaid renderer.
- `renderAsync(markdown, options)` returns a `Promise` of `{ html, slideCount, type }`. Downloads remote HTTP/HTTPS images and renders full Mermaid v12 diagrams.
- Supported options: `title`, `assetBaseDir`, `assetDirs`, `theme`, `version`, `repositoryUrl`, `liveReload`, `resolveWikiImage`, and `resolveMermaid`.

