import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createRequire } from 'node:module';
import { composePages, validatePublisher } from './pages-site.mjs';
import { pagesTarget } from './delivery-model.mjs';

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'pages-split-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const dir = join(root, 'site');
  const file = path => join(dir, path);
  const stamp = { run: '456', attempt: '1' };
  const closed = new Set();
  const readPull = name => ({ number: Number(name), state: closed.has(name) ? 'closed' : 'open' });
  const cleanup = (read = readPull) => composePages({ dir, stamp, cleanup: true, readPull: read });
  const deploy = (pullRequest, runId, alter) => {
    const source = { event: pullRequest ? 'pull_request' : 'push', pullRequest, runId, runAttempt: 1, headCommit: 'a'.repeat(40) };
    const candidate = join(root, 'build-' + runId);
    mkdirSync(join(candidate, 'assets'), { recursive: true });
    writeFileSync(join(candidate, '.nojekyll'), '');
    writeFileSync(join(candidate, 'index.html'), 'build-' + runId);
    writeFileSync(join(candidate, 'assets', runId + '.js'), 'asset');
    const page = { ...pagesTarget(source), delivery: source, sourceCommit: source.headCommit };
    alter?.(page, candidate);
    writeFileSync(join(candidate, 'preview-version.json'), JSON.stringify(page));
    return composePages({ dir, stamp, candidate, source, readPull });
  };
  return { deploy, cleanup, closed, file, read: path => readFileSync(file(path), 'utf8') };
}

test('main and two PRs survive updates and targeted cleanup in any run order', t => {
  const { deploy, cleanup, closed, file, read } = fixture(t);
  assert.equal(cleanup(), false);
  assert.throws(() => deploy(51, 1), /main/);
  deploy(null, 2);
  const main = read('preview-version.json');
  deploy(51, 4);
  deploy(52, 5);
  deploy(51, 6);
  assert.equal(read('pr/51/index.html'), 'build-6');
  assert.ok(!existsSync(file('pr/51/assets/4.js')));
  assert.equal(read('preview-version.json'), main);
  assert.equal(read('index.html'), 'build-2');
  assert.throws(() => deploy(51, 3), /Stale/);
  deploy(null, 3);
  assert.equal(read('index.html'), 'build-3');
  assert.ok(!existsSync(file('assets/2.js')));
  assert.equal(read('pr/51/index.html'), 'build-6');
  assert.equal(cleanup(), false);
  closed.add('51');
  assert.equal(cleanup(), true);
  assert.equal(cleanup(), false);
  assert.ok(!existsSync(file('pr/51')));
  assert.equal(read('pr/52/index.html'), 'build-5');
  assert.equal(read('index.html'), 'build-3');
});

test('untrusted artifacts cannot select a different PR, the site root, or write snapshot state', t => {
  const { deploy, read } = fixture(t);
  deploy(null, 10);
  assert.throws(() => deploy(12, 11, page => { page.basePath = '/ZooWorkDesign/'; }));
  assert.throws(() => deploy(12, 12, page => { page.site = pagesTarget({ event: 'pull_request', pullRequest: 14 }).site; }));
  assert.throws(() => deploy(12, 13, (_, path) => mkdirSync(join(path, 'pr'))), /Unexpected/);
  assert.throws(() => deploy('../', 14));
  assert.equal(read('index.html'), 'build-10');
});

test('reopened PRs survive, a missed close is reconciled on main, and bad API data cannot remove files', t => {
  const { deploy, closed, cleanup, file, read } = fixture(t);
  deploy(null, 10);
  deploy(8, 11);
  deploy(9, 12);
  closed.add('8');
  closed.add('9');
  closed.delete('9');
  assert.throws(() => cleanup(() => ({ number: 123, state: 'closed' })));
  assert.equal(read('pr/8/index.html'), 'build-11');
  deploy(null, 13);
  assert.ok(!existsSync(file('pr/8')));
  assert.equal(read('pr/9/index.html'), 'build-12');
  assert.equal(read('index.html'), 'build-13');
});

test('only main publishers can provide the previous snapshot', () => {
  const stamp = { run: '10', attempt: '1' };
  const run = { id: 10, repository: { full_name: 'SerendipityOneInc/ZooWorkDesign' }, head_branch: 'main', event: 'workflow_run', path: '.github/workflows/publish-website.yml' };
  validatePublisher(run, stamp);
  for (const patch of [{ head_branch: 'other' }, { event: 'pull_request' }, { id: 11 }, { path: '.github/workflows/verify-pr.yml' }]) {
    assert.throws(() => validatePublisher({ ...run, ...patch }, stamp));
  }
});

test('PR verification runs read-only and only reviewed publishers deploy the composed tree', () => {
  const { parse } = createRequire(new URL('../web/package.json', import.meta.url))('yaml');
  const workflow = path => parse(readFileSync(new URL('../.github/' + path + '.yml', import.meta.url), 'utf8'));
  const pr = workflow('workflows/verify-pr');
  const website = workflow('workflows/publish-website');
  const npm = workflow('workflows/publish-npm');
  assert.equal(workflow('workflows/verify').on.pull_request, undefined);
  assert.deepEqual(pr.permissions, { contents: 'read' });
  assert.equal(pr.jobs.preview.uses, './.github/workflows/verify.yml');
  assert.ok(npm.on.workflow_run.workflows.includes(pr.name));
  const close = workflow('workflows/close-preview');
  assert.equal(website.on.pull_request_target, undefined);
  assert.deepEqual(close.on, { pull_request: { types: ['closed'], branches: ['main'] } });
  assert.deepEqual(close.permissions, {});
  assert.equal(close.jobs.notify.steps.length, 1);
  assert.match(close.jobs.notify.steps[0].run, /^echo '[a-zA-Z ]+'$/);
  assert.ok(website.on.workflow_run.workflows.includes(close.name));
  const cleanup = website.jobs.cleanup;
  assert.match(cleanup.if, /workflow_run.name == 'PR preview closed'/);
  assert.match(cleanup.if, /workflow_run.head_repository.full_name == github.repository/);
  assert.equal(cleanup.env.CLEANUP_PREVIEWS, 'true');
  for (const job of [website.jobs.cleanup, website.jobs.website, npm.jobs.deliver]) {
    assert.equal(job.steps[0].with.ref, '$' + '{{ github.event.repository.default_branch }}');
    assert.ok(job.steps.some(step => step.uses === './.github/actions/deploy-site'));
    assert.ok(!job.steps.some(step => step.uses?.startsWith('actions/deploy-pages')));
  }
  const action = workflow('actions/deploy-site/action');
  assert.equal(action.runs.steps.find(step => step.uses?.startsWith('actions/upload-pages-artifact')).with.path, '.delivery/pages');
});
