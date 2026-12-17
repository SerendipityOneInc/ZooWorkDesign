import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deliveryVersions, validateDelivery, currentSource, assertCurrentSource, pagesRoot, customSite, officialSite, pagesTarget, validatePageTarget, promotionTags, safeArchive, superseded } from './delivery-model.mjs';

const bases = { design: '2.2.0', chat: '0.1.0-alpha.1' };
const context = { event: 'pull_request', pullRequest: 7, runId: 123456, runNumber: 17, runAttempt: 1, headCommit: 'a'.repeat(40) };
const run = { id: 123456, workflow_id: 42, status: 'completed', conclusion: 'success', event: 'pull_request', head_sha: context.headCommit, head_branch: 'feature', head_repository: { full_name: 'owner/source' } };
const pr = { number: 7, base: { ref: 'main' }, state: 'open', head: { sha: context.headCommit, repo: { full_name: 'owner/source' } } };

test('PR deliveries use unique preview versions without moving stable channels', () => {
  assert.deepEqual(deliveryVersions(bases, context), { design: '2.2.0-pr.7.123456.1', chat: '0.1.0-alpha.1.pr.7.123456.1', designTag: 'preview', chatTag: 'preview' });
  assert.notEqual(deliveryVersions(bases, { ...context, runAttempt: 2 }).design, deliveryVersions(bases, context).design);
});
test('main versions advance with CI sequence and remain identical on a retry', () => {
  const main = { ...context, event: 'push', pullRequest: null };
  const versions = deliveryVersions(bases, main);
  assert.deepEqual(versions, { design: '2.2.17', chat: '0.1.0-alpha.18', designTag: 'latest', chatTag: 'next' });
  assert.deepEqual(deliveryVersions(bases, { ...main, runAttempt: 2 }), versions);
  assert.notEqual(deliveryVersions(bases, { ...main, runNumber: 18 }).design, versions.design);
});
test('version inputs reject unsupported channels and invalid numeric identifiers', () => {
  for (const patch of [{ runId: '1;echo unsafe' }, { runAttempt: 0 }, { pullRequest: null }, { event: 'pull_request_target' }]) {
    assert.throws(() => deliveryVersions(bases, { ...context, ...patch }));
  }
  for (const chat of ['1.0.0-rc.1', '1.0.0-alpha', '01.0.0']) {
    assert.throws(() => deliveryVersions({ ...bases, chat }, context));
  }
});
test('stable Chat keeps PR builds on preview and advances main patch versions on latest', () => {
  const stable = { design: '3.0.0', chat: '1.0.0' };
  assert.deepEqual(deliveryVersions(stable, context), {
    design: '3.0.0-pr.7.123456.1', chat: '1.0.0-pr.7.123456.1', designTag: 'preview', chatTag: 'preview',
  });
  const main = { ...context, event: 'push', pullRequest: null };
  const versions = deliveryVersions(stable, main);
  assert.deepEqual(versions, { design: '3.0.17', chat: '1.0.17', designTag: 'latest', chatTag: 'latest' });
  assert.deepEqual(deliveryVersions(stable, { ...main, runAttempt: 2 }), versions);
  assert.equal(deliveryVersions(stable, { ...main, runNumber: 18 }).chat, '1.0.18');
  assert.throws(() => deliveryVersions({ ...stable, chat: '1.0.9007199254740991' }, main));
});
test('stable Chat delivery must preserve its exact verified version and latest channel', () => {
  const source = { ...context, event: 'push', pullRequest: null };
  const delivery = { ...source, sourceCommit: source.headCommit, baseVersions: { design: '3.0.0', chat: '1.0.0' } };
  delivery.versions = deliveryVersions(delivery.baseVersions, source);
  const packages = [
    { name: '@zoowork/design-system', version: delivery.versions.design, tag: 'latest' },
    { name: '@zoowork/chat-ui', version: delivery.versions.chat, tag: 'latest' },
  ];
  const page = { ...pagesTarget(source), version: packages[0].version, chatUiVersion: packages[1].version, sourceCommit: delivery.sourceCommit, delivery };
  validateDelivery({ delivery, source, packages, page });
  assert.throws(() => validateDelivery({ delivery, source, packages: [packages[0], { ...packages[1], tag: 'next' }], page }));
  assert.throws(() => validateDelivery({ delivery, source, packages, page: { ...page, chatUiVersion: '0.1.0-alpha.18' } }));
});
test('only successful current internal PRs and current main are publishable', () => {
  const args = { run, pr, workflowId: 42, repository: 'owner/source', mainSha: 'b'.repeat(40) };
  assert.equal(currentSource(args), true);
  for (const patch of [{ base: { ref: 'feature' } }, { state: 'closed' }, { head: { ...pr.head, sha: 'c'.repeat(40) } }, { head: { ...pr.head, repo: { full_name: 'other/fork' } } }]) {
    assert.equal(currentSource({ ...args, pr: { ...pr, ...patch } }), false);
  }
  for (const patch of [{ conclusion: 'failure' }, { status: 'in_progress' }, { workflow_id: 999 }, { head_repository: { full_name: 'other/fork' } }]) {
    assert.equal(currentSource({ ...args, run: { ...run, ...patch } }), false);
  }
  assert.equal(currentSource({ ...args, run: { ...run, event: 'push', head_branch: 'main' }, mainSha: run.head_sha }), true);
  assert.equal(currentSource({ ...args, run: { ...run, event: 'push', head_branch: 'main' } }), false);
});
test('npm and webpage must match the verified run, attempt, source and version pair', () => {
  const delivery = { ...context, sourceCommit: 'b'.repeat(40), baseVersions: bases, versions: deliveryVersions(bases, context) };
  const source = { ...context, sourceCommit: delivery.sourceCommit };
  const packages = [
    { name: '@zoowork/design-system', version: delivery.versions.design, tag: 'preview' },
    { name: '@zoowork/chat-ui', version: delivery.versions.chat, tag: 'preview' },
  ];
  const page = { ...pagesTarget(source), version: packages[0].version, chatUiVersion: packages[1].version, sourceCommit: delivery.sourceCommit, delivery };
  validateDelivery({ delivery, source, packages, page });
  assert.throws(() => validateDelivery({ delivery, source: { ...source, runAttempt: 2 }, packages, page }));
  assert.throws(() => validateDelivery({ delivery, source: { ...source, headCommit: 'c'.repeat(40) }, packages, page }));
  assert.throws(() => validateDelivery({ delivery, source, packages, page: { ...page, version: '2.1.0' } }));
  assert.throws(() => validateDelivery({ delivery, source, packages: [{ ...packages[0], tag: 'latest' }, packages[1]], page }));
});
test('each PR has its own URL, version history and preview tags', () => {
  const main = { ...context, event: 'push', pullRequest: null };
  assert.equal(pagesTarget(main).basePath, '/ZooWorkDesign/');
  assert.equal(pagesTarget(context).basePath, '/ZooWorkDesign/pr/7/');
  for (const value of [0, -1, null, '8/../', '007', '1e2']) assert.throws(() => pagesTarget({ ...context, pullRequest: value }));
  assert.throws(() => pagesTarget({ event: 'other' }));
  const newer = { ...context, runId: context.runId + 1 };
  assert.ok(superseded(newer, context));
  assert.ok(superseded({ ...context, runAttempt: 2 }, context));
  assert.ok(!superseded(newer, { ...context, pullRequest: 8 }));
  assert.ok(!superseded(newer, main));
  assert.deepEqual(promotionTags({ tag: 'preview' }, context), ['preview', 'pr-7']);
  assert.throws(() => promotionTags({ tag: 'latest' }, context));
  assert.deepEqual(promotionTags({ tag: 'latest' }, main), ['latest', 'preview']);
});
test('promotion requires the same successful source run and attempt as the verified artifact', () => {
  const state = { run: { ...run, run_number: context.runNumber, run_attempt: 1 }, pr, workflowId: 42, repository: 'owner/source' };
  assertCurrentSource(state, context);
  assert.throws(() => assertCurrentSource(state, { ...context, pullRequest: 8 }));
  assert.throws(() => assertCurrentSource({ ...state, run: { ...state.run, run_attempt: 2 } }, context));
  assert.throws(() => assertCurrentSource({ ...state, pr: { ...pr, state: 'closed' } }, context));
  assert.throws(() => assertCurrentSource({ ...state, pr: { ...pr, head: { ...pr.head, sha: 'c'.repeat(40) } } }, context));
});
test('package archives reject path traversal, credential files and links before publishing', () => {
  safeArchive(['package/package.json', 'package/dist/index.js'], ['-rw-r--r-- file', 'drwxr-xr-x directory']);
  for (const path of ['../outside', '/absolute', 'package/../../outside', 'package/.npmrc', 'package/.git/config']) assert.throws(() => safeArchive([path], []));
  assert.throws(() => safeArchive(['package/dist/link'], ['lrwxr-xr-x link']));
});

