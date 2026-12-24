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

## What it runs and connects to

- **One download.** Only when `kgl` is not on your `PATH`: the plugin fetches the release that
  matches its version from https://github.com/voyaxs-lab/kgl-tools/releases over HTTPS, with no
  login and no token, checks it against the published `SHA256SUMS`, and keeps it in
  `~/.cache/kgl` (`$XDG_CACHE_HOME/kgl`; on macOS `~/Library/Caches/kgl`, on Windows
  `%LOCALAPPDATA%\kgl`). It writes nothing outside that folder and never uses `sudo`. On Windows, Claude Code runs the
  launcher through Git Bash.
- **A compiled program.** The release holds `kgl`, `kgl-lsp` and `kgl-codemap`, which are compiled
  programs whose source is not public, and the `kgl-preview` folder (JavaScript, run by Node.js).
  The skill and the commands run `kgl` on the files you name. The programs make no network
  calls and send nothing anywhere.
- **A local web server, only for `/kgl:preview`.** It starts one preview server for each repository,
  which serves its diagrams on `127.0.0.1` (your own computer only) with a token and redraws them when you
  save. For a folder you open, it lists the `.kgl` files below it. It runs until you stop it,
  the last diagram or folder is closed, or a day passes unused.

More: https://voyaxs.com/kgl/

## Licence

The plugin is Apache-2.0 (see `LICENSE` and `NOTICE`). The `kgl` program it downloads is under
its own licence, the KGL Freeware License, which ships with that program.
