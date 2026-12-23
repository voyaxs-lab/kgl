// Tests of the publishing run (specs/release): the release check, the listing check and the pipeline file.
// Nothing here uses the network or waits: fetch and the clock are stand-ins.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkIdentity, checkSum, download, identities, plan, sha256, versionOf } from './publish/release.mjs';
import { checkListing } from './publish/listing.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const MINUTE = 60_000;
const quiet = () => {};
const reply = (status, body = '') => new Response(status === 200 ? body : null, { status });

/** A clock that moves only when the code sleeps. */
function clock() {
  let t = 0;
  return { now: () => t, sleep: async (ms) => { t += ms; }, minutes: () => t / MINUTE };
}

/** Builds a .vsix with the two descriptions and returns what the release check reads from it. */
function identitiesOf(pkg, manifest = pkg) {
  const dir = mkdtempSync(join(tmpdir(), 'kgl-vsix-'));
  try {
    mkdirSync(join(dir, 'extension'));
    writeFileSync(join(dir, 'extension/package.json'), JSON.stringify(pkg));
    writeFileSync(join(dir, 'extension.vsixmanifest'),
      `<?xml version="1.0"?><PackageManifest Version="2.0.0"><Metadata><Identity Language="en-US" Id="${manifest.name}" Version="${manifest.version}" Publisher="${manifest.publisher}" /></Metadata></PackageManifest>`);
    execFileSync('zip', ['-q', '-r', 'a.vsix', 'extension', 'extension.vsixmanifest'], { cwd: dir });
    return identities(join(dir, 'a.vsix'));
  } finally {
    rmSync(dir, { recursive: true });
  }
}
const KGL = { publisher: 'voyaxs-lab', name: 'kgl-vscode', version: '0.2.4' };

test('RELEASE-PUBLISH-004: a preview tag publishes nothing, a plain version does', () => {
  const push = (tag) => plan({ reason: 'IndividualCI', sourceBranch: `refs/tags/${tag}` });
  assert.deepEqual(push('v0.3.0'), { tag: 'v0.3.0', version: '0.3.0', action: 'publish' });
  for (const tag of ['v0.3.0-rc.1', 'v0.3', 'v0.3.0.1', 'v01.2.3', 'v0.3.0+build', 'vnext', '0.3.0']) {
    assert.equal(versionOf(tag), null, tag);
    assert.equal(push(tag).action, 'none', tag);
  }
});

test('a run by hand rehearses unless it says publish', () => {
  const hand = (more) => plan({ reason: 'Manual', sourceBranch: 'refs/heads/main', tagParam: 'v0.2.3', ...more });
  assert.equal(hand().action, 'rehearse');
  assert.equal(hand({ mode: 'rehearse' }).action, 'rehearse');
  assert.equal(hand({ mode: 'publish' }).action, 'publish');
  assert.throws(() => hand({ tagParam: 'none' }), /give the release tag/);
});

test('RELEASE-PUBLISH-003: a run that no tag started never publishes', () => {
  assert.throws(() => plan({ reason: 'IndividualCI', sourceBranch: 'refs/heads/main' }), /not started by a tag/);
  // the parameter is for runs by hand: it cannot turn a branch push into a release
  assert.throws(() => plan({ reason: 'IndividualCI', sourceBranch: 'refs/heads/main', tagParam: 'v0.2.4', mode: 'publish' }), /not started by a tag/);
  assert.throws(() => plan({ reason: 'Schedule', sourceBranch: 'refs/tags/v0.2.4' }), /never publishes/);
});

test('RELEASE-PUBLISH-015: a run started by a pull request is refused', () => {
  assert.throws(() => plan({ reason: 'PullRequest', sourceBranch: 'refs/pull/9/merge', tagParam: 'v0.2.4', mode: 'publish' }), /never publishes/);
});

