# Choose Typeset inks

For a switchable theme, omit both fields. Fixed inks do not adapt. A texture reveals some background, so check contrast in the overview.

| Intent | Set |
| --- | --- |
| Warm art and number on a theme-colored `section` title | `accent: vermilion` |
| Dark lettering on light paper | `color: obsidian` |
| Light lettering on dark paper | `color: "#FFFDF5"` |
| One ink for all parts | Set both `color` and `accent` to the same ink |

`color` controls main text and subtitles. `accent` controls slide art, numbers and the second line of `title`, `editorial`, `poster` and `plain`. Fixed art in `editorial`, `poster` and `folio` uses both inks. `fullscreen` text uses `accent` unless `color` is set. The theme supplies each omitted field independently.

Use a lowercase name or quoted six-digit hex. The `#` starts a YAML comment outside quotes. No texture requires a particular ink.

| Neutral or cool | Hex | Warm or violet | Hex |
| --- | --- | --- | --- |
| `obsidian` | `#201D29` | `garnet` | `#8B233F` |
| `carbon` | `#252931` | `plum` | `#86395F` |
| `graphite` | `#262623` | `rhodonite` | `#D33969` |
| `galena` | `#374254` | `jasper` | `#A43A26` |
| `serpentine` | `#337962` | `carnelian` | `#B75A3D` |
| `malachite` | `#08765B` | `vermilion` | `#CB4425` |
| `jade` | `#147761` | `cinnabar` | `#D54826` |
| `turquoise` / `teal` | `#007E80` | `ochre` | `#C67C12` |
| `azurite` | `#2574B9` | `citrine` | `#D3990D` |
| `indigo` | `#304D9E` | `amethyst` | `#7450B4` |
| `lapis` | `#284BB6` | `tanzanite` | `#5E54AD` |
| `sodalite` | `#3649A0` | `opal` | `#37397D` |