test('Pages settings choose the reviewed HTTPS domain and keep PRs under pr/N/', () => {
  const defaults = { html_url: 'http://serendipityoneinc.github.io/ZooWorkDesign/', build_type: 'workflow', cname: null };
  assert.equal(pagesRoot(defaults), officialSite);
  const custom = { ...defaults, html_url: 'http://design.zoowork.ai', cname: 'design.zoowork.ai' };
  const root = pagesRoot(custom);
  assert.equal(root, customSite);
  assert.deepEqual(pagesTarget({ event: 'push' }, root), { site: 'https://design.zoowork.ai/', basePath: '/' });
  assert.deepEqual(pagesTarget(context, root), { site: 'https://design.zoowork.ai/pr/7/', basePath: '/pr/7/' });
  for (const host of [root, officialSite]) validatePageTarget(pagesTarget(context, host), context);
  for (const invalidRoot of ['https://design.zoowork.ai.example/', officialSite + 'extra/', 'https://example.com/?url=' + customSite]) {
    assert.throws(() => pagesTarget(context, invalidRoot), /Unexpected Pages root/);
    assert.throws(() => validatePageTarget({ site: invalidRoot + 'pr/7/', basePath: '/pr/7/' }, context));
  }
  assert.throws(() => validatePageTarget({ site: root, basePath: '/' }, context));
  assert.throws(() => validatePageTarget({ site: root + 'pr/7/', basePath: '/ZooWorkDesign/pr/7/' }, context));
  for (const invalid of [{ cname: 'untrusted.example' }, { html_url: 'https://design.zoowork.ai.example/' }, { html_url: customSite + 'other/' }, { build_type: 'legacy' }]) {
    assert.throws(() => pagesRoot({ ...custom, ...invalid }));
  }
});
