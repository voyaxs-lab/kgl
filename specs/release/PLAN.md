# Plan: publish the VS Code extension from GitHub Actions on a release

Status: approved by the owner on 22 December 2026 and moved from Azure Pipelines to GitHub Actions on 23 December 2026. The protections against a hijacked release (requirement 006) were added on 23 December 2026. T04 to T06 and T09 are built; T01 to T03 and T10 (owner setup) and the first runs are open, so nothing is published yet.

- What it must do: [publish.spec.kgl](publish.spec.kgl) (6 requirements, 19 scenarios)
- What is built and why: [publish.build.kgl](publish.build.kgl); the tasks in order: [publish.tasks.kgl](publish.tasks.kgl)
- How each part is proved: [publish.verify.kgl](publish.verify.kgl)
- One run as diagrams: the flow [publish.flow.kgl](publish.flow.kgl) and the sequence [publish.sequence.kgl](publish.sequence.kgl)

This page holds what KGL does not: the setup steps, how to go live and the risks.

## How a release works afterwards

1. You publish the GitHub release `v0.2.4` with its files, as today. That starts the workflow. A draft starts nothing.
2. The workflow checks the `.vsix` against `SHA256SUMS`, the tag and the id `voyaxs-lab.kgl-vscode`. If a file is not there yet, it waits up to 15 minutes.
3. It looks inside the file. A file that does not belong there stops the run. Then it writes a report of what changed since the version users have now.
4. **You read the report and approve the run.** Nothing is published before that.
5. Two separate jobs publish that same file to the Visual Studio Marketplace and Open VSX.
6. Each job waits up to 30 minutes for the version to be listed, downloads it and compares its checksum. For 0.2.2, the GitHub, Marketplace and Open VSX files are byte-identical, so this comparison works.

Every hour, a second workflow checks that each version in both registries comes from a release here. The workflow never builds the extension. A tag like `v0.3.0-rc.1`, or a release marked as a pre-release, publishes nothing.

## What it costs

Nothing. GitHub's standard runners are free for public repositories, and both registries are free. If this repository becomes private, the runs count against the free minutes of the GitHub plan.

## Owner setup (T01 to T03, T10)

Do T01 first, and T02 and T03 only after `publish.yml` is on `main`: both registries ask for its exact name.

**T01. The environment on GitHub**

In the repository: Settings > Environments > New environment, named `publish`.
- Deployment branches and tags > Selected: the branch `main` and the tag `v*`.
- Required reviewers: the owner, for good. Alone, leave "Prevent self-review" off, or you cannot approve your own run. With a second trusted person, make that person the reviewer and turn it on: this is much stronger.
- Turn off "Allow administrators to bypass configured protection rules".
- Add no secret.

The workflow checks these three rules first and stops when one is missing. GitHub makes a missing environment by itself, with no rule at all, so a forgotten step would otherwise go unnoticed.

**T02. Visual Studio Marketplace**

At https://marketplace.visualstudio.com/manage, open the publisher `voyaxs-lab` > Trusted Publishing > Create:

| Field | Value |
|---|---|
| Policy name | `Release workflow` |
| Repository owner | `voyaxs-lab` |
| Repository | `kgl-tools` |
| Workflow | `publish.yml` |
| Environment | `publish` |

**T03. Open VSX**

At https://open-vsx.org/user-settings/trusted-publishers, pick the namespace `voyaxs-lab` and the extension `kgl-vscode`, choose GitHub Actions, and give the same owner, repository, workflow and environment. You must be an *owner* of the namespace; a contributor cannot do this.

**T10. Your own accounts**

The usual way in is a login stolen from a developer's computer, not a hole in a workflow. That is how the Nx Console extension was taken over in May 2026. GitHub accepts an approval from any login of the reviewer that has the `repo` right, so a strong login on the build computer can start a run *and* approve it.
- On the build computer, replace the GitHub CLI login by a fine-grained token for the repositories you need, with an end date. Give it Contents and Pull requests (write) and Actions (read). Do not give it Administration, Actions (write), Deployments, Environments or Workflows. Approve runs only in the browser. The cost: a merge that changes a workflow file needs another login, for that one time.
- Use a passkey for the GitHub, Microsoft and Open VSX logins, and require two-factor login in the organisation's settings.
- After the first release has worked, revoke every older Marketplace and Open VSX token.
- Let npm wait before it installs a new package version (`min-release-age`, in days). Check first that your npm knows it: `npm config get min-release-age` must answer `null`, not `undefined`. An older npm ignores the setting without a word.

**What is trusted, and what is stored**

Nothing secret is stored: no token, no key, no account ID. GitHub gives each run a signed proof of which repository, workflow and environment it is. Each registry checks the proof and answers with a token that lives for minutes.

The environment is the guard. Open VSX says that it trusts the workflow file on any branch unless an environment is named. With the environment named at both registries, and limited to `main` and `v*`, a changed workflow on another branch gets no right to publish.

## The guards against a hijacked release

