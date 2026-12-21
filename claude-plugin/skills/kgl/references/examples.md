# Examples

The table lists the diagrams KGL draws and the sentences each one uses. A sample of an EventStorming
board and of a notation file follow it. Every sample passes `kgl check`.

| Notation | Shows |
| --- | --- |
| `generic` | a generic layered graph |
| `generic` | chains, `when`, `then` / `->` |
| `c4` | generic sketch, then C4 kinds, containers, classes, three views |
| `uml` | classes with members, `has one`, `implements` |
| `uml` | states, `Start at`, `End at` |
| `uml` | UML component diagram: `implements` provides, `depends on` requires, subsystems |
| `uml` | UML use case diagram: `usecase`, `participates in`, `includes`, `extends`, a system boundary |
| `uml` | UML activity diagram: decision, merge, fork and join nodes, `when` guards, `Start at`, `End at` |
| `uml` | UML sequence diagram: `X goes as follows.`... `End X.`, `calls`, `replies to`, `sends to`, `creates`, `destroys`, `Loop`, `If` and `Otherwise`, `Participants are` |
| `uml` | UML communication diagram: the sequence block of `Checkout` drawn as a graph, `Show communication of X.`, one numbered edge per message |
| `uml` | UML interaction overview: interactions as `ref` frames joined by `leads to` with a decision, `Start at` and `End at`, `Show overviews.` (the sequence of each interaction is its `sequence of X` view) |
| `uml` | UML object diagram: `is an object`, `is an instance of`, `has values`, links with `has one` / `has many`, `Show objects.` (each object is a box `order1 : Order` with its slots `name : type = value`) |
| `uml` | UML composite structure diagram: components with parts and `port`s, `Cart Port implements Cart API.` (a lollipop) and `Catalog Port depends on Payment API.` (a socket), `Cart Port sends to Basket.` (a delegation), `Basket is an instance of Cart.` (the part header `Basket : Cart`), `Show structure of Web Shop.` |
| `uml` | UML package diagram: nested packages, `depends on`, `imports`, `merges` |
| `uml` | UML deployment diagram: devices, execution environments, artifacts, `is assigned to` |
| `spec` | a spec in three files, one per owner, each importing the one before it: terms, a feature with a background, scenarios with `Given`, `When` and `Then` steps (`X goes as follows.`), requirements and acceptance criteria; then building blocks, decisions, tasks and `is assigned to`; then verifications, evidence and `proves`. Views `scenarios`, `glossary`, `traceability` and `coverage`. Check the last file with `kgl check` |
| `archimate` | `Use ArchiMate`, notation verbs, strict view |
| `eventstorming` | an EventStorming board of a checkout: the nine kinds, `issues`, `handles`, `raises`, `reacts to`, `updates`, `questions`, `leads to` on the timeline, `Sales` and `Billing` as bounded contexts, and the five views |

## EventStorming

A small board: a user issues a command, an aggregate handles it and raises an event, a policy reacts to
the event and issues the next command, and a read model is updated. `kgl check` reports nothing for it.

```kgl
Graph Order Board.
Use EventStorming.
Draw left to right.

Customer is a user.
Place Order and Charge Card are commands.
Order and Payment are aggregates.
Order Placed is a domain event.
Charge On Order is a policy.
Order Summary is a read model.
Stock Unclear is a hot spot.

Customer issues Place Order.
Order handles Place Order.
Order raises Order Placed.
Order Placed updates Order Summary.
Charge On Order reacts to Order Placed.
Charge On Order issues Charge Card.
Payment handles Charge Card.
Stock Unclear questions Order.

Show big picture.
```

## Notation file

A team's notation (reference section 9.1): a file that starts with `Notation <Name>.`, its kinds, quoted
verbs, literal colours and one view. `kgl check` on it is silent, and `kgl notation` prints its profile. A model loads
it with `Use "storymap.kgl".`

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

## Shapes, symbols and colour

A notation that composes its own shape and line style, with the colours of a kind and a verb, and a model that
colours a node and a verb with `Draw... with`. Both are one file each and check clean. A notation may also name an
icon of its own (`Gate Icon is an icon.`, `file is "icons/gate.svg"`, an SVG file next to the notation).

```kgl
Notation Team described as "A release train: teams and the handovers between them.".
Draw left to right.

Mint is a colour described as "A pale green fill for teams.".
Mint has values hex is "#c8e6c9".

Gate is a shape described as "A hexagon with a dashed border.".
Gate has values outline is hexagon and border is dashed.

Handover Flow is a line style described as "A dashed line with a filled end.".
Handover Flow has values pattern is dashed, head is "filled triangle" and width is thick.

Team is a kind of thing described as "A delivery team.".
Team has values shape is "dashed box" and fill is Mint.

Checkpoint is a kind of thing described as "A gate a handover crosses.".
Checkpoint has values shape is Gate.

"hands over to" is a kind of "sends to" described as "A team hands its work to another.".
"hands over to" has values line style is "Handover Flow" and line is Grey.
```

```kgl
Graph Release train using EventStorming.
Draw left to right.
Payment Service is a part.
Ledger is a store.
Payment Service uses Ledger.
Draw Payment Service with fill Red.
Draw every store with fill Green.
Draw every "uses" with line "#2e86de".
```

## Read-back

`kgl say shop.kgl` (the C4 sample) prints the word form of the graph, one sentence per line, in
the same order for a file and its symbols twin. Use it to confirm what was understood.
