import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { websitePlan, matchesWebsitePreview, deliveryVersions } from './delivery-model.mjs';

const require = createRequire(new URL('../web/package.json', import.meta.url));
const { parse } = require('yaml');
const delivery = {
  event: 'push', pullRequest: null, runId: 100, runNumber: 5, runAttempt: 1,
  headCommit: 'a'.repeat(40), sourceCommit: 'a'.repeat(40),
};
const versions = deliveryVersions({ design: '3.0.0', chat: '1.0.0' }, delivery);
const packages = [{ name: '@zoowork/design-system', version: versions.design }, { name: '@zoowork/chat-ui', version: versions.chat }];
const page = { version: versions.design, chatUiVersion: versions.chat, sourceCommit: delivery.sourceCommit, delivery, publication: 'source-preview' };

test('website can launch before npm while rejecting PR sources and preview rollbacks', () => {
  assert.equal(websitePlan(null, delivery).replacePreview, true);
  assert.equal(websitePlan(page, delivery).replacePreview, true);
  assert.equal(websitePlan({ ...page, delivery: { ...delivery, runId: 101 } }, delivery).replacePreview, false);
  assert.equal(websitePlan({ ...page, delivery: { ...delivery, runAttempt: 2 } }, delivery).replacePreview, false);
  assert.throws(() => websitePlan(null, { ...delivery, event: 'pull_request', pullRequest: 6 }));
  assert.throws(() => websitePlan(null, { ...delivery, pullRequest: 6 }));
});

test('website retry preserves npm publication evidence for the same source build', () => {
  const published = { ...page, packages };
  assert.equal(websitePlan(published, delivery).replacePreview, false);
  assert.equal(websitePlan(published, { ...delivery, runAttempt: 2 }).replacePreview, false);
  const next = { ...delivery, runId: 101, headCommit: 'b'.repeat(40), sourceCommit: 'b'.repeat(40) };
  assert.equal(websitePlan(published, next).replacePreview, true);
});

test('website verification rejects mismatched source, versions and registry claims', () => {
  assert.equal(matchesWebsitePreview(page, { delivery, packages }), true);
  for (const patch of [
    { sourceCommit: 'b'.repeat(40) }, { version: '3.0.0' }, { chatUiVersion: '1.0.0' },
    { delivery: { ...delivery, runId: 101 } }, { delivery: { ...delivery, runAttempt: 2 } },
    { delivery: { ...delivery, headCommit: 'b'.repeat(40) } },
    { delivery: { ...delivery, sourceCommit: 'b'.repeat(40) } },
    { publication: 'npm' }, { publication: undefined }, { packages },
  ]) assert.equal(matchesWebsitePreview({ ...page, ...patch }, { delivery, packages }), false);
  assert.equal(matchesWebsitePreview(null, { delivery, packages }), false);
});

test('npm workflow publishes through Trusted Publishing without long-lived tokens', () => {
  const npm = parse(readFileSync(new URL('../.github/workflows/publish-npm.yml', import.meta.url), 'utf8'));
  assert.equal(npm.permissions['id-token'], 'write');
  // The npm trusted publisher is bound to this workflow file and environment.
  assert.equal(npm.jobs.deliver.environment.name, 'github-pages');
  assert.doesNotMatch(JSON.stringify(npm), /secrets\.|NODE_AUTH_TOKEN|NPM_TOKEN|registry-url|provenance=false/);
  assert.ok(npm.jobs.deliver.steps.some(s => /npm install -g npm@11\.(2[1-9]|[3-9]\d)\./.test(s.run ?? '')));
});

test('website workflow has no npm credentials and serializes with package delivery', () => {
  const readWorkflow = name => parse(readFileSync(new URL(`../.github/workflows/${name}.yml`, import.meta.url), 'utf8'));
  const website = readWorkflow('publish-website');
  const npm = readWorkflow('publish-npm');
  assert.match(website.jobs.website.if, /workflow_run.head_branch == 'main'/);
  assert.match(website.jobs.website.if, /workflow_run.event == 'push'/);
  assert.match(website.jobs.website.if, /workflow_run.name == 'Verify packages and preview'/);
  assert.equal(website.concurrency.group, npm.concurrency.group);
  assert.equal(website.concurrency['cancel-in-progress'], false);
  assert.equal(website.permissions.contents, 'read');
  assert.equal(website.permissions.pages, 'write');
  assert.equal(website.permissions['id-token'], 'write');
  assert.doesNotMatch(JSON.stringify(website), /secrets\.|NODE_AUTH_TOKEN|publish-release\.mjs|deliver\.mjs (?:stage|finalize)(?:"|\s)/);
  const steps = website.jobs.website.steps;
  assert.equal(steps.find(s => s.uses?.startsWith('actions/checkout@')).with.ref, '${{ github.event.repository.default_branch }}');
  assert.equal(steps.find(s => s.uses?.startsWith('actions/checkout@')).with['persist-credentials'], false);
});
