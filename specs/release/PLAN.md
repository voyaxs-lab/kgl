# Plan: publish the VS Code extension from Azure Pipelines on a release tag

Status: approved by the owner on 22 December 2026. T04 to T06 are built; T01 to T03 (owner setup) and the first runs are open, so nothing is published yet.

- What it must do: [publish.spec.kgl](publish.spec.kgl) (5 requirements, 15 scenarios)
- What is built and why: [publish.build.kgl](publish.build.kgl); the tasks in order: [publish.tasks.kgl](publish.tasks.kgl)
- How each part is proved: [publish.verify.kgl](publish.verify.kgl)
- One run as diagrams: the flow [publish.flow.kgl](publish.flow.kgl) and the sequence [publish.sequence.kgl](publish.sequence.kgl)

This page holds what KGL does not: the setup steps, how to go live and the risks.

## How a release works afterwards

1. You create the GitHub release `v0.2.4` with its files, as today. That creates the tag.
2. The tag starts the pipeline. It waits up to 15 minutes for the files, then checks the `.vsix` against `SHA256SUMS`, the tag and the id `voyaxs-lab.kgl-vscode`.
3. Two separate jobs publish that same file to the Visual Studio Marketplace and Open VSX.
4. Each job waits up to 30 minutes for the version to be listed, downloads it and compares its checksum. For 0.2.2, the GitHub, Marketplace and Open VSX files are byte-identical, so this comparison works.

The pipeline never builds the extension.

## What it costs

Nothing, inside these limits:

| Item | Free allowance | Our use |
|---|---|---|
| Azure DevOps, private project | 1 hosted job at a time, 60 minutes per job, 1,800 minutes a month | At worst about 75 minutes a release (all waits run out), so 24 such releases a month |
| Managed identity | Free | One |
| Marketplace, Open VSX | Free | |

Two conditions: the hosted allowance starts only after an Azure subscription is linked for billing, and Microsoft's pages disagree on whether a *free trial* subscription is accepted. Use pay-as-you-go, and keep paid parallel jobs at 0. New public projects are no longer possible, so the project is private; this repository stays public.

## Owner setup (T01 to T03)

**T01. Azure DevOps**
1. Create an organisation and a **private** project, for example `kgl-release`.
2. Organisation settings > Billing: link the subscription. Leave paid parallel jobs at 0.
3. Install the **Azure Pipelines** GitHub App on `voyaxs-lab/kgl-tools` only. It asks for write access to code; Microsoft says it uses this only when you save a pipeline file from its page.

**T02. Marketplace identity**
1. In Azure, create a user-assigned managed identity, for example `kgl-marketplace-publish`, and give it Reader on its own resource group.
2. In the project: Service connections > Azure Resource Manager > Workload Identity Federation (manual), named `marketplace-publish`. Copy its issuer and subject into a federated credential on the identity, then verify and save.
3. Run this once in an `AzureCLI@2` step that uses the connection, and copy the `id` it prints:

   ```bash
   az rest -u https://app.vssps.visualstudio.com/_apis/profile/profiles/me --resource 499b84ac-1321-427f-aa17-267ca6975798
   ```

4. At https://marketplace.visualstudio.com/manage, add that `id` as a member of `voyaxs-lab` with the role **Contributor**.
5. Do not create a "Trusted Publishing" policy there: that page is for GitHub Actions only.

**T03. Open VSX token**
1. Create an access token at open-vsx.org.
2. Put it in a variable group `openvsx-publish` as the secret `OVSX_PAT`. Never put it in a file or a chat.

**Where the identity lives: never in git**

| What | Where it is kept | What git holds |
|---|---|---|
| The identity's client, tenant and subscription IDs | The Azure DevOps service connection | Its name, `marketplace-publish` |
| The identity's member `id` (step 3 of T02) | The publisher's Members page | Nothing |
| The Open VSX token | The secret variable `OVSX_PAT` in the variable group | The names `openvsx-publish` and `OVSX_PAT` |

There is no Marketplace password or token at all: Azure gives each run a short-lived one. A test fails when an ID or a token is written in the pipeline, the scripts or this folder. This repository is public, so also keep them out of issues and pull requests.

**Guards, on both the service connection and the variable group**
- Allow this one pipeline only.
- Branch control: `refs/tags/v*, refs/heads/main`.
- Approval by the owner until the first tagged release has worked (T08), then remove it.

## What is built (T04 to T06)

- [azure-pipelines.yml](../../azure-pipelines.yml): the pipeline.
- [scripts/publish/release.mjs](../../scripts/publish/release.mjs): reads the tag, waits for the files, checks the checksum, the version and the id. It refuses any extension but `voyaxs-lab.kgl-vscode`.
- [scripts/publish/listing.mjs](../../scripts/publish/listing.mjs): waits for the listing and compares the file it serves.
- [scripts/publish/package.json](../../scripts/publish/package.json) and its lock file: vsce 4.1.1 and ovsx 1.5.0, installed with `npm ci --ignore-scripts`.
- [scripts/publish.test.mjs](../../scripts/publish.test.mjs): run by the check workflow and by the local push hook.

The scripts were run against the real releases: v0.2.3 passes the release check, and both registries serve the released file of 0.2.2. The pipeline file itself has not run in Azure yet.

A tag uses the pipeline file of its own commit, so tags made before this is merged (up to `v0.2.3`) can be published only by hand from `main`.

## Go live (T07, T08)

1. Rehearse on `v0.2.3`: `tag: v0.2.3`, `mode: rehearse`. The listings must not change.
2. Run it again with `mode: publish`. This is a useful first real run: `v0.2.3` is on GitHub, but both registries still list 0.2.2.
3. Run it a third time. Both jobs must skip.
4. Create the next release. Its tag must start the run by itself.
5. Record each run in `specs/release/runs.md`, so the verify file can name it as evidence.

A published version number can never be used again. If a bad file is published, release a higher version.

## Risks

| Risk | What we do |
|---|---|
| The Marketplace refuses the identity with "logged in with your corporate credentials", although the rights check passes ([vscode-vsce#1023](https://github.com/microsoft/vscode-vsce/issues/1023), closed in 2024 with no cause found) | Step 2 above shows it, because a rehearsal cannot. Fallback: upload the same file by hand, or move to GitHub Actions (last section) |
| A tag that GitHub creates while publishing a release may not start the pipeline (expected to work, not tested) | Step 4 shows it. Fallback: a run by hand |
| Someone who can edit the GitHub release can replace both the file and its checksum | Accepted: the checksum finds damage, not a stolen account. Keep two-factor login on |
| The Open VSX token leaks or expires | It sits in one guarded variable group. Revoke it at open-vsx.org and replace it |

## Decided: Azure Pipelines, not GitHub Actions

The owner chose Azure Pipelines on 22 December 2026, knowing that GitHub Actions is also free for this public repository and needs less setup (`vsce publish --oidc`, one policy form on each registry, no stored key).

It stays the fallback if the Marketplace refuses the Azure identity (first risk above). The spec, the two check scripts and most tests would stay the same; only the pipeline file, the identity and tasks T01 to T03 would change.
