# Changelog

## 0.2.4

Please update: this version closes security holes in the downloaded `kgl` (see Security).

### New

- `kgl export --format svg` now works with the download: the drawing of the preview as an SVG file. It needs Node.js.
- `kgl preview` has one server for each repository, which keeps running while you work. It shows a file or a whole folder (with a side panel of its files), the code beside the diagram, and the errors below it with the line. When the computer can watch no more files, it says so and checks them every 2 seconds instead.
- `kgl codemap` reads Java (Maven), TypeScript, JavaScript and Rust code by itself, without an index file: what uses what, the classes and functions, and what their comments say.
- `kgl codemap agree <dir>` says whether the files of a map still agree with each other.
- `kgl relations <file>` lists every relation of a model.
- A sentence can give a thing or a fact where it was read (`stated in "docs/notes.md"`) and a second name (`also called "..."`).
- A team can make a description mandatory in its own notation file (`Service has values description is required.`, or `UML class has values ...` for a word of a built-in notation). `kgl check` and the editor warn about each such thing that has none.
- VS Code has a "Get started with KGL" walkthrough (it came with 0.2.3 and was not named there).

### Better

- A diagram that is too large to read as one picture opens as an overview that you read one part at a time, with the whole diagram one click away.
- Separate parts of a large drawing are set in rows so that they can be read.
- Large files with many names are checked much faster, with the same answers.
- A drawing uses the shapes and colours of your own notation file, and a web address in a description is a link in the details panel.
- The Claude Code plugin writes a long sentence once and then uses its short name.

### Security

- `kgl export --format svg` and `kgl preview` in 0.2.3 and earlier run a script found in the folder they are used in, or above it, so a repository from somebody else could run its own code. `kgl` now runs only the script beside itself (or the one you name in `KGL_SVG_SCRIPT` or `KGL_PREVIEW_SCRIPT`).
- `kgl` and the plugin no longer start a program from the current folder through an empty or relative entry of `PATH`.
- A project can no longer bring saved results that answer for a check: `kgl` and the VS Code extension keep their saved results in your own cache folder.
- `kgl codemap` writes `[hidden]` in place of passwords, keys and tokens that it recognises. It can miss some.

### Good to know when you update

- `kgl preview` now ends at once and leaves the server running. Close a diagram with `kgl preview --close <file>`, stop the server with `kgl preview --stop`.
- Saved results are no longer kept in `.kgl-cache` in your project. You can delete that folder; your `.layout` files stay where they are and are still used.
- `stated in "..."` before a file name or a web address in quotes, and `also called "..."`, now have their own meaning. Text that reads that way is no longer part of the text before it.
- There are limits now: one file up to 16 MiB; one model up to 20,000 files, 64 MiB of text and 64 imports in a row.
- A code map of a Java, TypeScript, JavaScript or Rust project now shows what uses what. Rules in `codemap.toml` that had nothing to look at before can now report violations, and `--check` then ends with 1. The map files change, so make the map again.
- On macOS the programs are not signed by Apple. After a download with a browser, run `xattr -dr com.apple.quarantine <folder>` on the unpacked folder.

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
