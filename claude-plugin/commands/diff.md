---
description: Prove that a rewrite of a KGL file kept the same graph
disable-model-invocation: true
argument-hint: "<before.kgl> <after.kgl>"
---

Compare two KGL files (or models with imports) by their graph, not by their text. Use it after shortening,
reordering, `kgl fmt --style` or splitting a file. This command adds no logic of its own.

Run `kgl`; if it is not on PATH, run `"${CLAUDE_PLUGIN_ROOT}/scripts/kgl"` with the same arguments.

## Steps

1. Take the file before and the file after from `$ARGUMENTS`. If there is no "before" yet, stop and say how to keep one:
   `${CLAUDE_PLUGIN_ROOT}/skills/kgl/references/workflows.md`, workflow 7 (a copy must sit where its `Use` paths still resolve).
2. Run `kgl check <after>` and fix errors; `diff` reads only files without errors.
3. Run `kgl diff <before> <after>` (add `--json` for a script).
4. Report the result as the exit code says.

## How to read the result

- Exit `0`: the graphs are equal. Say so; the rewrite is safe.
- Exit `1`: the graphs differ and the list follows: `+` added, `-` removed, `~` changed. Restore a dropped fact. An alias rename shows as one node removed and one added; accept it only when the rename was the point.
- Exit `2`: a file has errors or cannot be read. Run `/kgl:check` on it.
- Never compare the text of two `kgl export` results: nodes carry source positions that differ after any rewrite.

Rules: `${CLAUDE_PLUGIN_ROOT}/skills/kgl/SKILL.md`, section "Rules that save time".
