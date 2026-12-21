---
description: Check a KGL file and fix its diagnostics
disable-model-invocation: true
argument-hint: "<file.kgl>"
---

Check a KGL file with the CLI and apply its fixes. This command adds no logic of its own.
It follows the `Use "path".` imports of the file given, so the diagnostics of the
imported files are reported too, each named by the file it was found in.

Run `kgl`; if it is not on PATH, run `"${CLAUDE_PLUGIN_ROOT}/scripts/kgl"` with the same arguments.

## Steps

1. Run `kgl check --json $ARGUMENTS`.
2. Apply each diagnostic's `fix` when it is not `null`, one sentence at a time, and re-run step 1.
3. Run `kgl say $ARGUMENTS` and compare the word sentences with the intent.

## How to read the result

- Exit `0`: no errors (warnings allowed). Report the warnings, then the read-back.
- Exit `1`: errors. Each diagnostic has a `code`, `message`, `line`, `column` and `fix`. Apply the fix; when `fix` is `null`, rewrite the sentence from the message. Look the code up in `${CLAUDE_PLUGIN_ROOT}/skills/kgl/references/diagnostics-short.md`, one line only (`grep -n '^KGL201 '` for your code).
- Exit `2`: usage or I/O error (missing file). Report the message and stop.

Do not guess around a diagnostic; fix it, then re-check until exit `0`.

Rules: `${CLAUDE_PLUGIN_ROOT}/skills/kgl/SKILL.md`.
