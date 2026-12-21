# Design guide: a system model for a software architect

Use this when the user wants a system design, an architecture, a model from a brief, or diagrams
to review. KGL draws only what section 1 lists. Outside it, say "KGL does not draw that" and offer
the nearest view; never promise a diagram the language cannot produce. The CLI wins over this
page: `kgl check` is the judge.

## 1. Which notation for which question

| The question is about | Use | Views |
| --- | --- | --- |
| The structure of a system: who is around it, its containers, their components | C4 | `context`, `containers`, `components` (each `of` a node) |
| Behaviour and detail: classes, states, use cases, activities, sequences, packages, deployments | UML | section 2 |
| Layered enterprise architecture: business, application, technology, strategy | ArchiMate | `Show Layered.`, eight more viewpoints, `Show X as ArchiMate.` |
| A business workshop on a process: events, commands, who issues them, policies, read models, open questions, contexts (choose it over C4 or UML for a domain discovery) | EventStorming (`Use EventStorming.`) | `Show big picture.`, `Show process.`, `Show design of X.`, `Show contexts.`, `Show hot spots.` |
| The notation is not chosen yet | the generic graph | `Show everything.`; it is valid already, add kinds later |

Each kind has a shape and a symbol (cheatsheet, "Units"), so a reader can tell a system from a store without colour. Colour is optional; a model may colour a node or a verb with `Draw... with`, never as the only mark of a meaning.

A team that uses the same kinds across many models can write its own notation instead of core kinds: a notation
file (`Notation <Name>.`, reference section 9.1) that the model loads with `Use "team.kgl".`. For a one-off model,
core kinds are enough.

Mix freely: `Graph Shop using C4 and UML.` One graph, several views. With both loaded a shared
word needs its notation: `a UML component` or `a C4 component` (KGL305).

KGL does **not** draw: a UML timing diagram, a C4 dynamic diagram, a C4 deployment diagram (UML
`Show deployments.` answers "where it runs"). Anything else not listed in section 2: not drawn.

## 2. Which view answers which question

| The architect asks | Notation | Sentence |
| --- | --- | --- |
| Who uses it, what is around it? | C4 | `Show context of Shop.` |
| What is it made of? | C4 | `Show containers of Shop.` |
| What is inside one container? | C4 | `Show components of Order Service.` |
| How does one request flow, in time order? | UML | `Show sequence of Checkout.` |
| Who talks to whom in that flow? | UML | `Show communication of Checkout.` |
| How do several flows join up? | UML | `Show overviews.` |
| What is inside one component: its parts, ports and interfaces? | UML | `Show structure of Web Shop.` |
| What state is something in? | UML | `Show states.` |
| Where does it run? | UML | `Show deployments.` |
| How is the data shaped? | UML | `Show classes.` |
| What does the data look like at one moment (instances, slot values)? | UML | `Show objects.` |
| What depends on what (modules)? | UML | `Show packages.` |
| What depends on what (components, interfaces)? | UML | `Show components.` (no `of`) |
| What do the actors do? | UML | `Show usecases.` |
| What are the steps of a process? | UML | `Show activities.` |
| How do the layers of the enterprise fit? | ArchiMate | `Show Layered.` |

An object is a snapshot of the data and a structure is the inside of one component:

```kgl
Graph Snapshot and Structure.
Use UML.

Order is a class with id as int and status as string.
order1 is an object.
order1 is an instance of Order.
order1 has values id is 1001 and status is open.

Web Shop and Basket are components.
Cart API is an interface.
Cart Port is a port.
Web Shop contains Basket.
Basket contains Cart Port.
Cart Port implements Cart API.

Show objects.
Show structure of Web Shop.
```

Larger examples: `objects.kgl` and `structure-shop.kgl` (`examples.md` says where they are).

A scoped view needs its `of` node to exist (KGL403). A flow is written as a block, not as facts:
`Checkout goes as follows.`... `End Checkout.`; see `sequence-checkout.kgl` (`examples.md`) and
reference section 10.7.

## 3. A model in several files

One root file holds the graph name, the notations, the shared names, the views and the `Use "…".`
lines. One file per area holds that area's facts. A name written in two files is one node. A
drill-down is a detail link, `X is detailed in "file.kgl".`, which is not an import. Every
command (`check`, `say`, `export`, `refine`, `diff`) takes the root and follows the imports.

