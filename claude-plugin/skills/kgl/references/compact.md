# Compact KGL

Use this to shorten a `.kgl` file without changing its graph. Four forms, each shown with its
expanded twin; a pair builds the same graph, and `kgl diff` proves it (`workflows.md`, workflow 7).
Keep the file's own style (words or symbols); `kgl fmt` does not shorten, it keeps what you wrote.

## 1. A kind list

One kind sentence for several nodes (`are` after a list; number agreement is not checked).

```kgl compact
Graph Shop.
Web App, Order Service and Order Database are containers.
```

```kgl expanded
Graph Shop.
Web App is a container.
Order Service is a container.
Order Database is a container.
```

## 2. A list on one side of a fact

A list may stand on the object side or on the subject side, never on both (KGL203). Every item
gets the same verb and the same modifiers. After a subject list the verb stays third person
singular (`Web App and Admin App calls`, not `call`: that is KGL202).

```kgl compact
Graph Shop.
Shop contains Web App, Order Service and Order Database.
Web App and Admin App calls Order Service using HTTPS.
```

```kgl expanded
Graph Shop.
Shop contains Web App.
Shop contains Order Service.
Shop contains Order Database.
Web App calls Order Service using HTTPS.
Admin App calls Order Service using HTTPS.
```

Both sides is an error (the fix splits it into one sentence per subject):

```kgl error KGL203
Alice and Bob uses Cache and Db.
```

The same works for field lists: `Order has fields id, total as money and status.` replaces three
`has fields` sentences.

## 3. A `then` chain

A path of facts with one verb is one sentence. `then` repeats the verb and starts from the last
name. A modifier binds to the hop just before it. A chain has one verb: change the verb, start a
new sentence (KGL205), and put no list next to `then` (KGL206).

```kgl compact
Graph CI.
Commit leads to Build when pushed then Test then Deploy.
```

```kgl expanded
Graph CI.
Commit leads to Build when pushed.
Build leads to Test.
Test leads to Deploy.
```

## 4. `called`: a short name for a long one (changes the graph)

`Oms is a container called Order Management Service.` makes `Oms` the node and keeps the long name
as its label and alias. Then write `Oms` everywhere. This one is **not** an equal pair: the
node id becomes the short name.

```kgl alias
Graph Shop.
Order Management Service is a container.
Web App calls Order Management Service.
```

```kgl alias
Graph Shop.
Oms is a container called Order Management Service.
Web App calls Oms.
```

To give a node a second name **without** changing its id or label, write `also called` before a quoted name:
`Order Management Service is a container also called "Oms".` Both names then reach the node.

To record where a statement was read, end the sentence with `stated in` and a quoted path, path and line, or web
address: `Web App calls Oms stated in "src/checkout.ts:30".` A file with no ending is written with its folder (`"build/Makefile"`), or with `./` before its name in the root folder; other quoted words stay part of the sentence. Add it only for what you did read there.

Trade-off of `called`, state it before you use it:

- The node id changes from `OrderManagementService` to `Oms`. `kgl diff` reports one node removed,
  one node added, and every fact that touched it removed and added. Accept that only when the
  rename is meant.
- A **golden file** (an exported diagram or IR checked in) names the old id and breaks.
- A **detail link** or a `Show... of Order Management Service.` sentence that names the node can
  break, and so can any **other file** that names it by the old id. An importing file that writes the
  long name is fine: the alias of an imported node is a name of that node, whichever file is read
  first (two imported nodes with the same alias are KGL102 at the use).
- The label and the drawn text stay the long name, so diagrams look the same.

When in doubt, do not alias: lists and chains give most of the saving and change nothing.

### A long sentence with connections

A rule, requirement or title used as a name is written again in every fact about it (and fixing a typo breaks the links). Give it a short name once. `stated in` stands before `that`, so it stays the source of the thing, as in the long form.

```kgl alias
Graph Bank.
"There is one connector for each bank" is a part stated in "src/bank.ts:30".
"There is one connector for each bank" uses Connector and Router.
"There is one connector for each bank" influences Onboarding.
Payments contains "There is one connector for each bank".
```

```kgl alias
Graph Bank.
R1 is a part called "There is one connector for each bank" stated in "src/bank.ts:30" that uses Connector and Router.
R1 influences Onboarding.
Payments contains R1.
```

The sentence stands once instead of four times: 275 to 178 characters here, and every further fact saves 36 more. A name used once gains nothing: leave it, as a name people use (`First Notice Of Loss`).

To turn an existing file over: give each long name an ID that is free in the model, declare it with `called` (add a kind if it has none: `is a thing`), and put the ID in every other place. Then `kgl check`, and prove that only the names changed:

1. `kgl diff before after` exits `1`. It must list only the renamed ids (`- node` old, `+ node` new) and their facts, removed and added in equal numbers. A `source:` or `description:` line means a `stated in` or `described as` moved: move it back.
2. `diff <(kgl say before) <(kgl say after)` shows declaration lines only, each with the same text in both. Facts print the label, so they are equal. (A notation that labels a node `<ID> <text>`, as `Use Spec.` does, prints the ID in facts too.)

## 5. Order of work

1. Keep a before (`workflows.md`, workflow 7). 2. Compact one form at a time, longest runs first.
3. `kgl check`, then `kgl diff before after` must exit `0`. 4. Count lines: if the file is not
shorter, undo it. Facts with different modifiers do not merge; leave them apart.
