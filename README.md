# Silmaril

Silmaril is a deterministic Markdown pipeline for engineers: write headings, get a presentation or a single-page scrolling document.

```markdown
# Service rollout

The plan for the final traffic cohort

## Current state

The new API serves 80% of traffic.

## Next step

Move the final cohort after the error budget review.
```

```sh
npm install
npm run build
node dist/cli.js publish talk.md --out talk.html
```

The `#` heading is the output title. Each `##` heading starts a slide or a document section. If the title is omitted, Silmaril uses the Markdown filename. A presentation opens on the whole board; a document opens as a continuous scroll. Both work offline and contain their scripts, styles, local images, and Mermaid diagrams.

## Authoring

Without an output directive, Silmaril produces a presentation. Add `:::silmaril document` (closed with `:::`) in the title preamble to produce a continuous scrolling document instead, or use `:::silmaril presentation` to select a presentation explicitly.

Silmaril supports:

- **Structure**: `#` title, optional plain-text subtitle directly after `#`, optional document intro Markdown before the first `##` (`document` mode), and `##` slides or document sections.
- **Directives**: `:::silmaril`, `:::section`, `:::footer left` / `:::footer right`, `:::columns` (with top-level `---` column dividers), `:::grid`, and `:::notes`.
- **Markdown & visual blocks**: YAML frontmatter (`theme`, `title`, `subtitle`, `assets`, `footer`), paragraphs, sub-headings (`###`–`######`), blockquotes (`>`) and callouts (`> [!NOTE]`), lists, tables, horizontal rules, syntax-highlighted code, Mermaid diagrams, inline ```` ```svg ````, ```` ```chart ````, KaTeX math (`$...# Silmaril

Silmaril is a deterministic Markdown pipeline for engineers: write headings, get a presentation or a single-page scrolling document.

```markdown
# Service rollout

The plan for the final traffic cohort

## Current state

The new API serves 80% of traffic.

## Next step

Move the final cohort after the error budget review.
```

```sh
npm install
npm run build
node dist/cli.js publish talk.md --out talk.html
```

The `#` heading is the output title. Each `##` heading starts a slide or a document section. If the title is omitted, Silmaril uses the Markdown filename. A presentation opens on the whole board; a document opens as a continuous scroll. Both work offline and contain their scripts, styles, local images, and Mermaid diagrams.

## Authoring

Without an output directive, Silmaril produces a presentation. Add `:::silmaril document` (closed with `:::`) in the title preamble to produce a continuous scrolling document instead, or use `:::silmaril presentation` to select a presentation explicitly.

Silmaril supports:

- **Structure**: `#` title, optional plain-text subtitle directly after `#`, optional document intro Markdown before the first `##` (`document` mode), and `##` slides or document sections.
- **Directives**: `:::silmaril`, `:::section`, `:::footer left` / `:::footer right`, `:::columns` (with top-level `---` column dividers), `:::grid`, and `:::notes`.
 / `$...$`), strong emphasis (amber with WCAG AA contrast across dark and light modes), italic emphasis, `==highlight==`, `~~strikethrough~~`, inline code, external/internal links, and embedded local, vault, reference-definition, or remote images with sizing/alignment hints.

See [docs/AUTHORING.md](docs/AUTHORING.md) for the canonical authoring specification, exact directive rules, and intentionally disabled Markdown features.

## Present

Use the arrow keys to move between slides, `P` to toggle the presenter notes drawer (with timer and next-slide preview), and the top-right toggle to switch dark and light themes. Focused-slide mode shows only the active slide with quiet edge cues for available previous and next slides. The board shows `silmaril · <version>` in the lower-right corner.

Dense slides reduce font sizes and text spacing together until their content fits. Slides that already fit keep their normal sizes. If fixed content cannot fit, the card scrolls instead of silently cropping it.

Document output does not run slide navigation or fit fixed cards. Its `##` sections use natural height and scroll in the normal browser viewport.

## Edit with live reload

Run `silmaril serve talk.md` to open the deck in a local server with live reload. Edit the Markdown or referenced local images in your own editor and the browser reloads on save, so the Markdown file stays the source of truth. Rendering is full fidelity, including Mermaid, inline SVG, SVG charts, callouts, and KaTeX math.

## Commands

| Command | Purpose |
| --- | --- |
| `silmaril publish <input>` | Publish a single-file HTML presentation or document |
| `silmaril serve <input>` | Serve a presentation or document locally with live reload |
| `silmaril embed <input>` | Embed local/remote images as bottom-of-file reference data URIs |
| `silmaril export <input>` | Export the presentation to a landscape PDF (`--pdf`) |
| `silmaril doctor` | Verify the local environment and headless browser |
| `silmaril schema` | Print the machine-readable command catalog |
| `silmaril update` | Pull, install, and rebuild the checkout |

`publish` accepts `--out <file>` and `--open`, plus `--theme <dark|light>` and `--asset-dir <dir...>`. Without `--out`, the HTML is written to the system temp directory. `serve` accepts `--port <port>` (default 5173), `--open`, `--theme <dark|light>`, and `--asset-dir <dir...>`. `embed` accepts `--out <file>`, `--in-place`, and `--asset-dir <dir...>`. `export` requires `--pdf` and accepts `--out <file>`, `--theme <dark|light>`, and `--asset-dir <dir...>`.

See [docs/AUTHORING.md](docs/AUTHORING.md) for the complete authoring specification and [docs/SCHEMA.md](docs/SCHEMA.md) for command output.

## Use as a library

If you want to render an in-memory Markdown string from another application, import `render` from `silmaril` and call it directly:

```js
import { render } from "silmaril";

const markdown = "# Demo\n\n## Slide one\n\nHello from a library call.";
const { html, slideCount } = render(markdown, {
  title: "Demo deck",
  assetBaseDir: "/assets",
});

console.log(slideCount);
```

`render(markdown, options)` synchronously returns `{ html, slideCount, type }` and supports local and embedded images. `type` is `"presentation"` or `"document"`. The `options` object can set `title`, `assetBaseDir`, `assetDirs`, `theme`, `version`, `repositoryUrl`, or `liveReload`. Local image paths are resolved relative to `assetBaseDir`.

Use `renderAsync` when the Markdown contains HTTP or HTTPS image URLs:

```js
import { renderAsync } from "silmaril";

const { html, slideCount } = await renderAsync(
  "## Diagram\n\n![Architecture](https://example.com/architecture.png)",
);
```

`renderAsync(markdown, options)` accepts the same options and returns a Promise of `{ html, slideCount, type }`. It downloads remote images and embeds their bytes, so the resulting HTML works offline. CLI publish, live serve, and the Obsidian plugin use this async path internally. Image download failures stop rendering rather than producing a missing-image output.

## Obsidian plugin

Preview a Silmaril deck beside the Obsidian editor, with the preview following
your cursor from slide to slide as you write. See
[obsidian/README.md](obsidian/README.md) for install and usage.

## Development

```sh
npm test
npm run lint
npm run build
```
