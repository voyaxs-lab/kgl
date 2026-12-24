# KGL diagnostics: one line per code

Each line is: the code, its severity, the message, whether `kgl check` offers an automatic fix, and a
short input that reports it. `kgl check --json` gives the exact message and, when there is one, the `fix`
to apply; that output is the judge, this list only helps you read a code. Find a line with
`grep -n '^KGL201 ' diagnostics-short.md`.

KGL001 error: Cannot read this sentence. Auto-fix: no. Example: `Customer uses $Web App.`
KGL002 error: Connector has no target. Auto-fix: no. Example: `Web App ->`
KGL003 warning: Typographic arrow: write the connector in ASCII. Auto-fix: yes. Example: `Customer → Web App.`
KGL004 error: Unknown connector "{run}". Auto-fix: yes. Example: `Cache <- Api.`
KGL005 error: Connector has no source. Auto-fix: no. Example: `-> Cache.`
KGL101 error: Reserved word "{word}" in a name: quote the name. Auto-fix: yes. Example: `Order Uses Service uses Cache.`
KGL102 error: Alias "{alias}" clashes with another node. Auto-fix: no. Example: `Db is a container called Order Database.`
KGL103 warning: Name looks like a misspelling of "{other}". Auto-fix: yes. Example: `Order Service uses Payment Service.`
KGL201 error: No verb in this sentence. Auto-fix: no. Example: `Customer Web App.`
KGL202 error: Base verb form: write "{verb}". Auto-fix: yes. Example: `Customer use Web App.`
KGL203 error: Lists on both sides: split the sentence. Auto-fix: yes. Example: `Alice and Bob uses Cache and Db.`
KGL204 error: Verb has no object. Auto-fix: no. Example: `Customer uses.`
KGL205 error: Chain changes verb: start a new sentence. Auto-fix: yes. Example: `Commit leads to Build then uses Test.`
KGL206 error: List next to "then": write separate sentences. Auto-fix: no. Example: `Commit leads to Build and Test then Deploy.`
KGL207 error: "then" has no name after it. Auto-fix: no. Example: `Commit leads to Build then.`
KGL208 error: List item missing. Auto-fix: no. Example: `Shop contains Web App and.`
KGL209 error: Modifier "{modifier}" given twice. Auto-fix: no. Example: `Customer uses Web App for browsing for checkout.`
KGL210 error: Modifier "{modifier}" has no text. Auto-fix: no. Example: `Customer uses Web App for.`
KGL211 error: Modifier "{modifier}" does not apply to {a fact, a kind sentence, a message}. Auto-fix: no. Example: `Customer uses Web App called Browser App.`
KGL212 error: Member list is empty. Auto-fix: no. Example: `Order has fields.`
KGL213 error: Containment is not a tree at "{name}". Auto-fix: no. Example: `Shop contains Shop.`
KGL214 error: Refinement matches more than one fact. Auto-fix: no. Example: `Use ArchiMate.`
KGL215 error: "{block}" is not closed. Auto-fix: no. Example: `Checkout goes as follows.`
KGL216 error: "End" has nothing to close. Auto-fix: yes. Example: `Loop for each item.`
KGL217 error: "{word}" is not allowed here: {reason}. Auto-fix: no. Example: `Otherwise the payment fails.`
KGL218 error: "{name}" already goes as follows in {file}. Auto-fix: no. Example: `Greeting goes as follows.`
KGL219 error: A message has one sender and one receiver: write one sentence for each. Auto-fix: yes. Example: `Alice calls Bob and Carol for "hello".`
KGL220 warning: Reply from "{from}" to "{to}" answers no call. Auto-fix: no. Example: `Bob replies to Alice.`
KGL221 warning: "{name}" takes part before it is created. Auto-fix: no. Example: `Alice calls Cart.`
KGL222 warning: Interaction "{name}" has no steps. Auto-fix: no. Example: `Empty goes as follows.`
KGL223 error: Lists next to "is an instance of": write one sentence for each instance. Auto-fix: yes. Example: `a, b is an instance of Order.`
KGL224 error: "{name}" already has a classifier. Auto-fix: no. Example: `o is an instance of Order.`
KGL225 warning: "{name}" is not a class, interface, enumeration or component. Auto-fix: no. Example: `o is an instance of Dog.`
KGL226 warning: "{name}" is an instance with no UML kind: write "{name} is an object". Auto-fix: no. Example: `o is an instance of Order.`
KGL227 warning: "{field}" is not a field of "{class}". Auto-fix: no. Example: `o has values id is 1 and size is 2.`
KGL228 error: "has values" has no item: write "name is value". Auto-fix: yes. Example: `o has values.`
KGL229 warning: "{name}" is a port that no component or class contains: write "<component> contains {name}". Auto-fix: no. Example: `Cart Port is a port.`
KGL230 error: "{Word}" cannot follow "{Prev}": steps go Given, When, Then. Auto-fix: no. Example: `CHECKOUT-010 goes as follows.`
KGL231 error: Scenario "{name}" has no When step. Auto-fix: no. Example: `CHECKOUT-020`
KGL232 warning: Scenario "{name}" has more than one When. Auto-fix: no. Example: `When the Customer opens the cart.`
KGL233 error: A background holds only Given steps: "{word}" is a {When, Then} step. Auto-fix: no. Example: `Checkout is a feature.`
KGL234 error: Scenario "{name}" covers no acceptance criterion. Auto-fix: no. Example: `CHECKOUT-030, CHECKOUT-031 and CHECKOUT-032 are scenarios.`
KGL235 warning: Acceptance criterion "{name}" is covered by no scenario. Auto-fix: no. Example: `AC-CHECKOUT-040 and AC-CHECKOUT-041 are acceptance criteria.`
KGL236 error: Acceptance criterion "{name}" is in no requirement. Auto-fix: no. Example: `AC-CHECKOUT-040 and AC-CHECKOUT-041 are acceptance criteria.`
KGL237 warning: Step has execution detail ({pattern}): "{text}". Auto-fix: no. Example: `When the Customer opens "https://shop.example.com/cart".`
KGL238 warning: "{Word}" is not a term. Auto-fix: yes. Example: `Customer, Order and Cart are terms.`
KGL239 info: Step joins two facts with "and": split it. Auto-fix: no. Example: `Then an Order is placed and the Cart is emptied.`
KGL240 warning: Scenario "{name}" repeats the steps of "{other}". Auto-fix: no. Example: `CHECKOUT-060`
KGL241 warning: Scenario "{name}" has no verification. Auto-fix: no. Example: `VER-CHECKOUT-070 verifies CHECKOUT-070 using unit.`
KGL242 warning: Scenario "{name}" is assigned to nothing. Auto-fix: no. Example: `CHECKOUT-070 is assigned to CHECKOUT-C01.`
KGL243 warning: Requirement "{name}" has no acceptance criterion. Auto-fix: no. Example: `REQ-CHECKOUT-050 is a requirement.`
KGL247 info: Interaction "{name}" starts like a scenario: write "{name} is a scenario.". Auto-fix: yes. Example: `CHECKOUT-001 goes as follows.`
KGL248 warning: "{name}" is used as {a scenario, an acceptance criterion, a verification, a requirement, a goal} but has no spec kind. Auto-fix: no. Example: `CHECKOUT-001 covers AC-CHECKOUT-0O1.`
KGL244 error: Evidence file "{path}" does not exist or cannot be read. Auto-fix: no. Example: `"tests/checkout.test.ts#CHECKOUT-001" is an evidence.`
KGL245 error: Evidence file "{path}" does not contain "{ID}". Auto-fix: no. Example: `"tests/checkout.test.ts#CHECKOUT-002"`
KGL246 error: Evidence "{name}" names "{ID}", but its verification verifies "{scenario}". Auto-fix: no. Example: `"tests/checkout.test.ts#CHECKOUT-001" proves VER-CHECKOUT-002.`
KGL249 warning: EventStorming does not allow "{subject} {verb} {object}" between {a kind} and {a kind} (hint: {what the notation allows}). Auto-fix: no. Example: `Order Placed issues Charge Card.`
KGL250 warning: Command "{name}" is handled by no aggregate and no external system. Auto-fix: no. Example: `Place Order is a command.`
KGL251 warning: Policy "{name}" issues no command. Auto-fix: no. Example: `Charge On Order is a policy.`
KGL252 warning: Command "{name}" is handled by {n} aggregates: "{first}", "{second}". Auto-fix: no. Example: `Cart handles Place Order.`
KGL253 error: "{name}" is not a core {kind, verb}: a {kind, verb} of a notation refines one of {list}. Auto-fix: no. Example: `Widget is a kind of gizmo.`
KGL254 error: Write the verb phrase in quotes: "{name}". Auto-fix: yes. Example: `pages is a kind of "calls".`
KGL255 error: "{name}" is not a kind of this notation: write "{name} is a kind of" and a core kind. Auto-fix: no. Example: `Incident pages Rota.`
KGL256 error: "{name}" is not a value of "{node}": a kind takes shape, symbol, keyword, text, line, fill, plural, default, members, instance, description. Auto-fix: yes. Example: `Incident has values size is large.`
KGL257 error: "{value}" is not a shape: {list}. Auto-fix: no. Example: `Incident is a kind of thing.`
KGL258 error: A notation file is read with core and the meta notation: "Use" may only import another notation file. Auto-fix: no. Example: `Use UML.`
KGL259 error: Colour "{name}" needs its value: write `{name} has values hex is "#rrggbb"`. Auto-fix: yes. Example: `Orange is a colour.`
KGL260 warning: Kind "pale": text Cream (#fff9c4) on Paper (#ffffff) has a contrast of 1.07 to 1 in the light theme, below 4.5 to 1 (the dark theme has 16.61 to 1). Auto-fix: no. Example: `Notation Team described as "Team".`
KGL261 error: Notation file "{path}" defines "{name}", which is the name of the built-in notation "{builtin}": choose another name. Auto-fix: no. Example: `Use "team.kgl".`
KGL262 error: Notation file "{path}" has {n} error(s) and is not loaded: see them in {file}. Auto-fix: no. Example: `Use "team.kgl".`
KGL263 error: Notation "{name}" of "{path}" cannot be loaded with the other notations: {reason}. Auto-fix: no. Example: `Use "team.kgl".`
KGL264 warning: "qualified by" is not a modifier: the node is "{name}". Auto-fix: yes. Example: `Brokerage Account has one Investment qualified by stock.`
KGL265 warning: "{value}" is not an allowed {field} of {kind}: write one of {list}. Auto-fix: yes. Example: `REQ-1 has values status is maybe.`
KGL266 warning: Scenario "{name}" is {gate}, not approved, but is already {assigned|verified}. Auto-fix: no.
KGL267 warning: Scenario "{name}" is deprecated but is still {assigned|verified}. Auto-fix: no.
KGL268 info: The called text of "{id}" repeats the ID: the label already starts with it. Auto-fix: yes. Example: `SC-1 is a scenario called SC-1 pay by card.`
KGL269 error: "{value}" is not an icon file: write a path relative to the notation file that ends in .svg. Auto-fix: no. Example: `Notation Team described as "Team".`
KGL271 error: "something" is the unit of the non-human kinds, for core and notation files: say system, part, service, store, data, step or event. Auto-fix: no. Example: `Cache is a something.`
KGL272 error: Kind "{kind}" has no shape of its own: write `{kind} has values shape is ...`, the shape of the kind it refines or another. Auto-fix: no. Example: `Gadget is a kind of store.`
KGL276 error: Nothing to colour: write a name, every <kind> or every "<verb>" before "with". Auto-fix: no. Example: `Ledger uses Cache.`
KGL277 error: Unknown kind "{text}" (did you mean "{kind}"?). Auto-fix: no. Example: `Draw every stor with fill Green.`
KGL278 error: A line takes the roles text and line only: a line has no fill. Auto-fix: no. Example: `Draw every "calls" with fill Red.`
KGL279 error: The {role} of {thing} is set twice: it is already set at line {n}. Auto-fix: no. Example: `Ledger uses Cache.`
KGL285 warning: A source is empty: no source is recorded. Auto-fix: no. Example: `Cache is a store stated in "".`
KGL286 warning: Source "{path}" leaves the project. Auto-fix: no.
KGL287 warning: "{name}" has no description, which {file}:{line} demands of a {kind}: write `{name} is a {kind} described as "...".`, or `{name} has values description is optional.`. Auto-fix: no. Example: `team.kgl`
KGL301 error: "{name}" is a node, not a kind. Auto-fix: yes. Example: `Customer uses Web App.`
KGL302 error: Unknown kind "{phrase}". Auto-fix: yes. Example: `Order is a widget.`
KGL303 error: Two {notation} kinds on one node. Auto-fix: no. Example: `Use C4.`
KGL304 error: "{kind}" refines "{generic}", not "{existing}". Auto-fix: no. Example: `Order Database is a store.`
KGL305 error: Ambiguous kind "{phrase}": qualify it. Auto-fix: yes. Example: `Web App is a container.`
KGL306 error: "{phrase}" belongs to {notation}, which is not loaded. Auto-fix: no. Example: `Use UML.`
KGL307 error: Unknown notation "{name}". Auto-fix: no. Example: `Use Foo.`
KGL308 error: "{kind}" does not take {fields, operations}. Auto-fix: no. Example: `Web App is a container with id as int.`
KGL309 error: Fact already has the {notation} verb "{verb}". Auto-fix: no. Example: `Use ArchiMate.`
KGL310 warning: Members keyword is "with": drop "fields". Auto-fix: yes. Example: `Order is a class with fields id as int.`
KGL401 error: Unknown view "{word}". Auto-fix: no. Example: `Show Layred.`
KGL402 error: View "{view}" needs a scope. Auto-fix: no. Example: `Show containers.`
KGL403 error: Unknown node "{name}". Auto-fix: no. Example: `Show containers of Shpo.`
KGL405 error: Placement relates "{name}" to itself. Auto-fix: no. Example: `Place Cache below Cache.`
KGL406 error: Second "Start at": an initial state has one way out. Auto-fix: no. Example: `Use UML.`
KGL407 error: "{form}" has the wrong number of names. Auto-fix: no. Example: `Start at Open and Closed.`
KGL408 error: "{node}" has no {notation} kind, which a strict view needs. Auto-fix: no. Example: `Use ArchiMate.`
KGL409 error: Strict view: "{verb}" needs a specific {notation} verb. Auto-fix: no. Example: `Use ArchiMate.`
KGL410 error: ArchiMate does not allow this relationship between these kinds: "<fact sentence>". Auto-fix: no. Example: `Use ArchiMate.`
KGL411 error: Unknown direction "{word}": write Draw left to right (or right to left, top to bottom, bottom to top), or Draw <name> with fill <colour>. Auto-fix: no. Example: `Draw sideways.`
KGL412 warning: Direction set twice: the last "Draw" wins. Auto-fix: no. Example: `Draw left to right.`
KGL413 error: Unknown shape "{words}". Auto-fix: no. Example: `Show containers of Shop drawn as a tre.`
KGL414 warning: A circle has no direction: "laid out {direction}" is ignored. Auto-fix: no. Example: `Show containers of Shop laid out left to right, drawn as a circle.`
KGL415 error: "{name}" has no interaction to show. Auto-fix: no. Example: `Show sequence of Alice.`
KGL416 warning: A sequence diagram has a fixed layout: "{clause}" is ignored. Auto-fix: no. Example: `Show sequence of Greeting laid out left to right.`
KGL513 error: Kinds "{first}" and "{second}" of profile "{notation}" are alike: they have the same shape, border, icon and keyword (colour does not tell them apart); give one a shape or an icon of its own. Auto-fix: no. Example: `core.kgl`
KGL601 error: Import "{path}" is not allowed: {reason}. Auto-fix: no. Example: `Use "https://example.com/a.kgl".`
KGL602 error: Import "{path}" is not a KGL file. Auto-fix: yes. Example: `Use "notes.txt".`
KGL603 error: Import "{path}" was not found. Auto-fix: no. Example: `Use "business/claims.kgl".`
KGL604 error: Import "{path}" is outside the workspace. Auto-fix: no.
KGL605 warning: Import "{path}" matches no file. Auto-fix: no. Example: `Use "application/*.kgl".`
KGL606 error: "{name}" conflicts with its declaration in {file}: {what}. Auto-fix: no. Example: `claims.kgl`
KGL607 warning: "{name}" and "{other}" in {file} get the same id. Auto-fix: no. Example: `"C Service"`
KGL608 info: Import cycle: {chain}. Auto-fix: no. Example: `a.kgl`
KGL609 error: Import "{path}" is not followed: this file was read on its own. Auto-fix: no. Example: `Use "business/claims.kgl".`
KGL610 error: Import "{path}" is more than 64 imports away from the root file: it is not read. Auto-fix: no.
KGL611 error: Import "{path}" is not read: the model would have more than 20000 files. Auto-fix: no.
KGL701 error: Detail link "{path}" is not allowed: {reason}. Auto-fix: no. Example: `A is detailed in "https://example.com/a.kgl".`
KGL702 error: Detail link "{path}" is not a KGL file. Auto-fix: no. Example: `A is detailed in "notes.txt".`
KGL703 warning: Detail link "{path}" was not found. Auto-fix: no. Example: `Claims Handling is detailed in "business/claims.kgl".`
KGL704 error: Detail link "{path}" is outside the workspace. Auto-fix: no.
KGL705 warning: Detail link "{path}" has no view "{view}". Auto-fix: no. Example: `A is detailed in "claims.kgl", view "claims".`
KGL706 warning: Detail link "{path}" leads to a file with errors. Auto-fix: no. Example: `Billing is detailed in "errors.kgl".`
KGL707 error: "{name}" already has a detail link. Auto-fix: no. Example: `A is detailed in "x.kgl".`
KGL708 error: Unknown node "{name}" in a detail link. Auto-fix: no. Example: `Ghost is detailed in "x.kgl".`
KGL709 warning: Detail link "{path}" points to this file. Auto-fix: no. Example: `A is detailed in "overview.kgl".`
KGL801 warning: Unknown type "{type}". Auto-fix: no. Example: `Order has fields id as int and tag as Label.`
KGL802 warning: Type "{type}" is a {kind}, not a data type. Auto-fix: no. Example: `Customer is a person.`
KGL900 error: Internal error: {what}; please report. Auto-fix: no.
KGL901 error: Graph failed its integrity check: {what}; please report. Auto-fix: no.
