#!/usr/bin/env node
// Looks inside the released .vsix before anybody approves it.
// 1. It refuses a file that does not belong in the extension, and settings that run code the user did not ask for.
// 2. It writes what changed since the version that users have now, for the person who approves the run.
// It cannot tell good code from bad: harmful code hidden in dist/extension.js shows only as a change in the report.
// Usage (publish.yml): node scripts/publish/contents.mjs <dir of release.mjs>; the report goes to GITHUB_STEP_SUMMARY.
import { execFileSync } from 'node:child_process';
import { appendFileSync, lstatSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { REGISTRIES, newestFirst } from './listing.mjs';
import { plain, sha256, versionOf } from './release.mjs';

/** Every file the extension may hold. A new kind of file is added here first, in a reviewed change. */
export const EXPECTED = [
  /^\[Content_Types\]\.xml$/,
  /^extension\.vsixmanifest$/,
  /^extension\/(?:package\.json|language-configuration\.json|LICENSE\.md|THIRD-PARTY-NOTICES\.txt|readme\.md|changelog\.md)$/,
  /^extension\/dist\/(?:extension|webview)\.js$/,
  /^extension\/bin\/(?:darwin-arm64|darwin-x64|linux-arm64|linux-x64)\/kgl-lsp$/,
  /^extension\/bin\/win32-x64\/kgl-lsp\.exe$/,
  /^extension\/syntaxes\/kgl\.tmLanguage\.json$/,
  /^extension\/media\/[\w-]+\.(?:png|svg)$/,
  /^extension\/media\/walkthrough\/[\w-]+\.md$/,
];

/** Unpacks a .vsix: a Map of its file names to their bytes. Refuses doubled names and anything that is not a plain file. */
export function unpack(vsixPath) {
  const names = execFileSync('unzip', ['-Z1', vsixPath], { encoding: 'utf8' }).split('\n').filter((n) => n && !n.endsWith('/'));
  const twice = names.find((n, i) => names.indexOf(n) !== i);
  if (twice) throw new Error(`the .vsix holds ${plain(twice)} twice`);
  const dir = mkdtempSync(join(tmpdir(), 'kgl-contents-'));
  try {
    execFileSync('unzip', ['-q', vsixPath, '-d', dir]);
    return new Map(names.map((name) => {
      const path = join(dir, name);
      if (!lstatSync(path, { throwIfNoEntry: false })?.isFile()) throw new Error(`${plain(name)} in the .vsix is not a plain file`);
      return [name, readFileSync(path)];
    }));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** Throws with every reason why this package must not be published. */
export function checkContents(files) {
  const bad = [...files.keys()].filter((name) => !EXPECTED.some((re) => re.test(name))).map((name) => `the file ${plain(name)} does not belong in it`);
  const pkg = JSON.parse(files.get('extension/package.json') ?? '{}');
  const filled = (v) => v !== undefined && (typeof v !== 'object' || Object.keys(v ?? {}).length > 0);
  if (pkg.main !== './dist/extension.js') bad.push(`it starts ${plain(pkg.main)}, not ./dist/extension.js`);
  for (const key of ['scripts', 'browser', 'extensionDependencies', 'extensionPack', 'enabledApiProposals']) {
    if (filled(pkg[key])) bad.push(`its package.json sets "${key}"`);
  }
  for (const event of pkg.activationEvents ?? []) {
    if (['*', 'onStartupFinished'].includes(event)) bad.push(`it starts by itself in every window (${event})`);
  }
  const manifest = String(files.get('extension.vsixmanifest') ?? '');
  for (const key of ['ExtensionDependencies', 'ExtensionPack']) {
    if (new RegExp(`Code\\.${key}"\\s+Value="[^"]+"`).test(manifest)) bad.push(`its manifest sets ${key}`);
  }
  if (bad.length) throw new Error(`the .vsix is refused: ${bad.join('; ')}`);
}

const SIGNS = { 'eval(': /\beval\(/g, 'new Function(': /\bnew Function\(/g, 'fetch(': /\bfetch\(/g, 'WebSocket(': /\bWebSocket\(/g, XMLHttpRequest: /\bXMLHttpRequest\b/g, base64: /base64/g };

/** What the files can reach: internet addresses anywhere, Node modules and telling words in the JavaScript. */
function reach(files) {
  const hosts = new Set();
  const modules = new Set();
  const signs = Object.fromEntries(Object.keys(SIGNS).map((k) => [k, 0]));
  for (const [name, bytes] of files) {
    const text = bytes.toString('latin1');
    for (const [, host] of text.matchAll(/\b(?:https?|wss?):\/\/((?:[a-z0-9-]+\.)+(?:[a-z]{2,}|\d{1,3}))\b/gi)) hosts.add(host.toLowerCase());
    if (!name.endsWith('.js')) continue;
    for (const [, id] of text.matchAll(/\b(?:require|import)\(\s*["'`]([^"'`]{1,80})["'`]\s*\)/g)) modules.add(id);
    for (const [key, re] of Object.entries(SIGNS)) signs[key] += text.match(re)?.length ?? 0;
  }
  return { hosts, modules, signs };
}

/** { "a.b.0": value } for every leaf of a JSON value. */
const leaves = (value, path = '') => (value && typeof value === 'object'
  ? Object.assign({}, ...Object.entries(value).map(([k, v]) => leaves(v, path ? `${path}.${k}` : k)))
  : { [path]: value });

const code = (text) => { const t = String(text).replace(/[`|\r\n]/g, ' '); return `\`${t.length > 120 ? `${t.slice(0, 120)}…` : t}\``; };
const some = (list, empty = 'none') => (list.length ? list.slice(0, 40).map(code).join(', ') + (list.length > 40 ? ` and ${list.length - 40} more` : '') : empty);

/** The report for the person who approves. `before` is undefined when there is nothing to compare with; `why` says why. */
export function report(version, files, before, why) {
  const out = [`## What is inside kgl-vscode ${version}`, ''];
  if (!before) return [...out, `**Not compared with an earlier version: ${why}.** Look at the file by hand before you approve.`, ''].join('\n');
  const old = before.files;
  const names = [...files.keys()];
  const [now, was] = [reach(files), reach(old)];
  const added = (key) => [...now[key]].filter((x) => !was[key].has(x)).sort();
  const more = Object.keys(SIGNS).filter((k) => now.signs[k] > was.signs[k]).map((k) => `${k} ${was.signs[k]} → ${now.signs[k]}`);
  const [pkgNow, pkgWas] = [files, old].map((f) => leaves(JSON.parse(f.get('extension/package.json'))));
  const fields = [...new Set([...Object.keys(pkgWas), ...Object.keys(pkgNow)])].filter((k) => pkgNow[k] !== pkgWas[k] && k !== 'version');
  out.push(
    `Compared with ${before.version}, the version users have now. Approve only if you expect every line.`, '',
    '| | |', '|---|---|',
    `| New files | ${some(names.filter((n) => !old.has(n)))} |`,
    `| Removed files | ${some([...old.keys()].filter((n) => !files.has(n)))} |`,
    `| **New internet addresses** | ${some(added('hosts'))} |`,
    `| **New modules the code loads** | ${some(added('modules'))} |`,
    `| **More of these in the code** | ${some(more)} |`,
    `| Changed settings in package.json | ${fields.length || 'none'} |`, '',
    ...(fields.length ? ['<details><summary>The changed settings</summary>', '', ...fields.map((k) => `- ${code(`${k}: ${JSON.stringify(pkgWas[k]) ?? '(none)'} → ${JSON.stringify(pkgNow[k]) ?? '(none)'}`)}`), '', '</details>', ''] : []),
    '| Changed file | Before | Now |', '|---|---|---|',
    ...names.filter((n) => old.has(n) && !old.get(n).equals(files.get(n))).map((n) => `| ${code(n)} | ${old.get(n).length} bytes | ${files.get(n).length} bytes |`), '',
  );
  return out.join('\n');
}

/** The newest version below this one that the Marketplace lists, unpacked. */
export async function previous(version, fetch = globalThis.fetch) {
  const listed = (await REGISTRIES.marketplace.list(fetch)).filter((v) => v.ready && versionOf(`v${v.version}`));
  const before = [...listed, { version, self: true }].sort(newestFirst);
  const last = before.slice(before.findIndex((v) => v.self) + 1).find((v) => v.version !== version);
  if (!last) return undefined;
  const res = await fetch(last.url);
  if (!res.ok) throw new Error(`its file answers HTTP ${res.status}`);
  const dir = mkdtempSync(join(tmpdir(), 'kgl-previous-'));
  try {
    const path = join(dir, 'previous.vsix');
    writeFileSync(path, Buffer.from(await res.arrayBuffer()));
    return { version: last.version, files: unpack(path) };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

async function main(dir, env) {
  if (!dir) throw new Error('usage: contents.mjs <dir>');
  const release = JSON.parse(readFileSync(join(dir, 'release.json'), 'utf8'));
  const path = join(dir, release.file);
  if (sha256(readFileSync(path)) !== release.sha256) throw new Error(`${release.file} changed after the release check`);
  const files = unpack(path);
  checkContents(files);
  let before;
  let why = 'the Marketplace lists no earlier version';
  try { before = await previous(release.version); } catch (e) { why = `the earlier version could not be read (${plain(e.message).replace(/\?/g, ' ')})`; }
  const text = report(release.version, files, before, why);
  console.log(`Every one of the ${files.size} files belongs in the extension.\n\n${text}`);
  if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, text);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main(process.argv[2], process.env).catch((e) => { console.error(`contents check: ${e.message}`); process.exitCode = 1; });
}
