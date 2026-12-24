# KGL cheatsheet

A pointer table, not a second specification. The CLI is normative: `kgl check --json` gives each
rule as a message and a fix; codes are in `diagnostics-short.md` (one line: `grep -n '^KGL201 '`).
When this sheet and the CLI disagree, the CLI wins: run `kgl check`.

## Sentence forms

| Kind | Form | Example |
| --- | --- | --- |
| Header | `Graph Name [using notation (and notation)*].` | `Graph Shop using C4 and UML.` |
| Use | `Use notation (and notation)*.` | `Use ArchiMate.` |
| Fact | `names verb names [then name]* [modifiers].` List on one side only | `Shop contains Web App, Order Service and Order Database.` |
| Chain | fact with `then` (one verb) | `Commit leads to Build then Test then Deploy.` |
| Kind | `names is/are [a/an] [notation] kind [modifiers].` | `Web App and Order Service are containers.` |
| Specialization | `name is a kind of name.` | `Gold Customer is a kind of Customer.` |
| Fields | `name has fields f1, f2 as type and f3.` | `Order has fields id, total as money and status.` |
| Instance (UML object) | `name is an instance of name.` (one name each side; write `name is an object.` too) | `order1 is an instance of Order.` |
| Slots of an instance | `name has values f1 is v1, f2 is v2 and f3 is v3.` (a value is one word or a quoted string) | `order1 has values id is 1001 and status is open.` |
| Operations | `name can op and op.` | `Order can ship and cancel.` |
| Kind with members | kind sentence + `with` members or `that can` ops | `Order is a class with id as int and total as float.` |
| View | `Show view [of name] [as notation] [laid out direction].` | `Show containers of Shop.` |
| Direction | `Draw left to right.` (also `top to bottom`, ...) | `Draw left to right.` |
| Colour of a model | `Draw names/every kind/every "verb" with text/line/fill colour [and role colour].` A verb takes no `fill`; a colour is a name or `"#rrggbb"`; a name wins over `every kind`  | `Draw Payment Service and Ledger with fill Yellow and line Orange.` / `Draw every "calls" with line Blue.` |
| Placement | `Place names above/below/beside/left of/right of name.` | `Place Cache below Api.` |
| Start / end (UML) | `Start at name.` / `End at names.` | `Start at Open.` |
| Import | `Use "path.kgl".` (section Imports) | `Use "areas/checkout.kgl".` |
| Detail link | `names is/are detailed in "path.kgl"[, view "v"].` Not an import  | `Stock Service is detailed in "warehouse.kgl".` |
| Interaction | `name goes as follows.` steps `End name.`  | `Checkout goes as follows.`... `End Checkout.` |
| Shape | `Show... drawn as a tree.` (`layers`, `a tree`, `a circle`) | `Show everything drawn as a tree.` |

Modifiers , each once per sentence, text runs to the next modifier, `then`,
a symbol, or the end: `for` purpose (edge label), `when` condition (guard), `using`
technology, `described as` description, `called` display label and alias,
`also called "Order DB"` a second name that leaves the label as it is (quotes required; a list is allowed),
`stated in "src/checkout.ts:30"` where the thing or fact was read (quotes required; a list is allowed). Each text must look like a file or an address: `http(s)://`, a `/`, a file ending or a leading dot (for a file without one, give its folder, `"build/Makefile"`, or write `./` before a name in the root folder); other text stays part of the sentence.

Name things short (1 to 5 words) and write no text of more than 5 words twice: `R1 is a thing called "The long sentence" stated in "src/bank.ts:30" that uses X.`, then `R1` everywhere (`thing` when no kind fits; `rule` is not one). A name people use stays. `stated in` before `that` belongs to the thing, after the clause to its facts; one `that` clause; quote the text.

Names and aliases : case, spaces, `-`, `_`, `.` are ignored for identity (`web app`
= `WebApp`); the node id is the PascalCase join of the words (`Web App` is `WebApp`). Quote a
name that contains a reserved word : `"Order Uses Service"`. A name used once and
close to another gets the warning KGL103. `called` sets the label and adds an alias:
`Oms is a container called Order Management Service.` makes the node `Oms` (its id), and
both names reach it. A clashing alias is KGL102. Renaming through `called` changes the node
id: see `compact.md`. Comments start with `//`. Verbs are third person only (`uses`, not
`use`).

## Symbols

All subject first. No reverse arrows. A symbol stands where the verb stands, with the
same lists, chains and modifiers. `A -.-> B` and `A uses B` are one fact.

| Symbol | Word | Meaning |
| --- | --- | --- |
| `->` | leads to | directed |
| `-.->` | uses | dependency |
| `==>` | sends to | flow |
| `--` | has | association |
| `*->` | contains | composition |
| `-\|>` | is a kind of | specialization |
| `..\|>` | implements | realization |
| `+>` | is assigned to | assignment |
| `~>` | influences | influence |

