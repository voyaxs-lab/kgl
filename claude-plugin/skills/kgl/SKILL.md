---
name: kgl
description: Write, check, fix, refine, shorten and export KGL (.kgl) knowledge-graph files with the kgl CLI, and design a system architecture in KGL (C4, UML and ArchiMate diagrams such as context, containers, components, sequence and deployment; EventStorming boards). Use when the user writes, edits, checks, fixes, refines, shortens or exports a .kgl file, turns prose or a system brief into KGL sentences, reads a KGL diagnostic (KGL201, KGL302 and the other KGL codes), writes or reviews a feature spec with Given/When/Then scenarios, a glossary and requirement coverage (a business analyst or owner), asks for a software architecture or system design model, or wants to event-storm a process or domain (domain events, commands, policies, aggregates, bounded contexts).
---

# KGL toolkit

KGL describes a graph in short sentences you could say aloud. The CLI owns every rule: do not read the grammar or re-derive the language. Check first, then obey the output.

Language truth: `kgl check --json` (each diagnostic has a `message` and a `fix`) and
`references/diagnostics-short.md` (one line per code: meaning, fix). When this skill and the CLI
disagree, the CLI wins.

## Write a long text once

**A name is short: 1 to 5 words. Write no text of more than 5 words twice.** A sentence, rule,
requirement or title goes once into `called "…"` on a kind sentence, and every other sentence uses
the short name (`R1`, `D-007`, `Oms`). A name people use stays as it is (`First Notice Of Loss`);
give nothing an ID only to have one: a reader needs words.

```kgl
Graph Bank.
R1 is a thing called "There is one connector for each bank" stated in "src/bank.ts:30" that uses Router.
Onboarding uses R1.
```

Quote the text (unquoted, it swallows `that …`). `stated in` before `that` is the source of `R1`,
after the clause of its facts. One `that` clause (a second verb: a new sentence).

## The loop

1. **Check:** `kgl check --json <file>` (an existing file first, to learn its baseline; a new file after the first sentences). Exit `0` clean (warnings allowed), `1` errors, `2` usage or I/O. Each
   diagnostic has `code`, `message`, `line` and `fix`. Which binary: next section.
2. **Write or fix.** Apply a `fix` that is not `null` (`span` bytes replaced by `replacement`); when it is `null`, rewrite the sentence from the message. One sentence at a time: a fix can uncover the
   next diagnostic. Never edit around a diagnostic by guessing.
3. **Check again** until exit `0`.
4. **Read back:** `kgl say <file>` prints what was understood, as word sentences. Compare it with the intent; it catches what `check` cannot (an invented kind, a merged name).
5. `kgl fmt --write <file>`, then render with `kgl export` (`references/workflows.md`; Mermaid or DOT anywhere; `--format svg` also needs Node.js, see below). The live
   diagram beside the chat (zoom, pan, views, redrawn on save; one server for each repository): `commands/preview.md`.

## Which kgl

Run `kgl`. If it is not on PATH, run `"${CLAUDE_PLUGIN_ROOT}/scripts/kgl"` with the same arguments: it uses a `kgl` on PATH, else a release binary it downloads once, else prints how to fix it.

- `kgl --version` cannot show the commit, so do not trust an old binary; contributors to KGL build it from source.
- **SVG export** (`--format svg`) also needs Node.js. If `kgl` exits `2` and says what is missing, export Mermaid or DOT and
  say so.
