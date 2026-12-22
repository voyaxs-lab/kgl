---
description: Open the live, interactive diagram of a KGL file beside the chat
disable-model-invocation: true
argument-hint: "<file.kgl> [--view <slug>] [--port <n>]"
---

Start the live preview of a KGL file with the CLI and open it beside the chat. This command adds no logic of its own.
The preview follows the `Use "path".` imports of the file given, so it shows the merged graph of the file and everything it imports.

Run `kgl`; if it is not on PATH, run `"${CLAUDE_PLUGIN_ROOT}/scripts/kgl"` with the same arguments.

## Steps

1. Run `kgl check <file>` (the file is the first argument). Report the errors and their count, then go on: the preview keeps the last good diagram and shows the error count.
2. If a preview of the same file is already running in this session, reuse its address. Otherwise start `kgl preview $ARGUMENTS` as a background process (it keeps running) and read the address from its first stdout line, `kgl preview: http://127.0.0.1:<port>/`.
3. If the harness has a built-in browser pane (in the Claude desktop app, a tool that opens a URL there), open the address in it. Otherwise give the user the address to open in their browser.
4. Say which file and view are shown (the `--view` given, else the first view the viewer draws), that the diagram redraws when the file or one of its imports is saved, and that saying "stop the preview" stops it.
5. To stop it, stop that background process.

## How to read the result

- `kgl check` exit `1`: errors; report them and go on. Exit `2`: usage or I/O error; report it and stop.
- `kgl preview` keeps running while the file has errors. It exits `2` on a usage error, a missing file, or a missing preview script, Node.js or `kgl-lsp`: report the message and stop.
- `kgl preview` exits `2` and prints the usage, without a `preview` line, when the `kgl` it ran is older than the preview. Run `kgl --version` and compare it with the `version` in `${CLAUDE_PLUGIN_ROOT}/.claude-plugin/plugin.json`: say the `kgl` on PATH must be that version or later (update it, or take it off PATH so the plugin downloads the matching one), then show the static diagram with `kgl export <file> --format mermaid` as `/kgl:render` does.

Rules: `${CLAUDE_PLUGIN_ROOT}/skills/kgl/SKILL.md`.
