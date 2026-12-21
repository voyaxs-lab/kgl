---
description: Render a KGL file as a Mermaid diagram
disable-model-invocation: true
argument-hint: "<file.kgl> [view-slug]"
---

Check, then export a diagram with the CLI. This command adds no logic of its own.
Both the check and the export follow the `Use "path".` imports of the file given, so
the diagram is the merged graph of the file and everything it imports.

Run `kgl`; if it is not on PATH, run `"${CLAUDE_PLUGIN_ROOT}/scripts/kgl"` with the same arguments.

## Steps

1. Run `kgl check $ARGUMENTS` (the file is the first argument). Fix errors first; export refuses a source with errors.
2. With a view slug: `kgl export <file> --format mermaid --view <slug>`.
   Without one: `kgl export <file> --format mermaid`.
3. Show the Mermaid text in a `mermaid` code block. (An SVG of the viewer's own drawing is `kgl export <file> --format svg`, which needs Node.js and the viewer's drawing script; see `references/workflows.md`.)

## How to read the result

- Exit `0`: print the diagram.
- Exit `1`: the source has errors. Report them and run the check loop (`/kgl:check`).
- Exit `2`: usage error. A view slug that is not declared lists the available ones (for example `containers-of-shop`); show that list and ask which one. `--all-views --out-dir <dir>` writes every view to files.

Rules: `${CLAUDE_PLUGIN_ROOT}/skills/kgl/SKILL.md`.
