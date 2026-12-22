# Changelog

## 0.2.3

- `kgl preview <file>` opens the live diagram of a file in a browser on your own computer, as the VS Code preview draws it: zoom, pan, views and the details of a node. It redraws when you save the file or a file it uses. It needs Node.js, and the command-line download now includes the `kgl-preview` folder it runs. Keep it next to `kgl`.
- The Claude Code plugin has `/kgl:preview <file>`, which opens that diagram beside the chat in the Claude desktop app.

## 0.2.2

- The licence now names the licensor: VO MINH TAM, trading as Voyaxs.
- The command-line download now includes the `kgl-codemap` program, which `kgl codemap` runs. Keep it next to `kgl`.
- `kgl export` can write a view's nodes and edges as JSON: `--view <name>` for one view, or `--all-views`, with `--format json`.

## 0.2.1

- First version listed on the Visual Studio Marketplace and Open VSX.
- The publisher is now `voyaxs-lab`, so the extension id is `voyaxs-lab.kgl-vscode`.
- If an earlier KGL (`naur.kgl-vscode`) is installed, this version offers to remove it, with one click.

## 0.2.0

- KGL is free: no trial, no account, no key, no network call.
- The `kgl` command line is its own download.
