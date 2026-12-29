# Typeset composition

Keep `##` for navigation. Use `target: heading` in the next fence, or `text: "Q&A"` for independent lettering. Use one, not both. A slide style alone fills the card.

| Intent | `style` | Optional field | Default art |
| --- | --- | --- | --- |
| Opener with copy | `title` | `subtitle` | `ribbon` at right |
| Chapter break | `section` | `number: "01"` | `wave` below |
| Smaller transition | `subsection` | `number: "01.2"` | `rule` above |
| Short statement | `fullscreen` | | `none` |
| Article opener | `editorial` (default) | | fixed ellipses |
| Bold centered headline | `poster` | | fixed slashes |
| Compact document heading | `folio` | | fixed rule and flower |
| Tight lettering beside other content | `plain` | | none |

For `title`, `section`, `subsection` or `fullscreen`, `ornament` replaces the art without moving the letters. Pick one:

- Quiet: `none` for text only, `rule` for hierarchy, `arcs` for rhythm.
- Movement: `ribbon` for flow, `wave` for signals, `orbit` for cycles.
- Systems: `constellation` for links, `lattice` for structure, `spectrum` for bars.
- Emphasis: `eclipse` for a broad ink surface, `sunburst` for rays, `halftone` for dots.
- Detail: `guilloche` for loops, `contours` for nested curves. Keep fine lines solid.

Use `font: Fraunces` for editorial contrast (`axes: { opsz: 72 }`), `font: Space Grotesk` for a technical voice. Start with `weight: 700` for texture. Use `fit: single` for one line or `fit: balance` for up to two. Shorten crowded copy before forcing one line.
