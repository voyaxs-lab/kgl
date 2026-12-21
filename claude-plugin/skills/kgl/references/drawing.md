# Drawing: units, shapes, icons and colour

A pointer-free reference for the drawing parts of a KGL model. The CLI
wins: `kgl check` says what a value must be.

## Units, shapes and icons

Core's kinds are a tree: `thing` (the universal unit) at the root, `person` (someone) and `something` (the
non-human unit) below it, and the seven non-human kinds below `something`. The shape says what a node is: every core
kind has a plain geometric shape and core has no icons. A model never says `something`: `Cache is a something.` is KGL271, say `store`.

| Kind | Shape |
| --- | --- |
| `thing` | dashed box |
| `person` | person |
| `something` | box |
| `system` | double box |
| `part` | box |
| `service` | ellipse |
| `store` | cylinder |
| `data` | parallelogram |
| `step` | rounded rectangle |
| `event` | hexagon |

A notation's kind writes its own `shape is...` (KGL272 otherwise). It may name an optional `symbol is <icon>` (its own, never
inherited) and a `keyword is <text>`, drawn as `«text»` above the name. The info panel shows the kind path as words
(`thing › something › data › class`). Two core kinds with the same shape, border, icon and keyword are KGL513; a notation is not checked.

## Colour

Three roles: `text` (names, labels, headers), `line` (outlines, borders, fact lines and end marks) and `fill` (the
inside of a shape). Flat and 2D: one solid colour per role. A line (a verb, a line style) takes `text` and `line` only.

| Where | Form |
| --- | --- |
| A colour is a value | `Orange is a colour.` then `Orange has values hex is "#ffb74d".` (lower case `#rrggbb`) |
| A kind, shape, verb or line style | `Team has values shape is box and fill is Mint.` (a name of core or of the file, or `"#rrggbb"`) |
| A model colours a name | `Draw Payment Service with fill Red.` (`with`, not a direction) |
| A model colours every kind or verb | `Draw every store with fill Green.` / `Draw every "calls" with line Blue.` |
| Two roles | `Draw Ledger with fill Yellow and line Orange.` |

Core declares Ink, Paper, Grey, the eight sticky-note colours and the default colours; an unset role takes the default of
core. A colour pair that is too faint is warning KGL260 (text 4.5 to 1, line 3 to 1, on the fill or on the page, in
both themes). Errors: KGL276 (a malformed `with`), KGL277 (unknown kind or verb), KGL278 (`fill` on a line), KGL279 (a
role set twice, the related line is named), KGL257 (an unknown colour name lists the known ones).

