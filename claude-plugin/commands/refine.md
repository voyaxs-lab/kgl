---
description: Report what a KGL file still needs for C4, UML, ArchiMate or EventStorming
disable-model-invocation: true
argument-hint: "<c4|uml|archimate|eventstorming> <file.kgl>"
---

Report refinement coverage with the CLI, then propose the missing sentences. This command adds no logic of its own.

Run `kgl`; if it is not on PATH, run `"${CLAUDE_PLUGIN_ROOT}/scripts/kgl"` with the same arguments.

## Steps

1. Take the notation and the file from `$ARGUMENTS`. Run `kgl check <file>` first and fix errors; refine refuses a source with errors.
2. Run `kgl refine --report <notation> <file>` (add `--json` for a document).
3. Propose, for each gap, one sentence: a kind sentence for a node without a kind (the report names the default kind; where it says `no default kind`, as EventStorming does, pick one from `${CLAUDE_PLUGIN_ROOT}/skills/kgl/references/cheatsheet.md`), a notation verb on the same pair for a fact without a refinement. A verb marked `(reversed)` swaps subject and object: `Place Order sends to Order.` is refined by `Order handles Place Order.`
4. Apply the sentences the user accepts, then re-run `check` and the report.

## How to read the result

- The report is information: gaps do not change the exit code (`0`).
- A fact marked "needs a notation verb" lists the verbs of that notation that refine its type. Do not duplicate the fact; add the verb on the same pair (the refinement merges into the one fact).
- Exit `1`: the source has errors. Exit `2`: unknown notation or usage error.

Rules: `${CLAUDE_PLUGIN_ROOT}/skills/kgl/SKILL.md`, section "Generic first, specific later".