| Guard | What it stops |
|---|---|
| Approval in the environment `publish`, and [approval.mjs](../../scripts/publish/approval.mjs), which stops a run when that rule is missing | A release that nobody meant to make |
| [contents.mjs](../../scripts/publish/contents.mjs) | A strange file, an install script, a start in every window or another extension pulled along. Its report shows new internet addresses and modules |
| No cache, no pull request trigger, actions pinned to commits | An outsider's code in the publishing run |
| [watch.mjs](../../scripts/publish/watch.mjs), every hour | It stops nothing, but it reports a version that did not come from a release here |
| Immutable releases (from the next release on) | A released file or its tag changed afterwards |
| Rules: `v*` tags cannot move or be deleted, `main` cannot be force-pushed or deleted | The same for older tags, and a rewritten history |
| Only pinned actions may run; every outside pull request waits for approval; secret scanning blocks a push with a secret | Mistakes in later changes |

The last three rows are repository settings, turned on on 23 December 2026. A release can no longer be changed after you publish it, so attach every file to the draft first. To rewrite `main` on purpose, the owner must switch its rule off first.

**What this does not stop:** harmful code hidden inside `dist/extension.js` or a binary, when the computer that built it was infected. It shows only as a change in the report. And somebody who takes over the owner's whole GitHub account in the browser can still publish.

GitHub mails a failed watch to the person who last changed its schedule, if that person's GitHub notifications for Actions are on. GitHub pauses scheduled workflows after 60 days without activity in the repository: turn it on again under Actions > watch.

## If a bad version is out

1. Take it down: at the Marketplace, on the publisher page; at Open VSX, in the user settings. If you cannot get in, report the extension on its page.
2. Close the way in: delete both trusted publishers, revoke every token, sign out all sessions of the GitHub and Microsoft accounts and change their logins.
3. Find out how it came in, before anything new is published.
4. Publish a clean version with a **higher** number. Editors only update upwards, so a removed version stays on the computers that have it.
5. Tell the users in the changelog and on the releases page: which version, from when to when, and what to do.

## What is built (T04 to T06, T09)

- [publish.yml](../../.github/workflows/publish.yml): the workflow. Its actions are pinned to exact commits.
- [scripts/publish/release.mjs](../../scripts/publish/release.mjs): reads the tag, waits for the files, checks the checksum, the version and the id. It refuses any extension but `voyaxs-lab.kgl-vscode`.
- [scripts/publish/approval.mjs](../../scripts/publish/approval.mjs): stops a run when the environment does not wait for the owner.
- [scripts/publish/contents.mjs](../../scripts/publish/contents.mjs): refuses what does not belong in the package and writes the report. A new kind of file is added to its list first.
- [scripts/publish/login.mjs](../../scripts/publish/login.mjs): used by a rehearsal. It asks a registry for a publishing token and throws it away.
- [scripts/publish/listing.mjs](../../scripts/publish/listing.mjs): waits for the listing and compares the file it serves.
- [watch.yml](../../.github/workflows/watch.yml) and [scripts/publish/watch.mjs](../../scripts/publish/watch.mjs): the hourly look at both registries.
- [scripts/publish/package.json](../../scripts/publish/package.json) and its lock file: vsce 4.1.1 and ovsx 1.5.0, installed with `npm ci --ignore-scripts`.
- [scripts/publish.test.mjs](../../scripts/publish.test.mjs): run by the check workflow and by the local push hook.

The scripts were run against the real releases: v0.2.3 passes the release check, both registries serve the released file of 0.2.2, and the watch finds nothing strange. The workflow itself has not run on GitHub yet, and no registry has given it a token yet.

A release uses the workflow file of its own tag, so releases made before this is merged (up to `v0.2.3`) can be published only by hand from `main`.

## Go live (T07, T08)

By hand means: Actions > publish > Run workflow, on `main`.

1. Rehearse on `v0.2.3` with the mode `rehearse`. Read the report and approve. Both registries must accept the login, and the listings must not change.
2. Run it with the mode `publish` and reject it: nothing may be published. Then run it again and approve. `v0.2.3` is on GitHub, but both registries still list 0.2.2.
3. Run it a third time. Both jobs must skip.
4. Publish the next release. It must start the run by itself, and wait for your approval.
5. Record each run in `specs/release/runs.md`, so the verify file can name it as evidence.

A published version number can never be used again. If a bad file is published, release a higher version.

## Risks

| Risk | What we do |
|---|---|
| A registry refuses the login | The rehearsal shows it before anything is published. Compare the names in T02 and T03 with the workflow, exactly. Fallback: upload the same file by hand |
| The workflow file or the environment is renamed | Both registries then refuse the run. Change the name there too |
| A release made by another workflow with GitHub's own token does not start this one | Today the owner publishes releases, which does start it. Fallback: a run by hand |
| `login.mjs` uses functions inside the pinned tools, and a new version can move them | Only a rehearsal uses it, never a real run. Check it when a tool version changes |
| Someone who can edit the GitHub release can replace both the file and its checksum | Closed for new releases: they are immutable. Up to `v0.2.3` it is still possible, so compare the checksum of `v0.2.3` with your own copy before you publish it |
| Somebody with a stolen login changes the scripts on `main`, so that the report lies | Approve only a run you started yourself, and look at the last commits first |

## Decided: GitHub Actions, not Azure Pipelines

The owner first chose Azure Pipelines, on 22 December 2026. It needed an Azure DevOps organisation, a billing link, a managed identity and a stored Open VSX token. The organisation could not be made, so on 23 December 2026 the owner chose GitHub Actions: no new account, and no stored key for either registry. The requirements stayed the same, except that "no lasting key is stored" now covers both registries.
