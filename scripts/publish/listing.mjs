#!/usr/bin/env node
// Waits until a registry lists the released version, then compares the file it serves with the released checksum.
// Usage: node scripts/publish/listing.mjs <marketplace|open-vsx> <dir with the release.json of release.mjs>
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { NAME, PUBLISHER, sha256, waitFor } from './release.mjs';

const GALLERY = 'https://marketplace.visualstudio.com/_apis/public/gallery';

/**
 * Each registry:
 *   list   every version it shows: { version, target, ready, url }. `ready` is false while the file is being scanned.
 *   find   the address of one version's file once it is listed, else undefined.
 */
export const REGISTRIES = {
  marketplace: {
    title: 'the Visual Studio Marketplace',
    async list(fetch) {
      const res = await fetch(`${GALLERY}/extensionquery`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json;api-version=7.2-preview.1' },
        // filterType 7: by extension id. flags 1: with its versions, which carry "validated" when the scan is over.
        body: JSON.stringify({ filters: [{ criteria: [{ filterType: 7, value: `${PUBLISHER}.${NAME}` }] }], flags: 1 }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return ((await res.json()).results?.[0]?.extensions?.[0]?.versions ?? []).map((v) => ({
        version: v.version,
        target: v.targetPlatform ?? 'universal',
        ready: String(v.flags).split(/,\s*/).includes('validated'),
        url: `${GALLERY}/publishers/${PUBLISHER}/vsextensions/${NAME}/${v.version}/vspackage`,
      }));
    },
    async find(version, fetch) {
      return (await this.list(fetch)).find((v) => v.version === version && v.ready)?.url;
    },
  },
  'open-vsx': {
    title: 'Open VSX',
    async list(fetch) {
      const res = await fetch(`https://open-vsx.org/api/v2/-/query?namespaceName=${PUBLISHER}&extensionName=${NAME}&includeAllVersions=true&size=100`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return ((await res.json()).extensions ?? []).map((v) => ({ version: v.version, target: v.targetPlatform ?? 'universal', ready: true, url: v.files?.download }));
    },
    async find(version, fetch) {
      const res = await fetch(`https://open-vsx.org/api/${PUBLISHER}/${NAME}/${version}`);
      if (res.status === 404) return undefined;
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return (await res.json()).files?.download;
    },
  },
};

/** Newest first. Only plain versions (1.2.3) are published, so three numbers are enough. */
export const newestFirst = (a, b) => {
  const [x, y] = [a, b].map((v) => v.version.split('.').map(Number));
  return y[0] - x[0] || y[1] - x[1] || y[2] - x[2];
};

/** Resolves when the registry serves the released file; throws on another file, or when 30 minutes pass. */
export async function checkListing(registry, { version, sha256: expected }, { fetch = globalThis.fetch, log = console.log, ...clock } = {}) {
  const shop = REGISTRIES[registry];
  if (!shop) throw new Error(`unknown registry ${registry}`);
  const { title } = shop;
  let last = 'the version is not listed';
  const served = await waitFor(async () => {
    try {
      const url = await shop.find(version, fetch);
      if (url) {
        const res = await fetch(url);
        if (res.ok) return sha256(Buffer.from(await res.arrayBuffer()));
        last = `its file answers HTTP ${res.status}`;
      } else last = 'the version is not listed';
    } catch (e) {
      last = e.message;
    }
    log(`Waiting for ${version} on ${title} (${last})`);
    return undefined;
  }, {
    limit: 30 * 60_000,
    every: 30_000,
    late: () => `${title} does not serve ${version} after 30 minutes (${last}). It may still be checking the file: look at the listing, then run this again; a version already there is skipped.`,
    ...clock,
  });
  if (served !== expected) throw new Error(`${title} serves another file for ${version}: sha256 ${served}, released ${expected}`);
  log(`${title} serves the released file of ${version}.`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [registry, dir] = process.argv.slice(2);
  Promise.resolve()
    .then(() => {
      if (!registry || !dir) throw new Error('usage: listing.mjs <marketplace|open-vsx> <dir>');
      return checkListing(registry, JSON.parse(readFileSync(join(dir, 'release.json'), 'utf8')));
    })
    .catch((e) => { console.error(`listing check: ${e.message}`); process.exitCode = 1; });
}