- Other commands: `tokens`, `notation` (a notation file's profile), `diff`, `refine --report`, `graph --files`, `spec coverage`, `spec evidence`, `spec verify` (all three in one run; give a spec name, or nothing for every spec below the folder); `kgl` alone prints the usage.

## Route: task, then reference

| The task | Read |
| --- | --- |
| Design a system, pick a notation, model from a brief, split a model into files, diagrams for review | `references/design.md` |
| Event-storm a process or domain: the kinds, verbs and views of the board | `references/cheatsheet.md`: `grep -n -A12 '^## EventStorming'` reads that section; a sample in `references/examples.md` |
| Shorten a file (kind lists, lists, `then` chains, `called` aliases) | `references/compact.md` |
| Write or review a feature spec: scenarios (Given, When, Then), terms, requirements, the three files, `kgl spec coverage`, KGL230 to KGL248, a new scenario ID | `references/spec.md` |
| Order the layers of a spec (spec first, then build and verify), write the gates `draft` to `approved`, KGL265 to KGL267, `Show requirements of <feature>.` | `references/spec-life-cycle.md` |
| Prove a rewrite kept the graph (`kgl diff`), edit a file safely, prose to KGL, refine, render, imports | `references/workflows.md` |
| Look up a sentence form, symbol, kind, verb, view, import rule or alias | `references/cheatsheet.md`; a shape, symbol or colour: `references/drawing.md` |
| See a runnable sample for a notation | `references/examples.md` |
| Write a team's own notation (a notation file loaded with `Use "team.kgl".`), or a rule that a description is mandatory (`Service` or `UML class has values description is required.`, KGL287) | `references/notation-guide.md` (step-by-step guide) |
| A rule of the language | Run `kgl check --json <file>`: the `message` says the rule and the `fix` field repairs it; the CLI is the judge |
| An error code you do not know | `references/diagnostics-short.md`: `grep -n '^KGL201 '` (your code) reads that line only |

## A sentence

Subject, verb in third person, object. Names are plain words, any case. Generic first.

```kgl
Graph Shop.
Customer uses Web App for browsing.
Web App calls Order Service using HTTPS.
Shop contains Web App, Order Service and Order Database.
Order has many Order Lines.
Order Service is a container.
Order has fields id, total as money and status.
Show containers of Shop.
```

Generic verbs: `uses`, `calls`, `has`, `has one`, `has many`, `contains`, `reads from`, `writes to`, `sends to`, `leads to`, `implements`, `is assigned to`, `influences`. Map any other English verb
onto one of these and keep the wording in a modifier (`for`, `when`, `using`, `described as`, `called`). A list may stand on one side of a fact. Symbols (`->`, `-.->`, `==>`) are equal to words; match
the file's style. All forms: `references/cheatsheet.md`.

## Generic first, specific later

Write the generic graph first: it is already valid. Then add kind sentences, a `Use C4.` / `Use UML.` / `Use ArchiMate.` / `Use EventStorming.` line and `Show` views; do not rewrite the facts.
Write `Customer is a C4 person.`, not `a person`: a bare `person` is also a core kind and still counts as a gap; in EventStorming write `a domain event`, not `an event`, for the same reason.
EventStorming `handles` and `reacts to` refine the generic fact written the other way round: `Place Order sends to Order.` takes `Order handles Place Order.` `kgl refine --report
<c4|uml|archimate|eventstorming> <file>` lists the nodes without a kind (the gap; drive it to 0) and the facts without a refinement (information, not a gap; a fact the notation allows as it is is
counted as carried by core, not listed).

## Mistakes an agent makes

| Mistake | Wrong | Right | Code |
| --- | --- | --- | --- |
| A sentence as the name, written in every fact | `"Each bank has one connector" is a part.` `"Each bank has one connector" uses Router.` | `R1 is a thing called "Each bank has one connector" that uses Router.` | none: `check` accepts both |
| A rule is not a kind | `R1 is a rule called "…"` | `R1 is a thing called "…"` | KGL302 |
| Invented verb | `Customer browses Shop` | `Customer uses Shop for browsing` | KGL201, no fix |
| Base verb form | `A use B` | `A uses B` | KGL202 |
| Lists on both sides | `A and B uses C and D` | two sentences | KGL203 |
| `is a` with a node name | `Gold is a Customer` | `Gold is a kind of Customer` | KGL301 (KGL302 if `Customer` is not mentioned yet) |
| Reverse arrow | `A <- B` | `B -> A` | KGL004 |
| Verb change in a chain | `A leads to B then calls C` | a new sentence | KGL205 |
| `with fields` | `Order is a class with fields id` | `Order has fields id` | KGL310 (warning) |
| `can` in a `with` list | `A is a class with x and can go` | `A is a class with x that can go` | KGL310 (warning) |
| UML qualifier | `A has one B qualified by key` | `A has one B described as qualified by key` | KGL264 (warning) |
| Reserved word in a name | `Order Uses Service uses Cache` | `"Order Uses Service" uses Cache` | KGL101 |
| Unknown field type | `buyer as Custmer` | `buyer as Customer` | KGL801 (warning) |

Unknown kind: KGL302, take one from the cheatsheet. One structural error per sentence is reported: trust the code.

## Rules that save time

- One root file may import others with `Use "path.kgl".`; all commands follow the imports.
- A rewrite must keep the graph: keep a before, run `kgl diff before after` (exit `0` equal; the graph name counts only when both files have a `Graph` line).
  Never compare raw `kgl export` JSON: it carries source positions.
- Say what KGL does not draw (`design.md` section 1); do not promise it.
- In one go (plugin): a design `/kgl:design <brief> [c4|uml|archimate|eventstorming]`; a feature spec `/kgl:spec <brief>`, one more scenario `/kgl:spec add "<scenario>" to <folder>`.
- Map a repository and write a checked narrative (`kgl codemap`, `kgl codemap narrative --check`, plugin `/kgl:codemap <repo>`): `references/codemap.md`.
