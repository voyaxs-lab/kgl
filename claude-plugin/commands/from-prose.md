---
description: Write KGL from a prose description using the check loop
disable-model-invocation: true
argument-hint: "<prose or path to a text file> [output.kgl]"
---

Turn a prose or architecture description into a KGL file and prove it is valid. This command adds no logic of its own.
For a whole system design (several files, kinds, diagrams, a README) use `/kgl:design`.

Run `kgl`; if it is not on PATH, run `"${CLAUDE_PLUGIN_ROOT}/scripts/kgl"` with the same arguments.

## Steps

1. Read the prose from `$ARGUMENTS` (text or a file). Choose the output path (default `model.kgl`).
2. Write `Graph <Name>.` and one generic fact per sentence in third person, a list on one side only. Read `${CLAUDE_PLUGIN_ROOT}/skills/kgl/references/cheatsheet.md` for the forms; do not invent syntax. A name is short: write no text of more than 5 words twice. A sentence, rule or title goes once into `called` (`R1 is a part called "…" stated in "file:7" that uses X.`), then use `R1`; a name people use stays as it is.
3. Run `kgl check --json <file>`. Apply each non-null `fix`, rewrite the rest from the message, and re-run until exit `0`.
4. Run `kgl say <file>` and compare each line with the prose. Fix invented, merged or missing facts and check again.
5. Run `kgl fmt --write <file>`.
6. Offer a render: `kgl export <file> --format mermaid`.

## How to read the result

- Exit `0` from `check`: the file is valid. Report the file path and the read-back.
- Exit `1`: apply the fixes and repeat. Report the codes you fixed.
- Add C4, UML, ArchiMate or EventStorming kinds only when the user asks (`/kgl:refine`); a request to event-storm asks for EventStorming.

Rules: `${CLAUDE_PLUGIN_ROOT}/skills/kgl/SKILL.md`.
