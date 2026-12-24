# Write a spec (for a business analyst or owner)

A spec says what a feature does, in business words, as short sentences that end with a full stop. You do not need to know KGL: copy the shape of the example, run `kgl check`, and fix what it reports. The CLI owns every rule; this guide is the shape and the way to read its answers. Which binary runs: `SKILL.md`.

## 1. One feature, three files

Each file belongs to one owner. **The spec file comes first**; the build and verify files each load the spec file, and neither loads the other, so QA starts from your file without waiting for the developer. An `index.kgl` joins the layers.

| File | Owner | Holds | Starts with |
| --- | --- | --- | --- |
| `<feature>.spec.kgl` | you (BA, owner) | glossary, feature, requirements, criteria, scenarios | `Use Spec.` |
| `<feature>.build.kgl` | developer | building blocks, decisions, tasks, who builds which scenario | `Use "<feature>.spec.kgl".` |
| `<feature>.verify.kgl` | QA | how each scenario is proved, and the evidence | `Use "<feature>.spec.kgl".` |
| `index.kgl` | whoever reads the whole | nothing of its own: it joins the layers | `Use "*.build.kgl".` and `Use "*.verify.kgl".` |

Check the spec file alone to read your work, the verify file for QA's layer, `index.kgl` for the whole picture. The gates a BA writes (`draft` to `approved`), the view `Show requirements of <feature>.` and KGL265 to KGL267: `references/spec-life-cycle.md`.

Business words only in your file: no screens, URLs, selectors, passwords, test names, class names, or phase, ADR and task numbers. **How the parts connect.** Evidence `proves` a verification, which `verifies` a scenario, which `covers` an acceptance criterion that a requirement `contains`; a feature `contains` its scenarios. Every scenario belongs to a feature: `kgl spec coverage` lists a scenario in no feature and a feature with no scenario (SPEC-NOFEATURE, SPEC-EMPTYFEATURE) as warnings that never fail it.

**Many features.** Each feature goes in a folder for its area (`scenarios/shop/checkout.spec.kgl`, with its build and verify files). The folder's `index.kgl` imports its build and verify files (`Use "*.build.kgl".` and `Use "*.verify.kgl".`); the top `index.kgl` imports each folder's index. The prefix names the area and the feature (`SHOP-CHECKOUT-001`), never the language (`KGL` is the `.kgl` extension already). Numbers restart at 001 in each feature. Every ID of the feature has that prefix: requirement `REQ-SHOP-CHECKOUT-001`, criterion `AC-SHOP-CHECKOUT-001`, verification `VER-SHOP-CHECKOUT-001`, building block `SHOP-CHECKOUT-C01`, decision `SHOP-CHECKOUT-D01`.

## 2. The Checkout feature

```kgl file index.kgl
Use "*.build.kgl".
Use "*.verify.kgl".
```

```kgl file checkout.verify.kgl
Use "checkout.spec.kgl".
Graph checkout verify.
Use Spec.
VER-CHECKOUT-001, VER-CHECKOUT-002 and VER-CHECKOUT-003 are verifications.
VER-CHECKOUT-001 verifies CHECKOUT-001 using api.
VER-CHECKOUT-002 verifies CHECKOUT-002 for "then 1" using unit.
VER-CHECKOUT-003 verifies CHECKOUT-003 using api.
"tests/checkout.test.ts#CHECKOUT-001", "tests/checkout.test.ts#CHECKOUT-002" and "tests/checkout.test.ts#CHECKOUT-003" are evidence.
"tests/checkout.test.ts#CHECKOUT-001" proves VER-CHECKOUT-001.
"tests/checkout.test.ts#CHECKOUT-002" proves VER-CHECKOUT-002.
"tests/checkout.test.ts#CHECKOUT-003" proves VER-CHECKOUT-003.
```

```kgl file checkout.build.kgl
Use "checkout.spec.kgl".
Graph checkout build.
Use Spec.
CHECKOUT-C01 is a building block called Checkout service.
CHECKOUT-C02 is a building block called Payment gateway adapter.
CHECKOUT-T01 is a task called Build the checkout.
CHECKOUT-001 is assigned to CHECKOUT-C01, CHECKOUT-C02 and CHECKOUT-T01.
CHECKOUT-002 is assigned to CHECKOUT-C02.
CHECKOUT-003 is assigned to CHECKOUT-C01.
```

