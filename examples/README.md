# KGL examples

Models to open, read and change. Open a folder in VS Code with the KGL extension and use the preview, or check one with `kgl check <file>`.

| Folder | What it shows |
|---|---|
| `c4/` | an online shop in C4 |
| `uml/` | UML: class, object, sequence, communication, activity, state, use case, component, package, deployment, composite structure and interaction overview diagrams |
| `archimate/` | ArchiMate views and viewpoints of a checkout |
| `archimate-insurance/` | a whole insurance company in ArchiMate, split into files; start with `insurance.kgl` |
| `eventstorming/` | an online shop's checkout as an EventStorming board |
| `spec/` | a checkout feature spec: requirements and Given/When/Then scenarios |
| `generic/` | plain graphs: a CI pipeline, web tiers and a nested platform |
| `core/` | boxes and a ledger |
| `math/` | trigonometry identities, in English and in Vietnamese |

These example files are under the MIT No Attribution licence (MIT-0, see [LICENSE](LICENSE)): you may copy, change and use them freely, including at work and in your own models, with no need to credit anyone.

## Gallery

Each picture is drawn from the `.kgl` file named beside it, so you can read the text and see the result without installing anything. Every `.kgl` file in these folders has its `.svg` next to it; a file with more than one view has one extra `.svg` per view, named `<file>.<view>.svg`.

### C4

An online shop: the containers inside the Shop system, then its context.

**C4 shop, containers** ([`c4/shop.kgl`](c4/shop.kgl))

![C4 shop, containers](c4/shop.containers-of-shop.svg)

**C4 shop, context** ([`c4/shop.kgl`](c4/shop.kgl))

![C4 shop, context](c4/shop.svg)

### UML

A few of the UML diagrams; the folder has the rest.

**Class relationships** ([`uml/class-relationships.kgl`](uml/class-relationships.kgl))

![Class relationships](uml/class-relationships.svg)

**Sequence: checkout** ([`uml/sequence-checkout.kgl`](uml/sequence-checkout.kgl))

![Sequence: checkout](uml/sequence-checkout.svg)

**Activity** ([`uml/activity.kgl`](uml/activity.kgl))

![Activity](uml/activity.svg)

**Use cases** ([`uml/use-cases.kgl`](uml/use-cases.kgl))

![Use cases](uml/use-cases.svg)

**Components** ([`uml/components.kgl`](uml/components.kgl))

![Components](uml/components.svg)

**Deployment** ([`uml/deployment.kgl`](uml/deployment.kgl))

![Deployment](uml/deployment.svg)

**States: door** ([`uml/door-states.kgl`](uml/door-states.kgl))

![States: door](uml/door-states.svg)

### ArchiMate

Views of a checkout.

**Checkout** ([`archimate/checkout.kgl`](archimate/checkout.kgl))

![Checkout](archimate/checkout.svg)

### ArchiMate: insurance company

A whole company split across many files. Three views are shown here; the other views are in `archimate-insurance/views/`, each with its own `.svg`.

**Capability map** ([`archimate-insurance/views/capability-map.kgl`](archimate-insurance/views/capability-map.kgl))

![Capability map](archimate-insurance/views/capability-map.svg)

**Claims, end to end** ([`archimate-insurance/views/claims-end-to-end.kgl`](archimate-insurance/views/claims-end-to-end.kgl))

![Claims, end to end](archimate-insurance/views/claims-end-to-end.svg)

**Technology usage** ([`archimate-insurance/views/technology-usage.kgl`](archimate-insurance/views/technology-usage.kgl))

![Technology usage](archimate-insurance/views/technology-usage.svg)

### EventStorming

The checkout of an online shop as a board.

**Checkout board** ([`eventstorming/checkout.kgl`](eventstorming/checkout.kgl))

![Checkout board](eventstorming/checkout.svg)

### Feature spec

Requirements and Given/When/Then scenarios.

**Checkout spec** ([`spec/checkout.spec.kgl`](spec/checkout.spec.kgl))

![Checkout spec](spec/checkout.spec.svg)

### Generic graphs

Plain graphs.

**CI pipeline** ([`generic/ci-pipeline.kgl`](generic/ci-pipeline.kgl))

![CI pipeline](generic/ci-pipeline.svg)

**Web tiers** ([`generic/web-tiers.kgl`](generic/web-tiers.kgl))

![Web tiers](generic/web-tiers.svg)

**Nested platform** ([`generic/nested-platform.kgl`](generic/nested-platform.kgl))

![Nested platform](generic/nested-platform.svg)

### Core and math

Boxes, a ledger and trigonometry identities.

**Boxes** ([`core/boxes.kgl`](core/boxes.kgl))

![Boxes](core/boxes.svg)

**Ledger** ([`core/ledger.kgl`](core/ledger.kgl))

![Ledger](core/ledger.svg)

**Trigonometry** ([`math/trigonometry.kgl`](math/trigonometry.kgl))

![Trigonometry](math/trigonometry.svg)