```kgl file shop.kgl
Graph Shop.
Use C4.
Use UML.
Use "areas/checkout.kgl".
Use "areas/warehouse.kgl".

Customer is a C4 person.
Shop is a C4 software system.
Customer uses Shop for ordering.
Shop contains Web App, Order Service, Order Database and Stock Service.

Show context of Shop.
Show containers of Shop.
Show sequence of Order Service.
```

```kgl file areas/checkout.kgl
Use C4.
Use UML.

Web App and Order Service are C4 containers.
Order Database is a C4 container using PostgreSQL.
Customer uses Web App for browsing.
Web App calls Order Service using HTTPS.
Order Service writes to Order Database.
Order Service calls Stock Service for reservation.
Stock Service is detailed in "warehouse.kgl".

Order Service goes as follows.
  Participants are Customer, Web App, Order Service and Stock Service.
  Customer calls Web App for place order.
  Web App calls Order Service for create order.
  Order Service calls Stock Service for reserve items.
  Stock Service replies to Order Service for reserved.
  Order Service replies to Web App for order created.
End Order Service.
```

```kgl file areas/warehouse.kgl
Use C4.

Stock Service is a C4 container.
Stock Service writes to Stock Database.
Stock Database is a C4 container using PostgreSQL.
```

- Each area file starts with its own `Use` lines, so it also checks alone as a drill-down target.
- `Order Service` is named in the root and in `checkout.kgl`: one node. `Stock Service` is named in
  both areas: one node, declared once.
- The detail path is relative to the file that writes it (`warehouse.kgl` beside `checkout.kgl`).
- `kgl check shop.kgl` checks all three files; `kgl graph --files shop.kgl` lists them.

## 4. From a brief to diagrams for review

1. **Brief to a generic graph.** One fact per sentence, generic verbs only, a name for each
   thing the brief names. It is already valid; no notation yet.

```kgl
Graph Bookshop.
Customer uses Storefront for ordering.
Storefront calls Order Service using HTTPS.
Order Service writes to Order Database.
Order Service calls Payment Gateway for card charges.
```

2. **Kinds and views of the chosen notation**, added without rewriting the facts. Write the
   notation in the kind: `a C4 person`, not `a person` (see the gap rule below).

```kgl
Graph Bookshop using C4.
Customer uses Storefront for ordering.
Storefront calls Order Service using HTTPS.
Order Service writes to Order Database.
Order Service calls Payment Gateway for card charges.

Customer is a C4 person.
Bookshop is a C4 software system.
Payment Gateway is a C4 software system described as external card processor.
Storefront, Order Service and Order Database are C4 containers.
Bookshop contains Storefront, Order Service and Order Database.

Show context of Bookshop.
Show containers of Bookshop.
```

3. **Refine until no node lacks a kind.** `kgl refine --report c4 bookshop.kgl` prints two lists.
   "nodes without a kind" must reach `0 of N`: that is the gap list. "facts without a
   refinement" is information, not a gap: every C4 fact, and `contains` and `implements`
   everywhere, stay listed because the notation has no more specific verb for them. In a
   notation with pair rules (`spec`, ArchiMate), a fact the rules allow between the kinds of
   its nodes, with no verb to refine it, is counted on a line `facts carried by core` and not
   listed. Do not rewrite facts to empty it.
4. **Check until clean.** `kgl check --json bookshop.kgl` exit `0`, then `kgl say bookshop.kgl`
   against the brief: every named thing present, every flow stated.
5. **Export every view.** `kgl export bookshop.kgl --format mermaid --all-views --out-dir review`
   writes `review/bookshop.<slug>.mmd`, one per view (the format is required with
   `--all-views`). Give the architect the folder and say which question each file answers.

## 5. Two gaps that look like bugs

- **`Customer is a person.` stays a gap under `Use C4.`** The report says `Customer (person):
  default kind person`, because `person` is also a core kind. Write `Customer is a C4 person.`
  and the node leaves the list. Verified with the CLI on 2026-12-11; re-run the report to
  re-verify. Other C4 kinds (`container`, `software system`) need no prefix.
- **An interaction's own node is listed too.** `Checkout goes as follows.` makes a node
  `Checkout` with no kind, and `--report c4` lists it. Name the element that owns the flow
  instead (`Order Service goes as follows.`, as in section 3), or, for a flow with no owner,
  accept that one line and say so; do not invent a C4 kind for a flow.