```kgl file checkout.spec.kgl
Graph checkout spec.
Use Spec.
// 1. The glossary: the capitalized words a step may use
Customer, Cart, Order, Receipt and Refund are terms.
Cart is a term described as the items a Customer means to buy.
// 2. The feature, its requirements and acceptance criteria
Checkout is a feature called Checkout and pay.
REQ-CHECKOUT-001 is a requirement called "Pay for a Cart".
REQ-CHECKOUT-002 is a requirement called Refund an Order.
AC-CHECKOUT-001 is an acceptance criterion described as a Customer pays by card and gets a Receipt.
AC-CHECKOUT-002 is an acceptance criterion described as a declined card places no Order.
AC-CHECKOUT-003 is an acceptance criterion described as a Refund is accepted within 30 days.
REQ-CHECKOUT-001 contains AC-CHECKOUT-001 and AC-CHECKOUT-002.
REQ-CHECKOUT-002 contains AC-CHECKOUT-003.
// 3. The background: Given steps that start every scenario of the feature
Checkout goes as follows.
  Given the Customer is signed in.
  And the Cart has 2 items.
End Checkout.
// 4. The scenarios: one behaviour, one criterion, one When
Checkout contains CHECKOUT-001, CHECKOUT-002 and CHECKOUT-003.
CHECKOUT-001 is a scenario called "Pay by card" that covers AC-CHECKOUT-001 goes as follows.
  When the Customer pays by card.
  Then an Order is placed.
  And the Customer gets a Receipt.
End CHECKOUT-001.

CHECKOUT-002 is a scenario called "Card is declined" that covers AC-CHECKOUT-002 goes as follows.
  Given the card is declined by the bank.
  When the Customer pays by card.
  Then no Order is placed.
  And the Cart is kept.
End CHECKOUT-002.

CHECKOUT-003 is a scenario called "Refund within 30 days" that covers AC-CHECKOUT-003 goes as follows.
  Given an Order was placed 10 days ago.
  When the Customer asks for a Refund.
  Then the Refund is accepted.
  But the Receipt stays readable.
End CHECKOUT-003.
```

## 3. Write a scenario

1. Write the scenario in one sentence that gives its ID, its name and the one criterion it proves, and opens its steps: `CHECKOUT-004 is a scenario called "Pay with a voucher" that covers AC-CHECKOUT-004 goes as follows.`
   Also valid: the bare `CHECKOUT-004 is a scenario goes as follows.`, and the long form, one sentence each: `CHECKOUT-004 is a scenario called Pay with a voucher.` then `CHECKOUT-004 covers AC-CHECKOUT-004.` then `CHECKOUT-004 goes as follows.` The `and` before `goes as follows` is optional; `kgl fmt` drops it. Quote the `called` text when `that` follows. In a spec the label is the ID followed by the called text, so write the ID once: `called "Pay with a voucher"`, not `called CHECKOUT-004 Pay with a voucher` (KGL268, information, offers the fix).
2. Add it to its feature: `Checkout contains CHECKOUT-004.`
3. Write the steps before `End CHECKOUT-004.`, one fact per step:
   - `Given` is the starting state, `When` the one action, `Then` what you can observe.
   - The order is Given, When, Then. `And` and `But` carry on the word before them.
   - A step is free text: it need not read like a KGL sentence.
4. One behaviour per scenario, so one `When`. Two actions are two scenarios.
5. The feature's own block is its **background**: only `Given` steps, shared by all its scenarios.

## 4. The glossary

A **term** is a business word, declared once: `Order is a term.` Add a meaning with `described as` and a second name with `called` (`Order is a term called Orders.`). In a step, a capitalized term is linked (`Then an Order is placed.`); a capitalized word that is not a term is KGL238: declare it, or write it in lower case. The first word of a step is never checked. A requirement `contains` its criteria (`REQ-CHECKOUT-001 contains AC-CHECKOUT-001.`), and every criterion is covered by a scenario. One trap: no two things share a name (KGL102), so a scenario is not called like its requirement.
`for` and `when` are plain words in a `described as` text (`AC-CHECKOUT-001 is an acceptance criterion described as a Customer pays for a Cart.`); quote the text only when it holds a full stop, a question mark or `using`, `called` or
`described as`.

## 5. Read the answers

`kgl check checkout.verify.kgl` prints `file:line: severity code: message`. An **error** blocks the spec, a **warning** is a gap to close, **info** is a hint. Exit 0 means no error. `kgl say checkout.spec.kgl` reads the spec back as sentences: compare it with what you meant.

