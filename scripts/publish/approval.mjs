#!/usr/bin/env node
// Refuses to go on unless the environment "publish" really waits for the owner. Without this, a missing or changed setting
// would go unnoticed: GitHub makes an environment that does not exist by itself, with no rule at all.
// Usage (publish.yml): node scripts/publish/approval.mjs, with env GH_TOKEN (reads only) and GITHUB_REPOSITORY.
import { pathToFileURL } from 'node:url';

/** Throws with every rule that is missing. `env` is GitHub's description of the environment, or null when there is none. */
export function checkApproval(env) {
  if (!env) throw new Error('the environment "publish" does not exist');
  const missing = [];
  const review = env.protection_rules?.find((r) => r.type === 'required_reviewers');
  if (!review?.reviewers?.length) missing.push('it has no required reviewer');
  if (env.can_admins_bypass !== false) missing.push('administrators may bypass its rules');
  if (!env.deployment_branch_policy?.custom_branch_policies) missing.push('it is not limited to chosen branches and tags');
  if (missing.length) throw new Error(`the environment "publish" is not guarded: ${missing.join('; ')}`);
}

async function main({ GITHUB_REPOSITORY: repo, GH_TOKEN: token }) {
  const res = await fetch(`https://api.github.com/repos/${repo}/environments/publish`, { headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}` } });
  if (!res.ok && res.status !== 404) throw new Error(`GitHub answers HTTP ${res.status}`);
  checkApproval(res.ok ? await res.json() : null);
  console.log('The environment "publish" waits for the owner before anything is published.');
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main(process.env).catch((e) => { console.error(`approval check: ${e.message}. See T01 in specs/release/PLAN.md.`); process.exitCode = 1; });
}
