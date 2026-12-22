# KGL plugin for Claude Code

Write, check, fix, refine and export KGL (`.kgl`) knowledge graphs, and design a system
architecture (C4, UML, ArchiMate, EventStorming) from a brief, with the `kgl` program checking
every sentence. The plugin gives Claude a skill (`kgl`) and the commands `/kgl:check`,
`/kgl:design`, `/kgl:spec`, `/kgl:refine`, `/kgl:render`, `/kgl:preview`, `/kgl:diff`,
`/kgl:from-prose` and `/kgl:codemap`.

## Install

```
/plugin marketplace add voyaxs-lab/kgl-tools
/plugin install kgl@voyaxs
```

## What it needs

The `kgl` program. If `kgl` is not on your `PATH`, the plugin downloads the release that matches
its version once, from the public releases of `voyaxs-lab/kgl-tools`, and checks it against the
published SHA-256 sums before it runs it. The `kgl` program is downloaded on first use and is under the KGL Freeware License 1.0, whose path the plugin shows on that download. Exporting SVG and `/kgl:preview` also need Node.js.

More: https://voyaxs.com/kgl/

## Licence

The plugin is Apache-2.0 (see `LICENSE` and `NOTICE`). The `kgl` program it downloads is under
its own licence, the KGL Freeware License, which ships with that program.
