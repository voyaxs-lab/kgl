#!/usr/bin/env node
// Generic security and sensitive-data check for this repository.
// Exit 0: clean. Exit 1: findings, printed as `file:line rule: message` (values masked).
// Usage: node scripts/check.mjs [--range <a>..<b>] [--root <dir>]
import { execFileSync } from 'node:child_process';
import { readFileSync, statSync, existsSync } from 'node:fs';
import { join, basename, extname } from 'node:path';

const MAX_BYTES = 1024 * 1024;
const IMAGE_EXT = new Set(['.png', '.svg', '.jpg', '.gif', '.ico']);
const EXEC_ALLOWED = new Set(['claude-plugin/scripts/kgl']);
const EMAIL_ALLOWED = new Set(['contact@voyaxs.com', 'legal@voyaxs.com', 'security@voyaxs.com']);
const EMAIL_EXEMPT_FILES = new Set(['THIRD-PARTY-NOTICES.txt']);

const SECRET_PATTERNS = [
  ['private key block', /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY/],
  ['GitHub token', /(?<![A-Za-z0-9])gh[pos]_[A-Za-z0-9]{20,}/],
  ['GitHub fine-grained token', /(?<![A-Za-z0-9])github_pat_[A-Za-z0-9_]{20,}/],
  ['GitLab token', /(?<![A-Za-z0-9])glpat-[A-Za-z0-9_-]{16,}/],
  ['API key (sk-)', /(?<![A-Za-z0-9])sk-[A-Za-z0-9_-]{20,}/],
  ['AWS access key', /(?<![A-Za-z0-9])AKIA[0-9A-Z]{16}(?![A-Za-z0-9])/],
  ['Slack token', /(?<![A-Za-z0-9])xox[abprs]-[A-Za-z0-9-]{10,}/],
  ['Google API key', /(?<![A-Za-z0-9])AIza[0-9A-Za-z_-]{35}/],
  ['hard-coded credential', /(?:api|secret|token|password)\s*[:=]\s*['"][^'"]{8,}/i, true],
];
const SECRET_FILES = [/^\.env(?!.*\.(?:example|sample|template)$)/i, /\.pem$/i, /\.key$/i, /^id_rsa/i, /\.p12$/i, /\.pfx$/i];

const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}(?![A-Za-z0-9-])/g;
const PHONE_RE = /\b(?:phone|tel|telephone|mobile|cell|fax)\b\s*(?:no\.?|number|#)?\s*[:=]?\s*(\+?\d[\d\s().-]{7,}\d)/i;
const NATID_RE = /\b(?:ssn|social security|passport|national id|identity card|id card|tax id|cccd|cmnd)\b\s*(?:no\.?|number|#)?\s*[:=]?\s*((?=[A-Z0-9 -]*\d)[A-Z0-9][A-Z0-9 -]{6,})/i;

export function mask(value) {
  const v = String(value);
  return v.length <= 4 ? '***' : `${v.slice(0, 4)}***`;
}
function maskEmail(e) {
  const [l, d] = e.split('@');
  return `${l.slice(0, 1)}***@${d}`;
}

/** Scan one line of text; returns [{rule, message}]. */
export function scanLine(line, file) {
  const out = [];
  for (const [name, re, ci] of SECRET_PATTERNS) {
    const m = re.exec(line);
    if (m) out.push({ rule: 'secrets', message: `${name} (${mask(ci ? m[0].replace(/^[^'"]*['"]/, '') : m[0])})` });
  }
  if (!EMAIL_EXEMPT_FILES.has(file)) {
    for (const m of line.matchAll(EMAIL_RE)) {
      if (!EMAIL_ALLOWED.has(m[0].toLowerCase())) out.push({ rule: 'personal-data', message: `email address (${maskEmail(m[0])})` });
    }
  }
  let m = PHONE_RE.exec(line);
  if (m) out.push({ rule: 'personal-data', message: `phone-number-like value (${mask(m[1])})` });
  m = NATID_RE.exec(line);
  if (m) out.push({ rule: 'personal-data', message: `national-ID-like value (${mask(m[1].trim())})` });
  return out;
}

export function scanName(path) {
  const b = basename(path);
  return SECRET_FILES.some((re) => re.test(b)) ? [{ rule: 'secrets', message: `secret-like file name (${b})` }] : [];
}

function emailAllowedInMeta(e) {
  const l = e.toLowerCase();
  const at = String.fromCharCode(64); // keeps this file free of address-like literals
  return EMAIL_ALLOWED.has(l) || l.endsWith(`${at}users.noreply.github.com`) || l === `noreply${at}github.com`;
}

function git(root, args, opts = {}) {
  return execFileSync('git', args, { cwd: root, maxBuffer: 1 << 30, encoding: opts.buffer ? 'buffer' : 'utf8' });
}

function checkTree(root, add) {
  const entries = git(root, ['ls-files', '-s', '-z']).split('\0').filter(Boolean).map((e) => {
    const tab = e.indexOf('\t');
    return { mode: e.slice(0, 6), path: e.slice(tab + 1) };
  });
  for (const { mode, path } of entries) {
    for (const f of scanName(path)) add(path, 0, f.rule, f.message);
    if (mode === '120000') { add(path, 0, 'files', 'symlink'); continue; }
    if (mode === '160000') continue;
    if (mode === '100755' && !EXEC_ALLOWED.has(path)) add(path, 0, 'files', 'executable bit set');
    const full = join(root, path);
    if (!existsSync(full)) continue;
    const size = statSync(full).size;
    if (size > MAX_BYTES) add(path, 0, 'files', `file larger than 1 MB (${size} bytes)`);
    if (basename(path).startsWith('LICENSE') && readFileSync(full, 'utf8').trim() === '') add(path, 0, 'licences', 'empty licence file');
    const buf = readFileSync(full);
    const isImage = IMAGE_EXT.has(extname(path).toLowerCase());
    const binary = buf.subarray(0, 8000).includes(0);
    if (binary) {
      if (!isImage) add(path, 0, 'files', 'binary file (only images are allowed)');
      continue;
    }
    if (size > MAX_BYTES) continue;
    buf.toString('utf8').split(/\r?\n/).forEach((line, i) => {
      for (const f of scanLine(line, path)) add(path, i + 1, f.rule, f.message);
    });
  }
  // licences: each top-level folder with a LICENSE* file is named in the README "Licences" section
  const dirs = new Set(entries.map((e) => e.path).filter((p) => p.includes('/') && basename(p).startsWith('LICENSE') && p.split('/').length === 2).map((p) => p.split('/')[0]));
  if (dirs.size) {
    let section = '';
    const readme = join(root, 'README.md');
    if (existsSync(readme)) {
      const text = readFileSync(readme, 'utf8');
      const m = /^##\s+Licences\s*$/im.exec(text);
      if (m) section = text.slice(m.index + m[0].length).split(/^##\s/m)[0];
    }
    for (const d of dirs) if (!section.includes(`${d}/`)) add('README.md', 0, 'licences', `folder "${d}/" has a LICENSE but is not named in the "Licences" table`);
  }
}

function checkRange(root, range, add) {
  let [a, b] = range.split('..');
  if (!b) throw new Error('--range needs <a>..<b>');
  const rev = /^0+$/.test(a) ? [b] : [`${a}..${b}`];
  const log = git(root, ['log', '-p', '-U0', '--no-color', '--no-ext-diff', '--format=%x01%H%x02%ae%x02%ce', ...rev]);
  let sha = '', file = '', lineNo = 0, binarySeen = false;
  for (const raw of log.split('\n')) {
    if (raw.startsWith('\x01')) {
      const [h, ae, ce] = raw.slice(1).split('\x02');
      sha = h.slice(0, 7); file = '';
      for (const [who, e] of [['author', ae], ['committer', ce]]) {
        if (e && !emailAllowedInMeta(e)) add(`commit ${sha}`, 0, 'personal-data', `${who} email (${maskEmail(e)})`);
      }
    } else if (raw.startsWith('diff --git ')) {
      file = ''; binarySeen = false;
    } else if (raw.startsWith('+++ ')) {
      file = raw.slice(4).replace(/^b\//, '');
      if (file !== '/dev/null') for (const f of scanName(file)) add(`${file} [${sha}]`, 0, f.rule, f.message);
    } else if (raw.startsWith('@@')) {
      const m = /\+(\d+)/.exec(raw);
      lineNo = m ? Number(m[1]) : 0;
    } else if (raw.startsWith('+') && file && file !== '/dev/null') {
      for (const f of scanLine(raw.slice(1), file)) add(`${file} [${sha}]`, lineNo, f.rule, f.message);
      lineNo++;
    }
  }
}

export function run(argv) {
  let root = process.cwd(), range = '';
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--range') range = argv[++i];
    else if (argv[i] === '--root') root = argv[++i];
    else throw new Error(`unknown argument ${argv[i]}`);
  }
  const seen = new Set(), findings = [];
  const add = (file, line, rule, message) => {
    const s = `${file}:${line} ${rule}: ${message}`;
    if (!seen.has(s)) { seen.add(s); findings.push(s); }
  };
  checkTree(root, add);
  if (range) checkRange(root, range, add);
  return findings;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    const findings = run(process.argv.slice(2));
    for (const f of findings) console.log(f);
    console.log(findings.length ? `\n${findings.length} finding(s).` : 'check: clean');
    process.exit(findings.length ? 1 : 0);
  } catch (e) {
    console.error(`check: ${e.message}`);
    process.exit(2);
  }
}
