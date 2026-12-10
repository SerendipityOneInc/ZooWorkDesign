import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { classifyVersionLookup, integrity, registry, releaseTag, validatePackage } from './release-utils.mjs';

const artifacts = fileURLToPath(new URL('../artifacts/', import.meta.url));
const { packages } = JSON.parse(readFileSync(resolve(artifacts, 'release.json'), 'utf8'));
const dryRun = !process.argv.includes('--execute');
const stagingTag = process.argv.find(arg => arg.startsWith('--staging-tag='))?.slice('--staging-tag='.length);
if (stagingTag && !/^delivery-\d+-\d+$/.test(stagingTag)) throw new Error('Invalid staging tag');
if (packages.length !== 2 || packages[0].name !== '@zoowork/design-system' || packages[1].name !== '@zoowork/chat-ui') throw new Error('Invalid release order');
for (const item of packages) {
  if (basename(item.file) !== item.file) throw new Error('Invalid artifact filename');
  const file = resolve(artifacts, item.file);
  if (integrity(readFileSync(file)) !== item.integrity) throw new Error('Artifact checksum mismatch');
  const pkg = JSON.parse(execFileSync('tar', ['-xOf', file, 'package/package.json'], { encoding: 'utf8' }));
  validatePackage(pkg);
  if (pkg.name !== item.name || pkg.version !== item.version || item.tag !== releaseTag(pkg.version)) throw new Error('Artifact metadata mismatch');
  if (pkg.name === '@zoowork/chat-ui' && pkg.dependencies['@zoowork/design-system'] !== packages[0].version) throw new Error('Chat UI dependency does not match this release');
}
if (dryRun) {
  for (const item of packages) console.log(`[dry-run] ${item.name}@${item.version} → ${registry} (public, ${item.tag})`);
} else {
  // npm Trusted Publishing: credentials come from the GitHub OIDC token at publish time.
  // Never accept a long-lived token here; both packages are public, so lookups are anonymous.
  if (process.env.NODE_AUTH_TOKEN || process.env.NPM_TOKEN) throw new Error('Long-lived npm tokens are not allowed; publish through npm Trusted Publishing (OIDC).');
  if (!process.env.ACTIONS_ID_TOKEN_REQUEST_URL) throw new Error('npm Trusted Publishing requires GitHub Actions with id-token: write.');
  for (const item of packages) {
    const lookup = spawnSync('pnpm', ['view', `${item.name}@${item.version}`, '--json', '--registry', registry], { encoding: 'utf8' });
    if (classifyVersionLookup(lookup, item.integrity) === 'identical') {
      console.log(`Already published with identical integrity: ${item.name}@${item.version}`);
      continue;
    }
    execFileSync('npm', ['publish', resolve(artifacts, item.file), '--access', 'public', '--tag', stagingTag ?? item.tag, '--registry', registry, '--provenance', '--ignore-scripts'], { stdio: 'inherit' });
  }
}