test('a tag name cannot smuggle a pipeline command into the log', () => {
  const { tag } = plan({ reason: 'IndividualCI', sourceBranch: 'refs/tags/v1##vso[task.complete]' });
  assert.doesNotMatch(tag, /[#[\]]/);
});

test('RELEASE-PUBLISH-005: a file that does not match its checksum is refused by name', () => {
  const file = 'kgl-vscode-0.2.4.vsix';
  const good = Buffer.from('the released file');
  const sums = `${'0'.repeat(64)}  kgl-0.2.4-linux-x64.tar.gz\n${sha256(good)}  ${file}\n`;
  assert.equal(checkSum(file, good, sums), sha256(good));
  assert.throws(() => checkSum(file, Buffer.from('the released filE'), sums), /kgl-vscode-0\.2\.4\.vsix does not match/);
  assert.throws(() => checkSum(file, good, sums.split('\n')[0]), /no line for kgl-vscode-0\.2\.4\.vsix/);
});

test('RELEASE-PUBLISH-006: a package of another version or another extension is refused', () => {
  checkIdentity(identitiesOf(KGL), '0.2.4');
  const old = { ...KGL, version: '0.2.3' };
  assert.throws(() => checkIdentity(identitiesOf(old), '0.2.4'), /version 0\.2\.4.*says 0\.2\.3/);
  assert.throws(() => checkIdentity(identitiesOf(KGL, old), '0.2.4'), /extension\.vsixmanifest.*says 0\.2\.3/);
  assert.throws(() => checkIdentity(identitiesOf({ ...KGL, publisher: 'someone' }), '0.2.4'), /someone\.kgl-vscode, not voyaxs-lab\.kgl-vscode/);
  assert.throws(() => checkIdentity(identitiesOf(KGL, { ...KGL, name: 'other' }), '0.2.4'), /voyaxs-lab\.other, not/);
});

test('RELEASE-PUBLISH-007: the run waits until the files are there', async () => {
  const c = clock();
  const fetch = async (url) => (c.minutes() < 5 ? reply(404) : reply(200, url.endsWith('SHA256SUMS') ? 'sums' : 'vsix'));
  const got = await download({ tag: 'v0.2.4', version: '0.2.4' }, { fetch, log: quiet, ...c });
  assert.equal(got.sums, 'sums');
  assert.equal(got.vsix.toString(), 'vsix');
  assert.equal(c.minutes(), 5);
});

test('RELEASE-PUBLISH-008: after 15 minutes the run fails and names the missing file', async () => {
  const c = clock();
  const fetch = async (url) => (url.endsWith('SHA256SUMS') ? reply(200, 'sums') : reply(404));
  await assert.rejects(download({ tag: 'v0.2.4', version: '0.2.4' }, { fetch, log: quiet, ...c }), /15 minutes \(kgl-vscode-0\.2\.4\.vsix: not there\)/);
  assert.equal(c.minutes(), 15);
});

/** A registry that lists the version from a given minute and serves `file`. */
function registry(kind, c, { from = 0, file = 'released', flags = 'validated' } = {}) {
  return async (url) => {
    const listed = c.minutes() >= from;
    if (url.endsWith('/extensionquery')) {
      return reply(200, JSON.stringify({ results: [{ extensions: [{ versions: [{ version: '0.2.3', flags: 'validated' }, ...(listed ? [{ version: '0.2.4', flags }] : [])] }] }] }));
    }
    if (url.endsWith('/kgl-vscode/0.2.4')) return listed ? reply(200, JSON.stringify({ files: { download: 'https://open-vsx.org/file.vsix' } })) : reply(404);
    return reply(200, file);
  };
}
const RELEASE = { version: '0.2.4', sha256: sha256(Buffer.from('released')) };

for (const kind of ['marketplace', 'open-vsx']) {
  test(`RELEASE-PUBLISH-013: ${kind} must serve the released file`, async () => {
    const c = clock();
    await checkListing(kind, RELEASE, { fetch: registry(kind, c, { from: 3 }), log: quiet, ...c });
    assert.equal(c.minutes(), 3);
    await assert.rejects(checkListing(kind, RELEASE, { fetch: registry(kind, c, { file: 'another' }), log: quiet, ...c }), /serves another file/);
  });

  test(`RELEASE-PUBLISH-014: ${kind} that does not list the version in 30 minutes fails the run`, async () => {
    const c = clock();
    await assert.rejects(checkListing(kind, RELEASE, { fetch: registry(kind, c, { from: Infinity }), log: quiet, ...c }), /30 minutes.*still be checking the file/);
    assert.equal(c.minutes(), 30);
  });
}

test('RELEASE-PUBLISH-014: a Marketplace version that is still being scanned is not listed yet', async () => {
  const c = clock();
  await assert.rejects(checkListing('marketplace', RELEASE, { fetch: registry('marketplace', c, { flags: 'none' }), log: quiet, ...c }), /30 minutes/);
});

// --- azure-pipelines.yml, read as text: this repository has no YAML parser ---------------------
const lines = readFileSync(join(ROOT, 'azure-pipelines.yml'), 'utf8').split('\n').map((l) => l.replace(/(^|\s)#.*$/, '').trimEnd()).filter(Boolean);
/** The lines of a top-level key, up to the next one. */
const block = (key) => {
  const at = lines.findIndex((l) => l === key || l.startsWith(`${key} `));
  const end = lines.findIndex((l, i) => i > at && /^\S/.test(l));
  return at < 0 ? [] : lines.slice(at, end < 0 ? undefined : end);
};
/** The lines of one job. */
const job = (name) => {
  const at = lines.indexOf(`      - job: ${name}`);
  assert.ok(at > 0, `job ${name}`);
  const end = lines.findIndex((l, i) => i > at && (/^ {6}- /.test(l) || /^ {0,5}\S/.test(l)));
  return lines.slice(at, end < 0 ? undefined : end).join('\n');
};

test('RELEASE-PUBLISH-003: only a v* tag starts the pipeline', () => {
  assert.deepEqual(block('trigger:'), ['trigger:', '  tags:', "    include: ['v*']"]);
  for (const key of ['schedules:', 'resources:', 'extends:']) assert.deepEqual(block(key), [], key);
});

test('RELEASE-PUBLISH-015: a pull request does not start the pipeline', () => {
  assert.deepEqual(block('pr:'), ['pr: none']);
});

test('RELEASE-PUBLISH-009: the registry jobs do not depend on each other', () => {
  for (const name of ['marketplace', 'openvsx']) assert.doesNotMatch(job(name), /dependsOn|condition: always/);
  assert.equal(lines.filter((l) => /dependsOn:/.test(l)).length, 1);
});

test('both jobs publish only when the action says so, skip a version that is there, and compare the listing', () => {
  for (const [name, tool, registryName] of [['marketplace', 'vsce', 'marketplace'], ['openvsx', 'ovsx', 'open-vsx']]) {
    const text = job(name);
    assert.match(text, new RegExp(`if \\[ "\\$ACTION" = publish \\]; then\\s+\\./node_modules/\\.bin/${tool} publish [^;]*--skip-duplicate`), name);
    assert.match(text, new RegExp(`listing\\.mjs ${registryName} [^\\n]*\\n\\s+condition: and\\(succeeded\\(\\), eq\\(variables\\['action'\\], 'publish'\\)\\)`), name);
    assert.match(text, /npm ci --ignore-scripts/, name);
  }
});

test('the Marketplace job uses the Azure identity and no token', () => {
  const all = lines.join('\n');
  assert.match(job('marketplace'), /vsce publish --azure-credential/);
  assert.doesNotMatch(all, /VSCE_PAT|--pat\b|\s-p\s/);
  assert.doesNotMatch(job('marketplace'), /OVSX_PAT|group:/);
});

test('no identity and no token is written in the publishing files', () => {
  // Azure DevOps itself, the same in every organisation: the documented setup command names it.
  const PUBLIC_IDS = new Set(['499b84ac-1321-427f-aa17-267ca6975798']);
  const files = ['azure-pipelines.yml', ...['scripts/publish', 'specs/release'].flatMap((d) => readdirSync(join(ROOT, d), { withFileTypes: true }).filter((e) => e.isFile()).map((e) => `${d}/${e.name}`))];
  for (const file of files) {
    const text = readFileSync(join(ROOT, file), 'utf8');
    const ids = (text.match(/\b[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\b/gi) ?? []).filter((id) => !PUBLIC_IDS.has(id.toLowerCase()));
    assert.deepEqual(ids, [], `${file} holds an ID: keep it in the Azure DevOps service connection`);
    // the one way to name the token: the reference to the secret variable
    for (const [, value] of text.matchAll(/\bOVSX_PAT\s*[:=]\s*(\S+)/g)) assert.equal(value, '$(OVSX_PAT)', `${file} sets the token`);
    assert.doesNotMatch(text, /\bovsxat_[\w-]{8,}/, `${file} holds an Open VSX token`);
  }
});
