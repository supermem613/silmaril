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
| Block | Inline SVG | `` ```svg `` | Sanitized inline SVG rendered in slide/document DOM (`currentColor` and CSS variables adapt to dark/light themes). |
| Block | Declarative SVG charts | `` ```chart `` | Built-in `bar`, `hbar`, `line`, and `pie` vector charts with zero external dependencies. |
| Block | [Typeset titles](#typeset-titles) | `` ```typeset `` | Transparent SVG lettering for slides and document headings. |
| Block | Isometric technical drawings | `` ```iso `` / `` ```isometric `` | Built-in hardened 30-degree isometric YAML/JSON engine (`box`, `cylinder`, `enclosure`, `extrude`, `layers`, `cables`, `labels`) with automatic dark/light theme shading. |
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
- On slides, `markdown` and `md` fences wrap at word boundaries before Silmaril shrinks the slide. A word or URL can break if it cannot fit on a line. The source text stays unchanged. Omit the language tag to keep columns aligned in tables or ASCII diagrams. Other code blocks and scrolling documents keep their original line breaks.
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

### Typeset titles

````markdown
## The signal chain

```typeset
style: section
target: heading
number: "01"
ornament: spectrum
```
````

Use `target: heading` immediately after `##` to replace the visible heading. Otherwise supply `text: "Q&A"`. Keep `##` for navigation. A slide style alone in a slide body fills the card without a second title. Quote numbers to keep leading zeros.

| Slide style | Optional field | Default ornament |
| --- | --- | --- |
| `title` | `subtitle` | `ribbon` |
| `section` | `number` | `wave` |
| `subsection` | `number` | `rule` |
| `fullscreen` | | `none` |

- **Ornaments:** Set `ornament:` on any slide style without moving the text. Choose a default above, `guilloche`, `contours`, `lattice`, `arcs`, or one of these:
  - `orbit` (crossing ellipses), `eclipse` (crescent and disk), `constellation` (linked stars).
  - `spectrum` (varying bars), `sunburst` (radial rays), `halftone` (graduated dots).
- **Other styles:** `editorial` (default), `poster`, `folio` (compact heading), `plain` (tight bounds). These have fixed decoration.
- **Inks:** Omit `color` and `accent` to follow the theme. Set either independently to a [named ink](../.github/skills/silmaril/references/INKS.md) or quoted six-digit hex, for example `color: obsidian` and `accent: "#FFB347"`. Silmaril owns the background.
- **Texture:** Add `texture: watercolor` for a wash across the title and its artwork. Omit it for solid ink. See [Textures and placement](#textures-and-placement).
- **Type:** `font: Fraunces` or `font: Space Grotesk`, `weight: 600`, `axes: { opsz: 72 }` (Fraunces), `fit: single` or `balance` (up to two lines). Set `kerning` or `ligatures` to `false` to disable them.

HarfBuzz shapes the bundled fonts at render time. The HTML contains labeled SVG paths. A `Typeset error:` in the output identifies an invalid field or a missing glyph.

#### Textures and placement

`style` places the title. `ornament` draws a shape. `texture` varies the density of the ink inside those shapes without changing glyphs, line breaks or spacing. For example, `ornament: halftone` adds a field of dots beside the text. `texture: halftone` prints the existing shapes in dots.

````markdown
## Strata

```typeset
target: heading
style: fullscreen
texture: watercolor
color: turquoise
```

## Solar wind

```typeset
target: heading
style: title
ornament: sunburst
color: obsidian
accent: vermilion
texture:
  kind: engraving
  apply: ornament
  scale: 1.4
```
````

`texture: watercolor` is short for `texture: { kind: watercolor, apply: both, scale: 1 }`.

| Field | Choice |
| --- | --- |
| `kind` | Required in a mapping. Choose one [texture by effect](../.github/skills/silmaril/references/TEXTURES.md). `flat-color` is the same as omitting `texture`, regardless of placement or scale. |
| `apply` | `title` covers the main text, including both lines. `ornament` covers only the artwork and needs a visible ornament or fixed decoration. `both` (default) covers what is present. Numbers and subtitles stay solid. |
| `scale` | Number from `0.6` (fine) to `2` (coarse), default `1`. Changes mark size, not type size. |

| Effect | Texture names |
| --- | --- |
| Ink and paper | `watercolor`, `chalk`, `grain`, `cut-paper`, `flat-color` |
| Print | `crosshatch`, `linocut`, `engraving`, `pointillism`, `halftone` |
| Structure | `mosaic`, `knit`, `low-poly`, `wireframe`, `contours` |
| Graphic and digital | `line-art`, `cel-shading`, `dither`, `pixel`, `ascii` |

**Color roles:** `color` sets the main ink. `accent` sets slide ornaments, numbers and the second line of `title`, `editorial`, `poster` and `plain`. `fullscreen` uses `accent` for the text unless you set `color`. A texture never selects a color. It reveals the background through the ink. Use dark inks on light slides and light inks on dark slides, or keep theme colors for both. Check the overview: if small letters fade, use solid text and texture the ornament instead.

### Inline SVG, theme-aware SVG, charts, callouts, and math

- **Inline SVG blocks**: Write raw SVG inside a ```` ```svg ```` fence. Silmaril strips scripts, event handlers, `<foreignObject>`, and unsafe URLs before rendering inline in the slide DOM so `currentColor` and `var(--...)` adapt to dark and light themes automatically.
- **Theme-aware SVG images**: Linked `.svg` files using `currentColor` or `var(--...)` (or marked with `![Diagram|inline](icon.svg)`) are sanitized and embedded directly into the slide DOM so they adapt when toggling theme.
- **Declarative SVG charts**: Use a ```` ```chart ```` fence (`bar`, `hbar`, `line`, `pie`) with JSON or YAML-like `key: value` syntax to render crisp, theme-aware vector charts with zero external dependencies.
- **Isometric technical drawings**: Use a ```` ```iso ```` (or ```` ```isometric ````) fence with YAML or JSON to render deterministic 30-degree isometric architecture, hardware, and layered-stack diagrams with automatic topological depth sorting and dark/light theme shading (see [Isometric technical drawings](#isometric-technical-drawings) and [docs/examples/ISOMETRIC.md](examples/ISOMETRIC.md)).
- **Callouts**: GitHub/Obsidian callouts (`> [!NOTE]`, `> [!TIP]`, `> [!IMPORTANT]`, `> [!WARNING]`, `> [!CAUTION]`) render as styled semantic panels in dark and light themes.
- **Math**: Inline `$...$`, display `$$...$$`, and ```` ```math ```` fences render offline via KaTeX native MathML (no external fonts or CDN required).

### Isometric technical drawings

Silmaril includes a built-in, zero-runtime-dependency isometric drawing engine inside ```` ```iso ```` (alias ```` ```isometric ````) fenced code blocks. Blocks accept YAML or JSON and compile directly to sanitized, deterministic SVG that follows Silmaril's dark and light themes automatically.

#### Scene schema

- **Top-level options**:
  - `title`: optional accessible label and `<figcaption>` beneath the diagram.
  - `style`: optional visual preset — `"default"` (follows Silmaril's theme accent) or `"technical"` (crisp CAD-style neutral shading with red accent `#e03e2d` / `#f05a4f`).
  - `accent`: optional CSS color override for the diagram accent (shorthand for `colors.accent`).
  - `colors`: optional diagram-wide palette map (`surface`, `ink`, `accent`, `top`, `left`, `right`, `edge`, `etch`, `muted`) accepting any valid CSS color (`#hex`, named colors, `rgb()`, `hsl()`, `oklch()`, `color-mix()`, etc.).
  - `view` (alias `rotate`): camera corner angle around the Z axis — `"front-right"` / `"se"` / `0` (default), `"front-left"` / `"sw"` / `90`, `"back-left"` / `"nw"` / `180`, or `"back-right"` / `"ne"` / `270` (`-90`). Rotates all parts, cables, anchors, and 4-sided face details cleanly before projection and depth sorting.
  - `width`: SVG pixel width (`120`–`1600`) or `"auto"` (default `"auto"`, sizes proportionally to the projected scene and side-label column up to the slide card width).
  - `pad`: outer margin in pixels (`0`–`120`, default `16`).
  - `parts`: list of 3D solids and linework (`box`, `cylinder`, `enclosure`, `extrude`, `ring`, `line`) depth-sorted automatically via topological painter's order (up to 512 rendered solids after `repeat:` and `stack:` expansion).
  - `layers`: shorthand for an exploded vertical stack of equal-footprint slabs ordered from **bottom (`z = 0`) to top**, with automatic right-side leader callouts (`w`, `d`, `h`, `gap`, `r`) plus per-layer `detail`, `features`, `holes`, `dashed`, and `ghost`.
  - `cables`: ground-plane routing paths painted beneath solids using either `{ from, to, state, dashed }` (auto-routed orthogonal connector avoiding intermediate solids, collinear overlap, and horizontal side leaders) or explicit `{ points: [[x, y, z?], ...], state, dashed }`.
  - `labels`: standalone callouts (`name`, `value`, `target` or `[x, y, z]`, `placement: top | side`, `side: auto | start | end`). Side callouts place text in the right gutter by default (`side: start`), or in a balanced left gutter when `side: end` is specified. Any part can also declare an inline `label: { name, value }`.
- **Primitives** (`parts[].type`, default `box`):
  - `box` (alias `slab`): solid prism (`x, y, z, w, d, h`, optional corner radius `r`, optional frustum `taper` in `(0, 0.48]` for sculpted keycaps/enclosures, optional 3D tilt `rx, ry, rz` in degrees around `pivot: [px, py, pz]` with full `r` corner rounding support, optional 4-sided `detail`, `features`, `holes`).
  - `cylinder` (aliases `disk`, `database`): circular solid (`x, y, z, radius, h`, optional `axis: "x" | "y" | "z"`, `stack`, `gap`, `ring: true`, `rings: <count>`, `spokes: <count>`).
  - `enclosure` (aliases `openBox`, `tray`): hollow box with clipped interior (`x, y, z, w, d, h, wall, floor`, optional outer `detail` / `features`, plus local-coordinate `children` of type `rising`, `box`, `cylinder`, or `extrude`; `rising` children support `sink` from `0` to `1` and opt-in `groove: true`).
  - `extrude` (alias `polygon`): arbitrary ground footprint (`points: [[x, y], ...], z, h`, optional `holes` and top-face `features`).
  - `ring` (alias `circle`): standalone 3D ellipse/ring in the `x`, `y`, or `z` plane (`plane`, `x, y, z, radius`, optional `rings`, `spokes`, `segments`, `fill`, `dashed`).
  - `line` (alias `polyline`): standalone 3D polyline (`points: [[x, y, z], ...]`, optional `close: true`, `dashed: true`, `state: on`).
- **Face details, features, holes, and arrays**:
  - `detail`: quick hardware accents on any of the 4 vertical faces (`vents`, `panel`: `front | side | right | back | left | both | all` or face array; `light`: `on | off | { side, state }`). Faces hidden from the active `view:` are automatically culled.
  - `features`: rich normalized `(u, v) ∈ [0..1]²` markings projected onto any box/enclosure/extrude face (`face: top | bottom | front | right | back | left`; `bottom` is visible on tilted/hinged boxes):
    - `rect` (`u, v, w, h, r?, fill: none|surface|etch|accent|top|left|right|<css-color>, state, dashed`)
    - `ring` (`u, v, radius, rings: <count or radii[]>, spokes, blades: <2..24 swept shaded fan blades>, segments, fill, state, dashed`; `radius` and `rings[]` are in world units so circles stay circular on rectangular faces)
    - `grid` (`u, v, w, h, cols, rows, gap, style: lines|cells|filled|dots|slots|slits|honeycomb, active, state, dashed`; `slits` emits hairline single-stroke cooling vents)
    - `polyline` (`points: [[u, v], ...], close, state, dashed`) — ideal for CRT/oscilloscope waveforms and tilted screen UIs.
  - `holes`: true `evenodd` cutouts punched through the top face of any `box`, `extrude`, or `layers[]` item with clipped inner far walls (`type: circle` with `x, y, radius`; `type: rect` with `x, y, w, d, r?`; or `type: polygon` with `points`). Box holes use local `[0..w] × [0..d]` coordinates; extrude holes share `points` coordinates.
  - `repeat`: clone any part or enclosure child across a grid (`cols, rows, layers, dx, dy, dz`, optional `active: [[col, row], ...]` to set `state: on`, optional `skip: [[col, row], ...]`).
- **Semantic states & linework modifiers** (`state`, default `normal`):
  - `normal`: neutral structural shading.
  - `on`: accented active highlight.
  - `partial`: accented shading with dashed top outline (or dashed cable) for syncing, warming, or draining states.
  - `off`: muted outline for standby or offline components.
  - `dashed: true`: dashed strokes on any solid, feature, ring, line, or cable for motion envelopes and hidden references.
  - `ghost: true`: low-opacity translucent solid for expansion slots, enclosures, or architectural reference volumes.
  - **Per-element colors** (opt-in, any valid CSS color): `color` (3D tinted highlight + edge color on solids/children, stroke on lines/cables/features, full tint on labels), `fill` (explicit base face fill with automatic 3-face shading on solids, or direct fill on `rect`/`ring`/`grid` features and standalone `ring` parts), and `stroke` (explicit outline/wire color on any solid, child, feature, ring, or line).
- **Hand-authored isometric SVGs**: If you embed a raw ```` ```svg ```` block with `<svg class="iso" ...>`, Silmaril's shared dark and light `.iso` CSS role rules (`.top`, `.left`, `.right`, `.edges`, `.rim`, `.cable`, `.etch`, `.etch-strong`, `.accent-stroke`, `.dashed`, `.ghost`, `.fill-accent`, `.fill-etch`, `.fill-surface`, `.on`, `.partial`, `.off`, `.leader`, `.anchor`, `.name`, `.value`) style it automatically even though inline `<style>` tags are stripped for security.

See [docs/examples/ISOMETRIC.md](examples/ISOMETRIC.md) for 15 showcase diagrams and a quick-reference slide covering camera viewpoints, GPU cooling features, cutaway hard drives, punched PCBs, tilted laptop displays, oscilloscopes, quadcopter rotor envelopes, and repeated hardware arrays.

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

