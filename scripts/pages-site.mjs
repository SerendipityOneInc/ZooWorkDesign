import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { appendFileSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { isDeepStrictEqual } from 'node:util';
import { pagesRoot, superseded, validatePageTarget } from './delivery-model.mjs';
import { allowedStatic, inspectStatic } from './static-preview.mjs';

const repository = 'SerendipityOneInc/ZooWorkDesign';
const output = '.delivery/pages';
const marker = 'pr/state.json';
const metadata = 'preview-version.json';
const json = file => JSON.parse(readFileSync(file, 'utf8'));
const gh = (...args) => execFileSync('gh', args, { encoding: 'utf8' });
const api = path => JSON.parse(gh('api', 'repos/' + repository + '/' + path));

function checkBuild(dir, source) {
  assert.ok(existsSync(join(dir, 'index.html')) && existsSync(join(dir, '.nojekyll')));
  const page = json(join(dir, metadata));
  validatePageTarget(page, source);
  for (const key of ['event', 'pullRequest', 'runId', 'runAttempt', 'headCommit']) {
    assert.equal(page.delivery[key], source[key]);
  }
  if (source.event === 'push') assert.equal(page.sourceCommit, source.headCommit);
  return page;
}

function checkSnapshot(dir) {
  inspectStatic(dir, false);
  for (const file of readdirSync(dir)) assert.ok(file === 'pr' || allowedStatic.includes(file));
  const root = json(join(dir, metadata)).delivery;
  assert.equal(root.event, 'push', 'A preview cannot bootstrap the official website');
  checkBuild(dir, root);
  for (const name of readdirSync(join(dir, 'pr'))) {
    if (name === 'state.json') continue;
    assert.match(name, /^[1-9]\d*$/);
    const path = join(dir, 'pr', name);
    const source = json(join(path, metadata)).delivery;
    assert.equal(source.event, 'pull_request');
    assert.equal(String(source.pullRequest), name);
    checkBuild(path, source);
    inspectStatic(path);
  }
}

// A Pages deployment replaces the entire tree. Only the reviewed publisher owns pr/.
export function composePages({ dir, candidate, source, cleanup = false, readPull, stamp }) {
  const restored = existsSync(join(dir, marker));
  if (restored) checkSnapshot(dir);
  else assert.ok(!existsSync(dir) || !readdirSync(dir).length, 'Incomplete snapshot');
  const previews = join(dir, 'pr');
  // A closed PR may be reopened while this run waits. Only trust live GitHub
  // state for numeric directories already checked in the publisher snapshot.
  if (cleanup && !restored) return false;
  if (restored && (cleanup || source.event === 'push')) {
    const closed = readdirSync(previews).filter(name => {
      if (name === 'state.json') return false;
      const pr = readPull(name);
      assert.equal(pr.number, Number(name));
      return pr.state === 'closed';
    });
    if (cleanup && !closed.length) return false;
    for (const name of closed) rmSync(join(previews, name), { recursive: true });
  }
  if (!cleanup) {
    inspectStatic(candidate);
    const page = checkBuild(candidate, source);
    const main = source.event === 'push';
    assert.ok(main || restored, 'Deploy verified main before any PR');
    const target = main ? dir : join(previews, String(source.pullRequest));
    const previous = join(target, metadata);
    if (existsSync(previous)) assert.ok(!superseded(json(previous).delivery, source), 'Stale build');
    mkdirSync(previews, { recursive: true });
    if (main) {
      for (const file of allowedStatic) rmSync(join(dir, file), { recursive: true, force: true });
    } else {
      rmSync(target, { recursive: true, force: true });
    }
    cpSync(candidate, target, { recursive: true });
    if (main) writeFileSync(previous, JSON.stringify({ ...page, previewLayout: 1 }, null, 2) + '\n');
  }
  writeFileSync(join(dir, marker), JSON.stringify(stamp) + '\n');
  return true;
}

async function live(site, path) {
  const response = await fetch(new URL(path + '?check=' + Date.now(), site), { cache: 'no-store', redirect: 'error' });
  if (response.status === 404) return null;
  assert.ok(response.ok, 'Cannot check live Pages state: ' + response.status);
  return response.json();
}

export function validatePublisher(run, stamp) {
  assert.match(stamp.run, /^[1-9]\d*$/);
  assert.match(stamp.attempt, /^[1-9]\d*$/);
  assert.equal(String(run.id), stamp.run);
  assert.equal(run.repository.full_name, repository);
  assert.equal(run.head_branch, 'main');
  assert.ok(['workflow_run', 'workflow_dispatch'].includes(run.event));
  assert.match(run.path, /^\.github\/workflows\/publish-(website|npm)\.yml$/);
}

async function prepare(stamp, site) {
  const cleanup = process.env.CLEANUP_PREVIEWS === 'true';
  const source = cleanup ? null : json('.delivery/source.json');
  if (source) assert.equal(site, source.siteRoot, 'Pages domain changed while preparing deployment');
  const [previous, root] = await Promise.all([live(site, marker), live(site, metadata)]);
  if (previous) {
    assert.match(previous.run, /^[1-9]\d*$/);
    const run = api('actions/runs/' + previous.run);
    validatePublisher(run, previous);
    const name = 'pages-snapshot-' + previous.attempt;
    const artifacts = api('actions/runs/' + previous.run + '/artifacts?name=' + name);
    const snapshot = artifacts.artifacts.find(item => item.name === name && !item.expired);
    if (snapshot) {
      gh('run', 'download', previous.run, '--repo', repository, '--name', name, '--dir', output);
      assert.deepEqual(json(join(output, marker)), previous);
      assert.deepEqual(json(join(output, metadata)), root, 'Snapshot must match live main');
    } else {
      assert.equal(source?.event, 'push', 'Snapshot expired. Rebuild the current main before previewing PRs.');
      console.warn('Rebuilding the main site after snapshot expiry. Re-run Verify on open PRs.');
    }
  } else {
    assert.ok(!root?.previewLayout, 'Cannot read the existing site snapshot marker');
  }
  return composePages({
    dir: output, candidate: 'preview-output', source, cleanup, stamp,
    readPull: number => api('pulls/' + number),
  });
}

async function verify(stamp, site) {
  const root = json(join(output, metadata));
  for (let i = 0; i < 30; i++) {
    const [deployed, homepage] = await Promise.all([live(site, marker), live(site, metadata)]);
    if (isDeepStrictEqual(deployed, stamp) && isDeepStrictEqual(homepage, root)) return;
    await delay(10000);
  }
  throw new Error('Pages did not serve the expected deployment and main version');
}

if (import.meta.main) {
  const site = pagesRoot(api('pages'));
  const stamp = { run: process.env.GITHUB_RUN_ID, attempt: process.env.GITHUB_RUN_ATTEMPT };
  if (process.argv[2] === 'prepare') appendFileSync(process.env.GITHUB_OUTPUT, 'deploy=' + await prepare(stamp, site) + '\n');
  else {
    assert.equal(process.argv[2], 'verify');
    await verify(stamp, site);
  }
}
