import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync, symlinkSync, chmodSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const CHECK = join(dirname(fileURLToPath(import.meta.url)), 'check.mjs');
// Fixtures are assembled at run time so this file holds no secret-like literal.
const GH = 'gh' + 'p_' + 'A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q7r8';
const AT = '@';

function repo(files = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'kgl-check-'));
  const g = (...a) => execFileSync('git', ['-c', 'user.name=T', '-c', `user.email=1+t${AT}users.noreply.github.com`, ...a], { cwd: dir, stdio: 'pipe' });
  g('init', '-q', '-b', 'main');
  const api = {
    dir, g,
    put(name, content) {
      mkdirSync(dirname(join(dir, name)), { recursive: true });
      writeFileSync(join(dir, name), content);
    },
    commit(msg = 'c', extra = []) { g('add', '-A'); g(...extra, 'commit', '-q', '-m', msg); return g('rev-parse', 'HEAD').toString().trim(); },
  };
  for (const [n, c] of Object.entries(files)) api.put(n, c);
  if (Object.keys(files).length) api.commit('init');
  return api;
}
function check(r, ...args) {
  const p = spawnSync('node', [CHECK, '--root', r.dir, ...args], { encoding: 'utf8' });
  return { code: p.status, out: p.stdout + p.stderr };
}
const clean = { 'README.md': '# x\n' };

test('clean repo passes', () => {
  const r = repo(clean);
  assert.equal(check(r).code, 0);
  rmSync(r.dir, { recursive: true });
});

test('secrets: token, key block, file name, generic assignment', () => {
  for (const [name, content, needle] of [
    ['a.txt', `token ${GH}\n`, 'secrets'],
    ['b.txt', '-----BEGIN RSA ' + 'PRIVATE KEY-----\n', 'private key block'],
    ['c.txt', 'x = ' + 'AK' + 'IA' + '0123456789ABCDEF\n', 'AWS'],
    ['.env', 'A=1\n', 'secret-like file name'],
    ['d.txt', 'pass' + 'word = "hunter2hunter2"\n', 'hard-coded credential'],
  ]) {
    const r = repo({ ...clean, [name]: content });
    const { code, out } = check(r);
    assert.equal(code, 1, name);
    assert.match(out, new RegExp(`${name.replace('.', '\\.')}:\\d+ secrets: .*${needle}|${name.replace('.', '\\.')}:\\d+ secrets`), name);
    rmSync(r.dir, { recursive: true });
  }
});

test('masking: the full value never appears in output', () => {
  const r = repo({ ...clean, 'a.txt': `k=${GH}\n`, 'b.txt': `mail bob${AT}example.org\n` });
  const { out } = check(r);
  assert.ok(!out.includes(GH));
  assert.ok(!out.includes('bob' + AT));
  assert.match(out, /ghp_\*\*\*/);
  rmSync(r.dir, { recursive: true });
});

test('personal-data: email flagged, allowed addresses pass, phone and ID words flagged', () => {
  const ok = repo({ ...clean, 'a.md': `contact${AT}voyaxs.com legal${AT}voyaxs.com security${AT}voyaxs.com\n`, 'THIRD-PARTY-NOTICES.txt': `by jane${AT}example.org\n` });
  assert.equal(check(ok).code, 0);
  const bad = repo({ ...clean, 'a.md': `write to jane${AT}example.org\n`, 'b.md': 'Pho' + 'ne: +1 415 555 0100\n', 'c.md': 'Pass' + 'port no: X1234567\n' });
  const { code, out } = check(bad);
  assert.equal(code, 1);
  assert.match(out, /a\.md:1 personal-data: email/);
  assert.match(out, /b\.md:1 personal-data: phone/);
  assert.match(out, /c\.md:1 personal-data: national-ID/);
  rmSync(ok.dir, { recursive: true }); rmSync(bad.dir, { recursive: true });
});

test('files: big, binary, executable, symlink', () => {
  const ok = repo({ ...clean, 'i.png': 'png' });
  ok.put('claude-plugin/scripts/kgl', '#!/bin/sh\n'); chmodSync(join(ok.dir, 'claude-plugin/scripts/kgl'), 0o755);
  ok.put('bin.png', Buffer.from([0, 1, 2, 3])); ok.commit('more');
  assert.equal(check(ok).code, 0);
  const bad = repo(clean);
  bad.put('big.txt', 'a'.repeat(1024 * 1024 + 1));
  bad.put('x.bin', Buffer.from([0, 1, 2, 3]));
  bad.put('run.sh', '#!/bin/sh\n'); chmodSync(join(bad.dir, 'run.sh'), 0o755);
  symlinkSync('README.md', join(bad.dir, 'link'));
  bad.commit('bad');
  const { code, out } = check(bad);
  assert.equal(code, 1);
  for (const re of [/big\.txt:0 files: file larger/, /x\.bin:0 files: binary/, /run\.sh:0 files: executable/, /link:0 files: symlink/]) assert.match(out, re);
  rmSync(ok.dir, { recursive: true }); rmSync(bad.dir, { recursive: true });
});

test('licences: folder named in README table; empty LICENSE flagged', () => {
  const ok = repo({ 'README.md': '# x\n\n## Licences\n\n| [`lib/`](lib/) | MIT |\n\n## More\n', 'lib/LICENSE': 'MIT text\n' });
  assert.equal(check(ok).code, 0);
  const missing = repo({ 'README.md': '# x\n\n## Licences\n\nnothing\n', 'lib/LICENSE': 'MIT text\n' });
  assert.match(check(missing).out, /licences: folder "lib\/"/);
  const empty = repo({ 'README.md': '# x\n\n## Licences\n\n| lib/ | MIT |\n', 'lib/LICENSE': '\n' });
  const r = check(empty);
  assert.equal(r.code, 1);
  assert.match(r.out, /lib\/LICENSE:0 licences: empty/);
  for (const x of [ok, missing, empty]) rmSync(x.dir, { recursive: true });
});

test('--range: a secret added then removed is still found; clean range passes; bad author email flagged', () => {
  const r = repo(clean);
  const base = r.g('rev-parse', 'HEAD').toString().trim();
  r.put('s.txt', `k=${GH}\n`); r.commit('add');
  writeFileSync(join(r.dir, 's.txt'), 'gone\n'); r.commit('remove');
  const head = r.g('rev-parse', 'HEAD').toString().trim();
  assert.equal(check(r).code, 0, 'tree is clean');
  const res = check(r, '--range', `${base}..${head}`);
  assert.equal(res.code, 1);
  assert.match(res.out, /s\.txt \[[0-9a-f]{7}\]:1 secrets/);
  assert.ok(!res.out.includes(GH));
  assert.equal(check(r, '--range', `${head}..${head}`).code, 0);
  r.put('t.txt', 'ok\n'); r.g('add', '-A');
  r.g('-c', `user.email=bob${AT}example.org`, 'commit', '-q', '-m', 'm');
  const h2 = r.g('rev-parse', 'HEAD').toString().trim();
  assert.match(check(r, '--range', `${head}..${h2}`).out, /personal-data: author email/);
  // all-zero base means full history
  assert.match(check(r, '--range', `${'0'.repeat(40)}..${h2}`).out, /secrets/);
  rmSync(r.dir, { recursive: true });
});
