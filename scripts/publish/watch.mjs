#!/usr/bin/env node
// Looks for a version in a registry that did not come from a release of this repository: the sign of a stolen account.
// Usage (.github/workflows/watch.yml, every hour): node scripts/publish/watch.mjs
// It fails on a finding, and GitHub then mails the owner. It needs no login and changes nothing.
import { pathToFileURL } from 'node:url';
import { REGISTRIES, newestFirst } from './listing.mjs';
import { DOWNLOADS, checkSum, plain, versionOf } from './release.mjs';

const NEWEST = 3; // so many versions are downloaded and compared; every version must have a release

/** The findings for one registry, in words. Throws when it cannot look. */
export async function findings(registry, fetch) {
  const { title, list } = REGISTRIES[registry];
  const versions = await list(fetch);
  if (!versions.length) return [`${title} lists no version at all`];
  const out = [];
  const known = [];
  for (const v of versions) {
    const name = `${plain(v.version)}${v.target === 'universal' ? '' : ` for ${plain(v.target)}`} on ${title}`;
    if (!versionOf(`v${v.version}`)) { out.push(`${name}: we never publish such a version`); continue; }
    // we publish one file for every system, so a file for one system is not ours
    if (v.target !== 'universal') { out.push(`${name}: we never publish a file for one system`); continue; }
    const res = await fetch(`${DOWNLOADS}/v${v.version}/SHA256SUMS`);
    if (res.status === 404) out.push(`${name}: there is no release v${v.version}`);
    else if (!res.ok) throw new Error(`the release v${v.version} answers HTTP ${res.status}`);
    else known.push({ ...v, name, sums: await res.text() });
  }
  for (const v of known.filter((k) => k.ready).sort(newestFirst).slice(0, NEWEST)) {
    const res = await fetch(v.url);
    if (!res.ok) throw new Error(`the file of ${v.name} answers HTTP ${res.status}`);
    try {
      checkSum(`kgl-vscode-${v.version}.vsix`, Buffer.from(await res.arrayBuffer()), v.sums);
    } catch (e) {
      out.push(`${v.name}: ${e.message}`);
    }
  }
  return out;
}

/** Looks at every registry, three times when it cannot look. Returns true when all is well. */
export async function watch({ fetch = globalThis.fetch, log = console.log, sleep = (ms) => new Promise((r) => setTimeout(r, ms)) } = {}) {
  let well = true;
  for (const registry of Object.keys(REGISTRIES)) {
    const { title } = REGISTRIES[registry];
    for (let look = 1; ; look++) {
      try {
        const found = await findings(registry, fetch);
        for (const line of found) log(`ALARM: ${line}`);
        if (found.length) well = false;
        else log(`Every version on ${title} comes from a release here.`);
        break;
      } catch (e) {
        if (look < 3) { await sleep(30_000); continue; }
        log(`Could not look at ${title}: ${plain(e.message).replace(/\?/g, ' ')}`);
        well = false;
        break;
      }
    }
  }
  if (!well) log('On an ALARM, follow "If a bad version is out" in specs/release/PLAN.md at once.');
  return well;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  watch().then((well) => { if (!well) process.exitCode = 1; });
}
