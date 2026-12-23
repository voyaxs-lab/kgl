#!/usr/bin/env node
// Gets the released .vsix of a tag and proves it is the one to publish. It never builds anything.
// Usage (.github/workflows/publish.yml): node scripts/publish/release.mjs --out <dir>
//   env GITHUB_EVENT_NAME, GITHUB_REF and GITHUB_OUTPUT (set by GitHub), PRERELEASE (of the release event),
//   TAG_INPUT and MODE (of a run by hand).
// Writes <dir>/release.json, the .vsix and SHA256SUMS, and sets the output `action`: publish, rehearse or none.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const PUBLISHER = 'voyaxs-lab';
export const NAME = 'kgl-vscode';
export const DOWNLOADS = 'https://github.com/voyaxs-lab/kgl-tools/releases/download';
const MINUTE = 60_000;

export const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
export const plain = (text) => String(text).replace(/[^\w.+/-]/g, '?'); // safe to print: no workflow command can hide in it

/** The version of a plain release tag (v1.2.3), or null: a preview (v1.2.3-rc.1) or any other tag. */
export function versionOf(tag) {
  return /^v((?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*))$/.exec(tag)?.[1] ?? null;
}

/** What this run is for: { tag, version, action }. Only a published release publishes by itself; a run by hand rehearses unless told. */
export function plan({ event, ref, prerelease = false, tagInput = '', mode = 'rehearse' }) {
  let tag;
  let action;
  if (event === 'release') {
    if (!ref?.startsWith('refs/tags/')) throw new Error('this release has no tag');
    tag = ref.slice('refs/tags/'.length);
    action = prerelease ? 'none' : 'publish';
  } else if (event === 'workflow_dispatch') {
    if (!tagInput) throw new Error('give the release tag, for example v0.2.3');
    if (!['rehearse', 'publish'].includes(mode)) throw new Error(`unknown mode ${plain(mode)}`);
    tag = tagInput;
    action = mode;
  } else throw new Error(`a run started by ${plain(event)} never publishes`);
  const version = versionOf(tag);
  return version ? { tag, version, action } : { tag: plain(tag), version, action: 'none' };
}

/** Calls look() until it returns a value that is not undefined; after `limit` ms it throws the message of late(). */
export async function waitFor(look, { limit, every, late, now = Date.now, sleep = (ms) => new Promise((r) => setTimeout(r, ms)) }) {
  const end = now() + limit;
  for (;;) {
    const value = await look();
    if (value !== undefined) return value;
    if (now() >= end) throw new Error(late());
    await sleep(every);
  }
}

/** Downloads one file of the release; undefined while it is not there (a draft release answers 404 too). */
async function asset(tag, file, fetch, trouble) {
  try {
    const res = await fetch(`${DOWNLOADS}/${tag}/${file}`);
    if (res.ok) return Buffer.from(await res.arrayBuffer());
    trouble(res.status === 404 ? 'not there' : `HTTP ${res.status}`);
  } catch (e) {
    trouble(e.message);
  }
  return undefined;
}

/** Waits up to 15 minutes for SHA256SUMS and the .vsix of the tag. */
export async function download({ tag, version }, { fetch = globalThis.fetch, log = console.log, ...clock } = {}) {
  const got = {};
  for (const file of ['SHA256SUMS', `kgl-vscode-${version}.vsix`]) got[file] = undefined;
  let last = '';
  await waitFor(async () => {
    for (const file of Object.keys(got)) {
      got[file] ??= await asset(tag, file, fetch, (why) => { last = `${file}: ${why}`; });
      if (!got[file]) { log(`Waiting for the files of ${tag} (${last})`); return undefined; }
    }
    return true;
  }, { limit: 15 * MINUTE, every: 30_000, late: () => `release ${tag} is not complete after 15 minutes (${last})`, ...clock });
  return { sums: got.SHA256SUMS.toString('utf8'), vsix: got[`kgl-vscode-${version}.vsix`] };
}

/** The .vsix must match its line of SHA256SUMS. Returns the checksum. */
export function checkSum(file, vsix, sums) {
  const line = sums.split(/\r?\n/).map((l) => /^([0-9a-f]{64}) [ *](.+)$/.exec(l)).find((m) => m?.[2] === file);
  if (!line) throw new Error(`SHA256SUMS has no line for ${file}`);
  const actual = sha256(vsix);
  if (actual !== line[1]) throw new Error(`${file} does not match its checksum: SHA256SUMS says ${line[1]}, the file is ${actual}`);
  return actual;
}

/** The two descriptions inside a .vsix: the one VS Code reads (package.json) and the one the registries read. */
export function identities(vsixPath) {
  const read = (entry) => execFileSync('unzip', ['-p', vsixPath, entry], { encoding: 'utf8', maxBuffer: 1 << 26 });
  const pkg = JSON.parse(read('extension/package.json'));
  const tag = /<Identity\b[^>]*>/.exec(read('extension.vsixmanifest'))?.[0] ?? '';
  const attr = (name) => new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1];
  return {
    'package.json': { publisher: pkg.publisher, name: pkg.name, version: pkg.version },
    'extension.vsixmanifest': { publisher: attr('Publisher'), name: attr('Id'), version: attr('Version') },
  };
}

/** Both descriptions must name this extension and the version of the tag. */
export function checkIdentity(ids, version) {
  for (const [file, id] of Object.entries(ids)) {
    const found = `${id.publisher}.${id.name}`;
    if (found !== `${PUBLISHER}.${NAME}`) throw new Error(`the ${file} in the .vsix is ${plain(found)}, not ${PUBLISHER}.${NAME}`);
    if (id.version !== version) throw new Error(`the tag says version ${version}, but the ${file} in the .vsix says ${plain(id.version)}`);
  }
}

async function main(argv, env) {
  const out = argv[argv.indexOf('--out') + 1];
  if (!argv.includes('--out') || !out) throw new Error('usage: release.mjs --out <dir>');
  mkdirSync(out, { recursive: true });
  const run = plan({
    event: env.GITHUB_EVENT_NAME,
    ref: env.GITHUB_REF,
    prerelease: env.PRERELEASE === 'true',
    tagInput: env.TAG_INPUT,
    mode: env.MODE || undefined,
  });
  const release = { ...run };
  if (run.action === 'none') {
    console.log(`${run.tag} is a preview, or not a version. A preview is not published.`);
  } else {
    const file = `kgl-vscode-${run.version}.vsix`;
    const { sums, vsix } = await download(run);
    release.file = file;
    release.sha256 = checkSum(file, vsix, sums);
    writeFileSync(join(out, file), vsix);
    writeFileSync(join(out, 'SHA256SUMS'), sums);
    checkIdentity(identities(join(out, file)), run.version);
    console.log(`${file} is ${PUBLISHER}.${NAME} ${run.version}, sha256 ${release.sha256}. This run will ${run.action}.`);
  }
  writeFileSync(join(out, 'release.json'), `${JSON.stringify(release, null, 2)}\n`);
  if (env.GITHUB_OUTPUT) appendFileSync(env.GITHUB_OUTPUT, `action=${run.action}\n`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main(process.argv.slice(2), process.env).catch((e) => { console.error(`release check: ${e.message}`); process.exitCode = 1; });
}
