---
description: Open the live, interactive diagram of a KGL file or folder beside the chat
disable-model-invocation: true
argument-hint: "<file.kgl|folder> [--view <slug>] [--port <n>]"
---

Show a KGL file, or a folder of them, with the CLI and open it beside the chat. This command adds no logic of its own.
Each repository has one preview server, which shows every diagram of that repository from every chat. Each further checkout of a repository, and a repository inside another one, is a repository of its own; files in no repository share one server. A server opens nothing outside its repository (only a `Use` into a repository inside it is still read as part of a diagram) and keeps its address.
The preview follows the `Use "path".` imports of the file given, so it shows the merged graph of the file and everything it imports.

Run `kgl`; if it is not on PATH, run `"${CLAUDE_PLUGIN_ROOT}/scripts/kgl"` with the same arguments.

## Steps

1. Run `kgl check <file>` (the file is the first argument; skip this for a folder). Report the errors and their count, then go on: the preview keeps the last good diagram and lists the errors below it.
2. Run `kgl preview --list`; it ends at once. Exit `2` with a usage that has no `--list` means this `kgl` is too old for the one server: if that usage still has `kgl preview`, run `kgl preview $ARGUMENTS` in the background and stop that process to stop the preview (if not, see the last point below). On exit `0`, run `kgl preview $ARGUMENTS` as a normal command, not in the background. It adds the file to the one server, prints `kgl preview: <address>` as its first line and ends with exit `0`. The same file always has the same address, and a second call for the same repository never starts a second server. A diagram of another repository or checkout gets the server of that one, at another port. Do not add `--port` unless the user asks for a port.
3. If the harness has a built-in browser pane (in the Claude desktop app, a tool that opens a URL there), open the address in it. Otherwise give the user the address to open in their browser.
4. Say which file or folder and view are shown (the `--view` given, else the first view the viewer draws) and that the diagram redraws when the file or one of its imports is saved. The second line, `all diagrams of <repository>: <address>`, is the start page: it lists what is open in that repository and links the other running ones. A folder opens with a side panel of all KGL files below it.
5. When the user asks to stop a preview, or the work is done and they no longer look, run `kgl preview --close <file>`, only for diagrams you opened yourself. Run `kgl preview --stop` only when the user asks to stop the whole server: other chats use it too. `kgl preview --list` shows what is open. `--list` and `--stop` mean the repository of the current folder, or of a path given after them; `--all` means every repository.

## How to read the result

- `kgl check` exit `1`: errors; report them and go on. Exit `2`: usage or I/O error; report it and stop.
- While the file or a file it uses has errors, the page lists them below the diagram as a compiler does: place, code, message, the line and, when there is one, a help. A click on a place shows the line in the code, the button beside it copies `path:line:column`. The last good diagram stays, pale.
- A panel at the right shows the code (a button at the diagram or Ctrl+\ opens it). It is read only: the user edits the file, and the page follows.
- `kgl preview` exits `0` also while the file has errors. It exits `2` on a usage error, a missing file, or a missing preview script, Node.js or `kgl-lsp`, or a server that cannot start: report the message and stop.
- It also exits `2` when the running server is of a newer KGL: the message names both versions. Report it and stop; do not stop the server unless the user asks.
- It exits `2` as well for a `--root` above the repository, a file the server may not read (it lies outside the repository) and when 12 servers run already (the message names them): report it and stop.
- `kgl preview` exits `2` and prints the usage, without a `preview` line, when the `kgl` it ran is older than the preview. Run `kgl --version` and compare it with the `version` in `${CLAUDE_PLUGIN_ROOT}/.claude-plugin/plugin.json`: say the `kgl` on PATH must be that version or later (update it, or take it off PATH so the plugin downloads the matching one), then show the static diagram with `kgl export <file> --format mermaid` as `/kgl:render` does.

Rules: `${CLAUDE_PLUGIN_ROOT}/skills/kgl/SKILL.md`.
