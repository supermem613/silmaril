---
name: silmaril
description: Author Silmaril Markdown slides and scrolling documents. Choose Typeset titles, ornaments, textures and inks.
---

Use one `##` per slide or document section. To style the heading, place a `typeset` fence directly below it. Start with solid theme ink.

````markdown
## Signal chain
```typeset
target: heading
style: title
```
````

Use `title` for an opener, `section` for a divider or `folio` for a document. Read only the references needed for the requested choices:

- `style`, `font`, `number` or `ornament` geometry: [Composition](references/COMPOSITION.md).
- `texture`, print effect, placement or scale: [Textures](references/TEXTURES.md).
- `color`, `accent`, named inks or contrast: [Inks](references/INKS.md).
- Other Markdown blocks or complete examples: [Authoring](../../../docs/AUTHORING.md).

Preview with `silmaril serve talk.md`. Check the heading at overview size. Fix any `Typeset error:` before publishing.
