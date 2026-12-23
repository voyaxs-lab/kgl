#!/usr/bin/env node
// Asks a registry for a publishing token and throws it away: a rehearsal proves the right to publish and publishes nothing.
// Usage (publish.yml, after npm ci here): node scripts/publish/login.mjs <marketplace|open-vsx>
// Neither tool has a command for this. It calls the function that `vsce publish --oidc` and `ovsx publish --trusted-publishing`
// call themselves, from inside the pinned packages: look at both paths when a version in package.json changes.
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { NAME, PUBLISHER } from './release.mjs';

const require = createRequire(import.meta.url);

export const LOGINS = {
  marketplace: {
    title: 'The Visual Studio Marketplace',
    token: (options) => require('@vscode/vsce/out/oidc.js').getOIDCCredential(PUBLISHER, options),
  },
  'open-vsx': {
    title: 'Open VSX',
    token: (options) => {
      const { Registry } = require('ovsx/lib/registry.js');
      return require('ovsx/lib/trusted-publishing.js').getTrustedPublishingToken(new Registry(options), PUBLISHER, NAME, {});
    },
  },
};

/** Resolves when the registry gives this run a token. The token is never returned or printed. */
export async function checkLogin(registry, { logins = LOGINS, log = console.log, options } = {}) {
  const login = logins[registry];
  if (!login) throw new Error(`unknown registry ${registry}`);
  if (!(await login.token(options))) throw new Error(`${login.title} gave no publishing token`);
  log(`${login.title} lets this run publish ${PUBLISHER}.${NAME}. Nothing was published.`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  checkLogin(process.argv[2]).catch((e) => { console.error(`login check: ${e.message}`); process.exitCode = 1; });
}
