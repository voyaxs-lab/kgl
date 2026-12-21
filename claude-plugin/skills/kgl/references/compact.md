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

Trade-off, state it before you use it:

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

## 5. Order of work

1. Keep a before (`workflows.md`, workflow 7). 2. Compact one form at a time, longest runs first.
3. `kgl check`, then `kgl diff before after` must exit `0`. 4. Count lines: if the file is not
shorter, undo it. Facts with different modifiers do not merge; leave them apart.
