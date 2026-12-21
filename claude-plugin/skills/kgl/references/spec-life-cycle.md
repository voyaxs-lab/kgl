# The life cycle of a spec: layer order, gates, the requirements view

Read `spec.md` first. This page adds what a BA or owner decides before build and verify start.

## 1. Layer order

Spec first, then build and verify side by side. Each of the two loads the spec file and neither loads the other, so QA checks a verify file with no build file in the folder. The folder's `index.kgl` joins the layers.

```kgl file index.kgl
Use "*.build.kgl".
Use "*.verify.kgl".
```

```kgl file door.verify.kgl
Use "door.spec.kgl".
Graph door verify.
Use Spec.
VER-DOOR-001 is a verification.
VER-DOOR-001 verifies DOOR-001 using api.
```

```kgl file door.build.kgl
Use "door.spec.kgl".
Graph door build.
Use Spec.
DOOR-C01 is a building block called Door service.
DOOR-001 is assigned to DOOR-C01.
```

```kgl file door.spec.kgl
Graph door spec.
Use Spec.
Show requirements of Doors.
Show scenarios of Doors.
Doors is a feature called Open a door.
REQ-DOOR-001 is a requirement called Let a visitor in.
AC-DOOR-001 is an acceptance criterion described as a visitor with a key gets in.
REQ-DOOR-001 contains AC-DOOR-001.
REQ-DOOR-001 has values status is approved.
Doors contains DOOR-001.
DOOR-001 is a scenario called "Open with a key" that covers AC-DOOR-001 goes as follows.
  Given the visitor has a key.
  When the visitor turns the key.
  Then the door opens.
End DOOR-001.
```

Check the verify file alone (QA's start), the spec file alone (yours), or `index.kgl` (all layers, the spec file loaded once). `kgl spec coverage` on a verify file alone says the scenarios are assigned to nothing, which is true of that file; run it on `index.kgl` for the real figures.

## 2. The four gates

You write them, and only you, on a requirement (a scenario may carry its own; with none it takes its requirement's): `REQ-DOOR-001 has values status is approved.`

- `draft`: being written, may change freely.
- `reviewed`: QA and a developer have read it and their questions are answered.
- `approved`: agreed; build and verify may start.
- `deprecated`: kept for history, left out of coverage.

Everything else (`uncovered`, `partial`, `complete`, `implemented`) is **derived** by `kgl spec coverage`: never write it. Write no status and no check speaks, so a spec without gates stays valid.

## 3. The warnings

| Code | It means | You do |
| --- | --- | --- |
| KGL265 | the status is not one of the four words (any field that a kind declares with a list of words reports the same way) | write `draft`, `reviewed`, `approved` or `deprecated` |
| KGL266 | a `draft` or `reviewed` scenario is already assigned to a building block, decision or task, or verified | approve the requirement, or ask the developer and QA to wait |
| KGL267 | a `deprecated` requirement or scenario is still assigned or verified | ask the developer and QA to take it out |

`kgl check` and the language server raise all three (`kgl spec coverage` does not list them). KGL266 and KGL267 read a layer only when it is loaded: the spec file alone gets neither.

```kgl error KGL265
Graph door spec.
Use Spec.
REQ-DOOR-001 is a requirement called Let a visitor in.
REQ-DOOR-001 has values status is maybe.
```

## 4. Coverage and the first view

`kgl spec coverage` adds a gate column (`-` for none) and `gate` in `--json`; a `deprecated` item is listed but left out of the percent; once any item has a status, `--min` counts only the `approved` ones.

Open every spec file with `Show requirements of <feature>.` as its first view and `Show scenarios of <feature>.` after it. The preview opens the first view: the feature, each requirement as a box around the acceptance criteria that its scenarios cover.