No symbol: `calls`, `writes to`, `reads from`, `has one`, `has many`, and notation
verbs (`serves`, `realizes`, `accesses`, `triggers`). Write the word. Typographic
arrows are accepted with warning KGL003; `kgl fmt` writes ASCII.

## Kinds (the profile data that the CLI loads is normative)

| Generic | C4 | UML | ArchiMate (examples) |
| --- | --- | --- | --- |
| `thing` (default) | | partition, package | grouping, location |
| `person` | person | actor | business actor, business role |
| `system` | software system | subsystem | |
| `part` | container, component | component, node, device, execution environment | application component, node, device, system software |
| `service` | | interface, usecase | application service, business service, interfaces |
| `store` | no C4 kind: a core `store` draws as a database container | artifact | artifact |
| `data` | | class, enumeration, object node | data object, business object |
| `step` | | activity, decision node, merge node, fork node, join node, state, initial state, final state | business process, business function |
| `event` | | signal | business event |

Field types (`as type`): a primitive of the loaded notations or a `data` node of the
graph. Core: `string`, `int`, `float`, `bool`, `date`, `datetime` (also `integer`, `boolean`, `double`);
UML adds `unlimited natural`, `money` and `real`. Case and spaces do not matter. A name that is neither
is the warning KGL801 (a hint offers the near match; `money` in a file that says `Use C4.` offers `Use UML.`);
a node that is not a `data` node (a person, a service) is KGL802. A field with no `as` is fine.

Plurals after `are`: `classes`, `containers`, `people`. `X is a K` needs `K` to be a kind;
a node name there is KGL301.

## Verbs

