# Writing a notation file: a guide

A notation file is a KGL graph one level up. It defines the kinds, verbs, colours and views
that a model uses as if they were built in. This guide walks through the pattern step by step.
The CLI checks the rules (`kgl check` on the notation file); the codes are in `diagnostics-short.md`
(KGL253 to KGL263).

## When to write one

Write a notation file when:
- The same kinds appear in many models (a team's domain vocabulary).
- You want to enforce a specific structure (pair rules between kinds).
- You want consistent colours and shapes across diagrams, or an existing visual language
  (like a colour-coded architecture diagram) in KGL.

For a one-off model, core kinds are enough. Start generic, add a notation later.

## The file structure

A notation file has six parts, in this order. The shapes below are templates (`<...>` is for
you to fill in); a complete file that passes `kgl check` is at the end.

### 1. The header

```text
Notation <Name> described as "<what this notation is for>".
```

The name becomes the notation's id in lower case. It must not clash with a built-in
notation (C4, UML, ArchiMate, EventStorming, Spec, Core, Notation): KGL261.

### 2. The direction (optional)

```text
Draw left to right.
```

Sets the default direction for every view. Any other value: `right to left`,
`top to bottom`, `bottom to top`.

### 3. The kinds

Each kind refines a core kind. The core kinds are: `thing`, `person`, `something`, `system`,
`part`, `service`, `store`, `data`, `step`, `event`.

```text
<Name> is a kind of <core kind> described as "<what it represents>".
```

A kind is given values in a `has values` sentence:
- `shape`: one of `box`, `rounded`, `ellipse`, `cylinder`, `hexagon`, `double`,
  `diamond`, `bullet`, `bullseye`, `person`, `folder`, `note`, `stick`, `bar`, `cube`,
  `square`, `circle`, `triangle`, `parallelogram`, `double box`, `dashed box`.
  A kind must say its shape (KGL272); it may repeat the shape of the kind it refines.
- `fill`, `text`, `line`: the colour inside the shape, of the name, of the outline. A colour is
  a literal `"#rrggbb"` or a colour name (see Colours). The old word `color` is KGL256.
- `plural`: the plural word, for exceptions only (e.g. `data` has no plural).
- `default`: `true` or `false`. `members`: `fields`, `operations` or `both`.
- `description`: `required` only, also on a core kind (`Service...`) or a built-in word with its notation (`UML class has values description is required.`): a model that imports the file gets warning KGL287 for such a thing with no description, an error in a strict view. Excuse one with `Ledger has values description is optional.`

Several values go in one sentence, joined with `and`:

```text
<Name> has values shape is box and fill is "#fed7aa".
```

### 4. The verbs (optional)

A verb is a quoted phrase that refines a core verb. The quotes keep the phrase a name.

```text
"<phrase>" is a kind of "<core verb>".
```

Core verbs: `uses`, `calls`, `has`, `has one`, `has many`, `contains`, `reads from`,
`writes to`, `sends to`, `leads to`, `implements`, `is assigned to`, `influences`.

A verb can take: `ir type`, `reversed`, `arrow`, `cardinality`, `text`, `line`. For example
`"ships in" has values ir type is assignment.`

### 5. The pair rules (optional)

A fact between two kinds of the notation is a rule: the subject kind may be joined to the
object kind by that verb. `Activity breaks down into Story.` is one rule. A list gives one
rule per item: `Hot Spot questions User, Command and Policy.` is three.

### 6. The views (optional)

```text
<Map> is a view described as "<what it shows>".
<Map> shows <Kind1>, <Kind2> and <Kind3>.
```

A view can take: `selector`, `depth`, `scoped`, `neighbours`, `strict`, `invocation`,
`direction`.

## Colours

Core holds the colours `Ink`, `Paper`, `Grey` and the eight sticky-note colours `Orange`,
`Blue`, `Cream`, `Yellow`, `Lilac`, `Green`, `Pink` and `Red`. Name one on a kind with no `Use`
and no declaration:

```kgl
Notation Palette described as "Kinds coloured by name and by hex.".
Regulator is a kind of person described as "A body that sets the rules.".
Regulator has values shape is person and fill is Orange.
Bank is a kind of system described as "A licensed bank.".
Bank has values shape is box and fill is "#bae6fd".
```

A colour of your own is a node of the kind `colour` with a `hex` value:

```kgl
Notation Brand described as "A notation with its own colour.".
Teal is a colour described as "The brand colour.".
Teal has values hex is "#99f6e4".
Product is a kind of thing described as "What the team sells.".
Product has values shape is rounded and fill is Teal.
```

Name colours that several kinds share; use a literal when a kind has its own. A colour whose
contrast to the text colour is too low is warning KGL260: choose a lighter tint for a `fill`
(dark text is `#1a1a1a`). To share colours between notation files, put them in one notation
file and import it from the others: `Use "palette.kgl".` (a path relative to the importing file).

## Using the notation from a model

The model loads the notation with `Use "path/to/notation.kgl".`. The kind names are lower
case in the model: `CustomerLayer` is written `customerlayer`.

```kgl file fintech.kgl
Graph Vietnam Fintech Ecosystem.
Use "fintech-notation.kgl".

Customers is a customerlayer.
SBV is a regulator.
SBV uses Customers.
```

```kgl file fintech-notation.kgl
Notation Fintech described as "Layers of the Vietnamese fintech ecosystem.".
CustomerLayer is a kind of person described as "End users and businesses.".
CustomerLayer has values shape is person and fill is "#bae6fd".
Regulator is a kind of system described as "A body that sets the rules.".
Regulator has values shape is box and fill is "#fed7aa".
```

## The loop: write, check, read back

1. **Write** the notation file.
2. **Check:** `kgl check --json <file>`. Exit 0 is clean.
3. **Inspect the profile:** `kgl notation <file>` prints the JSON profile. Verify the
   kinds, colours and shapes are what you intended.
4. **Write the model** that imports it.
5. **Check the model:** `kgl check --json <model>`.
6. **Read back:** `kgl say <model>` prints what was understood. Compare with intent.
7. **Format:** `kgl fmt --write <file>`.
8. **Export:** `kgl export <model> --format mermaid` (`--format svg` also needs Node.js).

## Common mistakes

| Mistake | Wrong | Right |
| --- | --- | --- |
| Kind name in model is capitalized (style only: it reads the same) | `Customers is a CustomerLayer.` | `Customers is a customerlayer.` |
| Verb not quoted in notation | `ships in is a kind of "is assigned to".` | `"ships in" is a kind of "is assigned to".` |
| Old colour word | `Story has values color is "#c8e6c9".` | `Story has values fill is "#c8e6c9".` |
| Colour with no hex | `Teal is a colour.` | `Teal has values hex is "#99f6e4".` |
| Kind refines nothing | `Customer is a kind of Customer.` | `Customer is a kind of person.` |
| Notation name clashes with built-in | `Notation C4.` | `Notation MyC4.` |

## A complete example

```kgl
Notation Storymap described as "A story map: activities, their stories and the releases they ship in.".
Draw left to right.

Activity is a kind of step described as "One user activity: a step of the backbone of the map.".
Story is a kind of thing described as "A user story that an activity needs.".
Release is a kind of thing described as "A slice of stories that ships together.".

Activity has values shape is box and fill is "#ffe0b2".
Story has values shape is rounded and fill is "#c8e6c9".
Release has values shape is folder and fill is "#bbdefb".

"breaks down into" is a kind of "contains".
"ships in" is a kind of "is assigned to".

Activity breaks down into Story.
Story ships in Release.

Map is a view described as "The story map: the activities, their stories and the releases.".
Map shows Activity, Story and Release.
```

## Reference

- `cheatsheet.md` section "Notation file"; KGL253 to KGL263 in `diagnostics-short.md`.
- The built-in notations (C4, UML, ArchiMate, EventStorming, spec) are written the same way, but
  their sources are not part of this plugin: use `references/cheatsheet.md` for their kinds and verbs.
