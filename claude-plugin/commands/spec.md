---
description: Write a feature spec (three KGL files) from a brief, or add a scenario to an existing spec, and report its coverage
disable-model-invocation: true
argument-hint: "<feature brief text or path> [out-dir, default spec/<feature>/]  |  add \"<scenario brief>\" to <spec file or folder>"
---

Turn the brief of a feature into a spec a business analyst owns: the three files of one feature (the spec for the BA, the
build for the developer, the verify for QA) that pass the check, with the coverage the files show and what each owner still has
to fill in. The second form adds one scenario to a spec that exists. This command adds no rules of its own: the shape of the
files, the scenario steps, the glossary and the diagnostics are those of the guide, and the CLI is the judge.

Run `kgl`; if it is not on PATH, run `"${CLAUDE_PLUGIN_ROOT}/scripts/kgl"` with the same arguments.

## Arguments

From `$ARGUMENTS`:

- **A new feature** (the default): the brief is the text, or the path of a text file that holds it. A folder name after it (or last)
  is the output folder `<out-dir>`; the default is `spec/<feature>/`, where `<feature>` is a short lower-case name from the brief
  (`library-lending`).
- **A new scenario**: the form `add "<scenario brief>" to <spec file or folder>`. The target is a `.spec.kgl`, a `.verify.kgl` or a
  folder that holds the three files of one feature (when it holds several features, ask which one).

## Steps for a new feature

1. Read `${CLAUDE_PLUGIN_ROOT}/skills/kgl/references/spec.md` (the three files, the scenario, the glossary, the stub). Do not read the language reference whole.
2. Read the brief. It needs **who the user of the feature is**, **what counts as done** (the acceptance of each rule) and **what to call the terms**.
   Ask at most 3 short questions, in one message, only about what the brief lacks; if it lacks nothing, ask nothing and write the
   assumptions you make as a comment at the top of the spec file.
3. Choose the IDs as the guide's section 8 says: a prefix of two or three capitals that no scenario in `<out-dir>` or its parent folder uses yet (`grep` the existing `.spec.kgl` files). Then write the three files and the folder's index in `<out-dir>`:
   - `<feature>.spec.kgl`: the glossary, the feature, the requirements with their criteria, the background, and one scenario for each criterion, as the guide's
     Checkout file does. Business words only: no screens, URLs, selectors, test names or class names.
   - `<feature>.build.kgl`: the head (`Use "<feature>.spec.kgl".`, `Graph <feature> build.`, `Use Spec.`) and a comment `// TODO developer: ...` that
     says to declare the building blocks and to assign each scenario with `<ID> is assigned to ...`. Assign nothing yourself: the developer decides.
   - `<feature>.verify.kgl`: the head that loads the spec file (`Use "<feature>.spec.kgl".`, never the build file), one verification for each scenario (`VER-<ID> verifies <ID> using <method>.`, the method `api`, `unit`, `e2e` or `cli` as the
     checkout example does), and for each one an evidence stub `"tests/<feature>.test.ts#<ID>"` that `proves` it, and a comment `// TODO QA: ...` that says
     the test file does not exist yet and must name each scenario ID.
   - `index.kgl`, when the folder has none: `Use "*.build.kgl".` and `Use "*.verify.kgl".`, which join the two layers for the whole picture.
   - Give a scenario a name unlike the name of its requirement or its criterion: two things never share a name (KGL102, guide section 4).
4. Run `kgl check --json <out-dir>/<feature>.verify.kgl` and `kgl check --json <out-dir>/index.kgl` (the verify file does not read the build file). Apply each non-null `fix`, rewrite the rest from the message, and re-run until exit `0`.
   An error about an incomplete scenario (KGL231, KGL234 and the others of the guide's table) is fixed by writing what is missing, never ignored.
   A warning of the spec file (KGL232, KGL235, KGL237 to KGL240, KGL243) is fixed too. KGL241 and KGL242 may remain (the developer and QA close them); report them.
   While the build file assigns nothing, `check` stays silent about KGL242: it shows in the coverage of `index.kgl`.
5. Run `kgl say <out-dir>/<feature>.spec.kgl` and show the read-back, so the user can compare it with what they meant: every rule of the brief is a criterion, every criterion a scenario.
6. Run `kgl spec verify <feature>` from `<out-dir>` (or `kgl spec verify <out-dir>/<feature>.verify.kgl`; the evidence paths are read from the folder of the verify file, so no flag): one command that runs the check, the coverage with evidence and the evidence resolution (add `--json` when you need the numbers; `kgl spec coverage <feature>` prints the table of requirements and criteria; `kgl spec verify` alone verifies every spec below the current folder). Once the build file assigns scenarios, verify `index.kgl`, which reads both layers: the verify file alone says they are assigned to nothing.
7. Report, in plain words:
   - the files written and the result of the check (exit code, the warnings that remain);
   - the coverage line: the scenarios, the requirements, the percent, and each gap;
   - the evidence result and the verdict: the stub files do not exist yet, so `kgl spec verify` ends `spec verify: FAIL` (exit `1`) and reports them (KGL244) until QA writes them: say that this is expected;
   - the assumptions and the questions left for the BA;
   - **next step for each owner**: the BA (compare the read-back, answer the questions), the developer (the building blocks and `is assigned to`), QA (the verification methods and the evidence files).

## Steps for a new scenario

1. Read `${CLAUDE_PLUGIN_ROOT}/skills/kgl/references/spec.md`, sections 3, 4 and 7.
2. Find the files (the target, or its feature folder). Copy the three files to a scratch folder as `before/`, run `kgl check --json <verify>` and note the diagnostics it reports now: they are the baseline.
3. Run `kgl spec coverage <verify> --json`. The next free scenario ID and criterion ID are the highest number of the prefix plus one (the guide's section 8); never reuse an ID.
4. Read the scenario brief. Ask at most 3 short questions, in one message, only about what it lacks (which requirement the new criterion belongs to, what counts as done, what to call a term); otherwise state the assumptions in your report.
5. Edit the spec file only: a new criterion, its line in the requirement (`REQ-... contains AC-...`), the scenario with its `covers` line and its block of steps, its line in the feature (`<feature> contains <ID>.`),
   and each term its steps use. One `When` for the scenario; two actions are two scenarios.
6. Run `kgl check --json <verify>` and apply each non-null `fix` until exit `0`, as in the steps above. Only KGL241 and KGL242 may remain for the new scenario (nothing builds or verifies it yet).
7. Prove that nothing else changed: `kgl diff before/<feature>.verify.kgl <verify>` shows only the added criterion, scenario, terms and facts (exit `1` is expected); an old node or fact that is removed or changed is a mistake, undo it.
8. Run `kgl say <spec file>`, `kgl spec coverage <verify>`, and show `git diff` of the files (or a `diff -u` against `before/` when the folder is not in git).
9. Report the files changed, the check result, the coverage line, the new IDs, and the next step for each owner: the developer assigns the scenario, QA adds its verification and evidence.

## How to read the result

- Exit `0` from `check`: no error. Exit `1`: errors, fix them and repeat. Exit `2`: usage or I/O error (a missing file or folder); report it and stop.
- `kgl spec coverage` counts a scenario as planned when it is assigned and verified, and as implemented only when its evidence resolves (`--evidence`).
- A rule of the language is a diagnostic of the CLI: follow its message, not memory. Look a code up in `${CLAUDE_PLUGIN_ROOT}/skills/kgl/references/diagnostics-short.md`, one line only (`grep -n '^KGL234 '`).

Rules: `${CLAUDE_PLUGIN_ROOT}/skills/kgl/SKILL.md`.
