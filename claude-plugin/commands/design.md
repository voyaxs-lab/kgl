---
description: Turn a system description into a checked KGL design with diagrams and a README for review
disable-model-invocation: true
argument-hint: "<brief text or path> [c4|uml|archimate|eventstorming] [out-dir, default design/]"
---

Turn a system brief into a design a software architect can review: a model in KGL (a root file and one file per area),
every view exported as a Mermaid diagram, and a README that embeds the diagrams. This command adds no rules of its own:
the notation, the views, the file layout and the flow are those of the skill, and the CLI is the judge.

Run `kgl`; if it is not on PATH, run `"${CLAUDE_PLUGIN_ROOT}/scripts/kgl"` with the same arguments.

## Arguments

From `$ARGUMENTS`: the brief is the text, or the path of a text file that holds it. A last word `c4`, `uml`, `archimate` or
`eventstorming` is the notation. A folder name after it (or last) is the output folder `<out-dir>`; the default is `design/`.

## Steps

1. Read `${CLAUDE_PLUGIN_ROOT}/skills/kgl/references/design.md` (the router, the question table, the multi-file layout, the flow). Do not read the language reference whole.
2. Read the brief. It needs a **scope** (what is inside the system, what is outside), an **audience** (who reviews it) and a **notation**
   (C4, UML, ArchiMate or EventStorming; the router in the guide says which fits). Ask at most 3 short questions, in one message, only about what the brief
   lacks; if it lacks nothing, ask nothing and write the assumptions you make at the top of the README.
3. Write the model in `<out-dir>`: a root file `<name>.kgl` (graph name, the `Use` notation lines, the shared names, the `Show` views and the
   `Use "areas/<area>.kgl".` lines) and one file per area under `<out-dir>/areas/`. Brief first as a generic graph, then kinds and views of the notation, as the guide's flow says.
   A name is short: write no text of more than 5 words twice. A sentence, rule or title goes once into `called` (`R1 is a part called "…" that uses X.`), then use `R1`; a name people use stays as it is.
   For EventStorming, first read the section "EventStorming" of `references/cheatsheet.md` and of `references/examples.md` (beside the guide).
   Every model file says `Use EventStorming.`, an area is a bounded context or a part of the process, and the views are
   `Show big picture.`, `Show process.`, `Show design of X.` (one per aggregate or bounded context worth a review), `Show contexts.`
   (when the board has bounded contexts) and `Show hot spots.` (when it has hot spots).
4. Run `kgl check --json <root>`. Apply each non-null `fix`, rewrite the rest from the message, and re-run until exit `0`.
5. Run `kgl say <root>` and compare it with the brief: every named thing is present, every flow is stated. Fix and check again.
6. Run `kgl refine --report <notation> <root>` until it says `nodes without a kind ... 0 of N`. Facts without a refinement are information, not a gap.
   With EventStorming, also resolve the board warnings of `check` (KGL249 to KGL252; they keep exit `0`): fix the board, or list each
   one that needs the architect's answer under **Open questions**.
7. Run `kgl fmt --write` on each model file, then `kgl check <root>` again.
8. Run `kgl export <root> --all-views --format mermaid --out-dir <out-dir>/diagrams`. It writes one `<stem>.<view>.mmd` file per `Show` sentence.
9. Write `<out-dir>/README.md` for the architect:
   - the title, one paragraph on what the system is, and the notation chosen;
   - the model files (`kgl graph --files <root>` lists them) and how to re-run steps 4, 6 and 8;
   - one section per diagram: the question it answers in one line, then the diagram embedded as a `mermaid` code block holding the text of its `.mmd` file;
   - **Assumptions** you made, **Decisions** you took while modelling (notation, what is external, names), and **Open questions** for the architect;
   - what the notation does not show (say so; do not promise a diagram KGL cannot draw).
10. Report: the files written, the check and the refine result, and the open questions.

## How to read the result

- Exit `0` from `check`: the model is clean. Exit `1`: errors, fix them and repeat. Exit `2`: usage or I/O error (a missing file or folder); report it and stop.
- `refine` and `export` refuse a source with errors, so a clean `check` comes first.
- An unknown `Show` view or kind is a diagnostic of the CLI; follow its message, not memory.

Rules: `${CLAUDE_PLUGIN_ROOT}/skills/kgl/SKILL.md`.
