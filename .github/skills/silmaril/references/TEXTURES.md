# Choose a Typeset texture

Choose **where** first. A texture changes ink density, not color or geometry.

- Short, heavy headline: `texture: { kind: watercolor, apply: title }`.
- Long title or small heading: keep text solid. Use `ornament: eclipse` with `texture: { kind: engraving, apply: ornament, scale: 1.4 }` on a slide.
- Same finish throughout: `texture: grain` means `kind: grain`, `apply: both`, `scale: 1`.

`title` covers all main lines. `ornament` requires artwork: `plain`, `ornament: none` and default `fullscreen` have none. `both` uses available surfaces. Numbers and subtitles stay solid. Choose one `kind` per fence.

| Desired effect | `kind` | Best use |
| --- | --- | --- |
| Irregular translucent washes | `watercolor` | Wide serif title |
| Stacked edges and shadows | `cut-paper` | Broad letterforms |
| Hard bands of tone | `cel-shading` | Bold poster |
| Dry, broken strokes | `chalk` | Informal opener |
| Fine scattered flecks | `grain` | Subtle print finish |
| Carved, tapered cuts | `linocut` | Strong silhouette |
| Curved parallel lines | `engraving` | Formal display type |
| Crossed pen strokes | `crosshatch` | Technical sketch |
| Irregular dots | `pointillism` | Large organic shape |
| Regular graduated dots | `halftone` | Newsprint |
| Small joined tiles | `mosaic` | Large disk or heavy type |
| Looped stitches | `knit` | Craft or fabric |
| Solid triangular facets | `low-poly` | Angular sans serif |
| Open triangle mesh | `wireframe` | Engineering ornament |
| Sparse angular lines | `line-art` | Broad ornament |
| Nested curves | `contours` | Map or terrain |
| Fine ordered squares | `dither` | Retro screen |
| Coarse square blocks | `pixel` | Game or bitmap |
| Punctuation grid | `ascii` | Large terminal motif |
| Uniform ink | `flat-color` | Same as omitting texture |

Set numeric `scale` from `0.6` (fine) to `2` (coarse). Increase it if dots merge. If letters fade, use `apply: ornament` or omit texture. `ornament: halftone` and `ornament: contours` draw shapes; the matching textures fill shapes. Avoid stacking two fine patterns.
