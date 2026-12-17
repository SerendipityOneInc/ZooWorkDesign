import { pagesTarget } from './delivery-model.mjs';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const web = resolve(root, 'web');
const deliveryPath = resolve(root, 'artifacts/delivery.json');
const delivery = existsSync(deliveryPath) ? JSON.parse(readFileSync(deliveryPath, 'utf8')) : null;
const { basePath, site } = pagesTarget(delivery ?? { event: 'push' });
const sourceCommit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
const packageVersion = name => JSON.parse(readFileSync(resolve(web, `packages/${name}/package.json`), 'utf8')).version;

execFileSync('pnpm', ['--filter', '@zoowork/preview', 'exec', 'vite', 'build', '--base', basePath], {
  cwd: web,
  stdio: 'inherit',
});
const dist = resolve(web, 'apps/preview/dist');
writeFileSync(resolve(dist, '.nojekyll'), '');
if (delivery?.event === 'pull_request') {
  const index = resolve(dist, 'index.html');
  writeFileSync(index, readFileSync(index, 'utf8').replace('<head>', '<head><meta name="robots" content="noindex,nofollow">'));
}
writeFileSync(resolve(dist, 'preview-version.json'), `${JSON.stringify({
  version: packageVersion('design-system'),
  chatUiVersion: packageVersion('chat-ui'),
  sourceCommit,
  site,
  basePath,
  ...(delivery ? { delivery } : {}),
}, null, 2)}\n`);
console.log(`Pages preview prepared for ${site} (source ${sourceCommit})`);