| Code | Severity | It means | You do |
| --- | --- | --- | --- |
| KGL230 | error | steps out of order, an `And` or `But` first, or a step with no text | put Given, When, Then in order |
| KGL231 | error | scenario has no `When` or no `Then` (a new stub has none) | write the missing steps |
| KGL232 | warning | more than one `When` | split into two scenarios |
| KGL233 | error | the background holds a `When` or a `Then` | move it to the scenarios |
| KGL234 | error | scenario covers no criterion, a name that is not one (often a typo), or more than one | one `covers` of one real criterion |
| KGL235 | warning | a criterion no scenario covers, and that is not assigned or verified itself | write the scenario, or drop the criterion; for a quality level or a limit, assign and verify the criterion itself |
| KGL236 | error | a criterion in no requirement | add `REQ-... contains AC-...` |
| KGL237 | warning | a step has execution detail: URL, selector, credential, test path or framework | say it in business words; detail goes to the verify file |
| KGL238 | warning | a capitalized word of a step is not a term | declare the term, or use lower case |
| KGL239 | info | a step joins two facts with `and` | split it into two steps |
| KGL240 | warning | two scenarios have the same steps | merge them or tell them apart |
| KGL241 | warning | a scenario (or a criterion with no scenario that is assigned) has no verification | ask QA; shown only once a verify file exists |
| KGL242 | warning | a scenario (or a criterion with no scenario that is verified) is assigned to nothing | ask a developer; shown only once the build file assigns something |
| KGL243 | warning | a requirement has no criterion | add its criteria |
| KGL244, KGL245, KGL246 | error | evidence file missing, without the scenario ID, or for another scenario | from `kgl spec evidence` and `kgl spec verify` only (section 6) |
| KGL247 | info | a block looks like a scenario but its kind is unknown (file read alone) | write `CHECKOUT-001 is a scenario.` |
| KGL248 | warning | a name is used as a goal, requirement, scenario or criterion (`verifies`: a scenario or a criterion) but has no such kind: usually a mistyped ID | fix the ID, or add the kind sentence |
| KGL265, KGL266, KGL267 | warning | a status that is no gate; work on a `draft` or `reviewed` scenario; work on a `deprecated` one | `references/spec-life-cycle.md` |

Check `index.kgl` for the whole picture: on the spec file alone KGL241 and KGL242 stay silent, because the other two files are not read. Any code: `diagnostics-short.md`, `grep -n '^KGL234 '`.

## 6. Verify, coverage and evidence

To verify a spec, run **one command** (the check, the coverage and the evidence, one verdict), by name or with no argument:

```bash
kgl spec verify checkout   # finds checkout/index.kgl, else checkout.verify.kgl, below here: PASS (exit 0) or FAIL (exit 1) with the reasons; --min N, --json
kgl spec verify            # every spec below here, then "spec verify: N passed, M failed"
```

Two specs of one name: exit 2, both listed. It passes when there is no check error, every evidence reference resolves (no KGL244 to KGL246) and the percent reaches `--min N` when given; warnings and gaps do not fail it. An evidence path is read from the folder of the file that writes it, like a `Use` path (`--evidence-base DIR`: one folder for all). It runs `kgl check` (section 5) and these two (a name or a file):

```bash
kgl spec coverage checkout            # requirement, criterion, scenario: what is covered; --min 80, --json
# A name is that of the folder with index.kgl or of the.verify.kgl file, not of the feature.
kgl spec evidence checkout            # do the test files exist and name the scenario
```

A requirement is `unspecified`, `uncovered`, `partial` or `complete`. `complete` means **planned** (assigned and verified, not proved); `--evidence` counts a scenario only when its evidence resolves, and an evidence names `<test file>#<scenario ID>`.

## 7. A new feature or scenario (the stub)

Never guess the next free ID: read `scenarios[].id`, `requirements[].id` and `requirements[].acs[].id` from
`kgl spec coverage <last file> --json`. Take the highest number of the prefix and add one (after `CHECKOUT-003` comes `CHECKOUT-004`); never reuse a removed ID. A new feature takes its own prefix (section 1) and its three files, written in the layer order: spec first, then build and verify, each with `Use "<feature>.spec.kgl".`, and the folder's `index.kgl` with `Use "*.build.kgl".` and `Use "*.verify.kgl".`. Start the spec file with `Show requirements of <feature>.` and mark a requirement `draft` until it is read. Write a stub like this one: it fails `kgl check` with KGL231 until you write the steps.

```kgl error KGL231
Graph checkout spec.
Use Spec.
AC-CHECKOUT-004 is an acceptance criterion described as TODO what the Customer can do.
REQ-CHECKOUT-001 contains AC-CHECKOUT-004.
CHECKOUT-004 is a scenario called New scenario.
CHECKOUT-004 covers AC-CHECKOUT-004.
Checkout contains CHECKOUT-004.
```

Then add the `CHECKOUT-004 goes as follows.` block, run `kgl check` again, and hand the spec to the developer. In the plugin,
`/kgl:spec <brief>` does this for a new feature, and `/kgl:spec add "<scenario brief>" to <folder>` adds one scenario.
