# Workflows

Commands are written `kgl <command>`: see "Which kgl" in `SKILL.md` for the binary that runs.
Rules live in the CLI; these are the steps. Design from a brief: `design.md`. Shortening: `compact.md`.

## 1. Prose to KGL

1. Pick the entities (nouns) and the relations (verbs). One fact per sentence.
2. Write `Graph <Name>.`, then generic facts in third person: `uses`, `calls`, `has`,
   `has many`, `contains`, `reads from`, `writes to`. Keep a list on one side only.
3. Put purpose, protocol or condition in modifiers: `for`, `using`, `when`.
4. `kgl check --json f.kgl`; apply each non-null `fix`, re-check until exit `0`
   (see `diagnostics-short.md` for the code).
5. `kgl say f.kgl` and compare with the prose. Every sentence of the prose should have a
   line; look for invented kinds, merged names (`Research and Development`), and
   `fields fields`.
6. `kgl fmt --write f.kgl`, then render (workflow 3).

## 2. Generic to C4, UML or ArchiMate

1. Start from a clean generic file. Do not rewrite facts.
2. Add kind sentences: `Customer is a C4 person.` (a bare `person` stays a gap, `design.md`),
   `Order Service is a container.`, `Order is a class.` Add `Use ArchiMate.` or `Graph... using C4.` where a notation
   needs loading.
3. `kgl refine --report c4 f.kgl` (or `uml`, `archimate`, add `--json`): it lists nodes
   with no kind of that notation (with the default kind), and facts with no refinement.
   Facts marked "needs a notation verb" lack a verb the notation can read; in C4 every fact is
   listed and that is information, not a gap.
   A fact the notation allows as it is (the `spec` profile's `contains` and `is assigned to`,
   ArchiMate's `is assigned to`) is counted on a line `facts carried by core`, not listed.
4. Fill the gaps: kinds for nodes, notation verbs on the same pair
   (`Payment Service serves Checkout.`). Re-run `check` and `refine --report`.
5. Add `Show...` sentences. In `Show X as ArchiMate`, KGL408 means a shown node has no
   ArchiMate kind; KGL409 means a `uses`, `calls` or `leads to` fact needs a specific verb.

## 3. Render

- Whole graph: `kgl export f.kgl --format mermaid` (or `dot`; `json` is the IR).
- One view: `kgl export f.kgl --format mermaid --view containers-of-shop`. A slug that is
  not declared lists the available ones.
- Every view: `kgl export f.kgl --format mermaid --all-views --out-dir out/`.
- SVG (the viewer's own drawing, a picture to open or attach): `kgl export f.kgl --format svg --view containers-of-shop`
  (`--all-views --out-dir out/` for every view, `--theme dark`). It needs Node.js. The drawing script
  `kgl-svg.mjs` comes with `kgl` from release 0.2.4, in the `kgl-preview` folder beside it (the plugin's download has it). An
  older or hand-built `kgl` takes `KGL_SVG_SCRIPT=<path of kgl-svg.mjs>`; `kgl` never takes the script from the current folder.
  Without Node.js or the script `kgl` exits 2 and says what is missing: use Mermaid or DOT there and say that SVG was not
  possible.
- Export refuses a source with errors; fix `check` first.
- Live diagram in a browser: `kgl preview <file or folder>`. Each repository (and each further checkout of it) has one server, which reads nothing
  outside it: `--list` and `--stop` mean the repository of the current folder, `--all` every one (`commands/preview.md`).

## 4. Edit an existing file

1. Keep a before (workflow 7), then `kgl check f.kgl`, so you know the baseline.
2. Edit; keep the file's style (words or symbols).
3. `kgl check`, `kgl fmt --check f.kgl`, then `kgl diff before after` (workflow 7) to confirm
   only the intended nodes and facts changed. `kgl diff` exits `1` when graphs differ; that is
   information.

## 5. Dictation (when present)

If `kgl speak` exists, it turns the text of dictated speech into KGL. If
`kgl check --from-speech` exists, use it on a transcript instead of `check`. Run `kgl --help`
to see whether they are available in this build.

## 6. Multi-file model

When a model is large, or the same name is used in more than one part of it, split it
into files and merge them by name.

1. Pick a root file. It holds `Graph <Name>.` and the shared names, and imports the
   others: `Use "parts/claims.kgl".`, `Use "application/*.kgl".`. Paths are relative to
   the root file's folder; the last segment ends in `.kgl`; `*` and `?` are allowed in
   the last segment only.
2. Write each imported file on its own: its own `Use <Notation>` decides which verbs
   and kinds its sentences may use; the merged graph has the union.
3. `kgl check root.kgl`: it follows the imports from the root file and prints each
   diagnostic with the file it was found in (the root as given, the others below the
   import root). Fix until exit `0`.
4. `kgl graph --files root.kgl`: lists the import closure, the root first and then each
   file it imports, depth first, in merge order. Use it to confirm the files you expect
   are in the graph.
5. `--root <dir>` sets the import root to a folder other than the root file's folder
   (the root file must be inside it, else exit `2`). The merged graph is the same; the
   paths in the output are written below the import root, so they change with `--root`.

## 7. Prove a rewrite keeps the graph

After shortening, reordering, `fmt --style` or splitting a file, one command says whether the
graph is the same: `kgl diff before.kgl after.kgl`. It compares nodes by id and facts by id,
ignores source positions, and reads each side with its imports. Exit `0` equal, `1` different
(the list follows), `2` an error (a file with errors or unreadable: run `check` on it).

1. **Keep a before, in a place where its `Use` paths still resolve.** A copy in another folder
   cannot find `Use "areas/x.kgl".`.
   - Not committed: copy the whole model folder first, `cp -r model model.before`, and diff
     `model.before/shop.kgl model/shop.kgl`. One self-contained file: `cp f.kgl f.before.kgl`
     (the graph name is compared only when both files have a `Graph` line, so a copy under
     another name still exits `0`).
   - Committed: from the model's folder, `B=$(mktemp -d); git archive HEAD. | tar -x -C "$B"`,
     then `kgl diff "$B/shop.kgl" shop.kgl`. `git show HEAD:<path>` of one file loses its folder,
     so use it only for a file with no imports.
2. Edit, then `kgl check` the after.
3. `kgl diff before after`. Exit `0`: done, say so. Exit `1`: read the list, `+` added, `-`
   removed, `~` changed. Fix a dropped fact; accept an alias rename (one node removed, one added,
   see `compact.md`) only when the rename was the point.
4. Never compare raw `kgl export` JSON or any text of two exports: nodes carry source `spans`
   that differ after any rewrite. `kgl diff --json` gives the same list for a script.