Generic: `uses`, `calls`, `has`, `has one`, `has many`, `contains`, `is a kind of`,
`implements`, `is assigned to`, `leads to`, `sends to`, `writes to`, `reads from`,
`influences` (`has one` and `has many` are UML's, accepted in a generic file too). Interaction
steps: `calls`, `sends to`, `replies to`, `creates`, `destroys`. Notation verbs (for example ArchiMate `serves`, `realizes`, `accesses`; UML
`depends on`, `imports`, `merges`, `includes`, `extends`, `participates in`)
refine the generic fact on the same pair instead of adding a second one.

## Views

`Show context of X.`, `Show containers of X.`, `Show components of X.`, `Show classes.`,
`Show states.`, `Show components.` (UML: no `of`), `Show usecases.`, `Show activities.`,
`Show packages.`, `Show deployments.` (a deployment is `Shop Jar is assigned to Tomcat.`; with UML and ArchiMate both loaded write `a UML node`),
`Show sequence of X.` (also `communication of X`), `Show overviews.`,
`Show X as ArchiMate.`, ArchiMate viewpoints (`Show Layered.`, `Show Strategy.`,
`Show Capability map.`, `Show Motivation.`, `Show Business process cooperation.`,
`Show Application cooperation.`, `Show Application usage.`, `Show Technology usage.`,
`Show Implementation and migration.`), `Show everything.` Add `laid out top to bottom` to
override direction. Which view answers which question: `design.md`. `kgl export --view` takes the slug the exporter derives (for example `containers-of-shop`); a wrong slug prints the available ones. Every relation of a model, with the end a change
touches: `kgl relations <file> [--json]`.

## EventStorming

`Use EventStorming.` loads a workshop notation. Its nine kinds refine core kinds, its six verbs refine core
verbs, and its five views are left to right. The timeline is `leads to` between events and a border is `contains`.

| Part | Names |
| --- | --- |
| Kinds | `domain event` (`event`), `command` and `policy` (`step`), `user` (`person`), `aggregate` (`part`), `read model` (`data`), `external system` and `bounded context` (`system`), `hot spot` (`thing`) |
| Verbs | `issues` (`calls`), `handles` (`sends to`), `raises` and `reacts to` (`leads to`), `updates` (`influences`), `questions` (`uses`) |
| Views | `Show big picture.`, `Show process.`, `Show design of X.` (one aggregate or context), `Show contexts.`, `Show hot spots.` |

`handles` and `reacts to` are drawn from the object: the command goes to the aggregate, the event to the policy. `user` is not `actor` (UML's word, KGL305). Example: `examples.md`.

## Notation file

A file whose first sentence is `Notation <Name>.` defines a notation. Its kinds refine core kinds, a verb is a
quoted phrase that refines a core verb, a value is `has values`, and a fact between two kinds is a rule.

```kgl
Notation Storymap described as "A story map.".
Draw left to right.
Activity is a kind of step described as "One user activity.".
Story is a kind of thing.
"ships in" is a kind of "is assigned to".
Activity has values shape is box and fill is "#ffe0b2".
Story has values shape is rounded and fill is "#c8e6c9".
Story ships in Activity.
Map is a view.
Map shows Activity and Story.
Map has values direction is "top to bottom".
```

Values: a kind takes `shape`, `symbol`, `text`, `line`, `fill`, `plural`, `default`, `members`; a verb `ir type`, `reversed`, `arrow`,
`cardinality`, `line style`, `text`, `line`; a view `selector`, `depth`, `scoped`, `neighbours`, `strict`, `invocation`, `direction`. Core holds the
palette of colours (Ink, Paper, Grey, Orange, Blue, ...), so name one with no `Use`; a colour of your own is `X is a colour.` and
`Story has values description is required.` asks each such thing of an importing model for one (KGL287; `X has values description is optional.` excuses one). `X has values hex is "#rrggbb".`, and a kind's `fill` (or `text`, `line`) is a colour name or a literal `"#rrggbb"` (reference section 9.1). `kgl notation <file>` prints the profile the file
compiles to.

## Imports

`Use "path".` imports one `.kgl` file, or a glob of files from one folder. The path is
relative to the folder of the importing file, with `/` as the only separator; `.` and
`..` are allowed. No URL, no absolute path, no `:`, no backslash, no empty segment.
The last segment ends in `.kgl`; a quoted notation (`Use "UML".`) is KGL602, with a fix
to `Use UML.`. Folders are imported by a glob of their files, for example
`Use "application/*.kgl".`

Glob: `*` (any run of characters, not `/`) and `?` (one character) are allowed in the
last segment only; no `**`, `[...]` or `{...}`. Matches are regular files, sorted by
name in UTF-8 byte order, and a glob never matches its own file.

Import root: the folder the host passes (`--root <dir>` on `check`, `fmt`, `say`, `export`,
`diff`, `refine` and `graph`; the editor's workspace folder), else the folder of the
root file. Every imported file must stay inside it.

One graph, merged by name: imports are transitive and each file is loaded once, by
canonical path. The same name in any file is the same node; facts, kinds, fields and
views of all files are added to the one graph. Merge order is depth first: a file's own
sentences, then its imports in the order of its `Use` sentences. Only the root file's
`Graph <Name>.` and `Draw` count.

| Code | Severity | Meaning |
| --- | --- | --- |
| KGL601 | error | Import "{path}" is not allowed: {reason} (URL, absolute, `:`, backslash, empty segment, glob in a folder segment, `**`/`[...]`/`{...}`, or a `Use` sentence that names notations and a path) |
| KGL602 | error | Import "{path}" is not a KGL file (last segment does not end in `.kgl`, or the file is not readable text) |
| KGL603 | error | Import "{path}" was not found (no file at the path; a glob never gives this) |
| KGL604 | error | Import "{path}" is outside the workspace (after `.`, `..` and symlinks are resolved) |
| KGL605 | warning | Import "{path}" matches no file (a glob with no match; the folder may not exist yet) |
| KGL606 | error | "{name}" conflicts with its declaration in {file}: {what} (two files give one name conflicting kinds or verbs) |
| KGL607 | warning | "{name}" and "{other}" in {file} get the same id (two different names in different files build one id; the later gets `_2`) |
| KGL608 | info | Import cycle: {chain} (files import each other; harmless, the result is the same wherever the cycle is cut) |
| KGL609 | error | Import "{path}" is not followed: this file was read on its own (an entry point that reads one text: `kgl check --from-speech`, the VS Code diagram preview) |
| KGL610, KGL611 | error | Import "{path}" is not read: more than 64 imports from the root file, or past the size of a model (20,000 files, 64 MiB, 16 MiB a file) |

## Spec in short
Write a scenario or a requirement in the short form first. The long form is also valid, but it repeats the ID in a requirement's `called` text, which KGL268 reports as information.

| Form | Short (write this) | Also valid (long) |
| --- | --- | --- |
| Scenario | `CHECKOUT-001 is a scenario called "Pay by card" that covers AC-CHECKOUT-001 goes as follows.`... `End CHECKOUT-001.` | `CHECKOUT-001 is a scenario called Pay by card.` `CHECKOUT-001 covers AC-CHECKOUT-001.` `CHECKOUT-001 goes as follows.`... `End CHECKOUT-001.` |
| Scenario, bare | `CHECKOUT-002 is a scenario goes as follows.`... `End CHECKOUT-002.` (the name and the criterion come in separate sentences) | the same with `called` and `covers` as separate sentences |
| Requirement | `REQ-CHECKOUT-001 is a requirement called "Pay for a Cart".` | `REQ-CHECKOUT-001 is a requirement called REQ-CHECKOUT-001 Pay for a Cart.` |

The label rule: in a spec the label is the ID followed by the called text, so write the ID once and put only the name in `called`. `called CHECKOUT-001 Pay by card` repeats the ID; `kgl check` reports it as KGL268 (information) and offers a fix that drops the repeat.
Quote the `called` text when `that` follows it.
