import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtempSync, mkdirSync, copyFileSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { deliveryVersions } from './delivery-model.mjs';
import { integrity, registry } from './release-utils.mjs';

test('website CLI deploys and verifies paired artifacts without npm authentication, and rejects stale source', () => {
  const root = mkdtempSync(join(tmpdir(), 'zoowork-website-'));
  const json = (path, value) => writeFileSync(path, JSON.stringify(value));
  try {
    for (const directory of ['scripts', 'artifacts', 'preview-output', 'fixture/package']) mkdirSync(join(root, directory), { recursive: true });
    for (const name of ['deliver.mjs', 'delivery-model.mjs', 'release-utils.mjs', 'static-preview.mjs', 'registry-verification.mjs']) {
      copyFileSync(new URL(name, import.meta.url), join(root, 'scripts', name));
    }
    const repository = 'SerendipityOneInc/ZooWorkDesign';
    const source = { event: 'push', pullRequest: null, runId: 100, runNumber: 5, runAttempt: 1, headCommit: 'a'.repeat(40) };
    const baseVersions = { design: '3.0.0', chat: '1.0.0' };
    const delivery = { ...source, sourceCommit: source.headCommit, baseVersions, versions: deliveryVersions(baseVersions, source) };
    const packages = [];
    for (const [name, version] of [['@zoowork/design-system', delivery.versions.design], ['@zoowork/chat-ui', delivery.versions.chat]]) {
      const manifest = { name, version, publishConfig: { registry, access: 'public', provenance: true } };
      if (name === '@zoowork/chat-ui') manifest.dependencies = { '@zoowork/design-system': delivery.versions.design };
      json(join(root, 'fixture/package/package.json'), manifest);
      const file = `${name.replace('@', '').replace('/', '-')}-${version}.tgz`;
      execFileSync('tar', ['-czf', join(root, 'artifacts', file), '-C', join(root, 'fixture'), 'package']);
      packages.push({ name, version, tag: 'latest', file, integrity: integrity(readFileSync(join(root, 'artifacts', file))) });
    }
    json(join(root, 'artifacts/release.json'), { packages });
    json(join(root, 'artifacts/delivery.json'), delivery);
    const page = { version: delivery.versions.design, chatUiVersion: delivery.versions.chat, sourceCommit: source.headCommit, delivery, site: 'https://serendipityoneinc.github.io/ZooWorkDesign/', basePath: '/ZooWorkDesign/' };
    json(join(root, 'preview-output/preview-version.json'), page);
    writeFileSync(join(root, 'preview-output/index.html'), '<!doctype html><title>Website fixture</title>');
    writeFileSync(join(root, 'preview-output/.nojekyll'), '');
    json(join(root, 'fixture.json'), { source, baseVersions, repository });
    writeFileSync(join(root, 'mock-fetch.mjs'), `
      import { readFileSync } from 'node:fs';
      const { source, baseVersions, repository } = JSON.parse(readFileSync(new URL('fixture.json', import.meta.url)));
      globalThis.fetch = async (input, options = {}) => {
        if (options.method && options.method !== 'GET') throw new Error('Website must not write GitHub statuses or registry data');
        const url = new URL(input);
        const reply = value => new Response(JSON.stringify(value), { status: 200 });
        if (url.hostname === (process.env.TEST_DOMAIN || 'serendipityoneinc.github.io')) {
          if (!process.env.TEST_SITE_LIVE) return new Response('', { status: 404 });
          return url.pathname.endsWith('preview-version.json')
            ? reply(JSON.parse(readFileSync(new URL('preview-output/preview-version.json', import.meta.url))))
            : new Response('Website', { status: 200 });
        }
        if (url.hostname !== 'api.github.com') throw new Error('Unexpected network destination');
        const path = url.pathname;
        if (path.endsWith('/actions/runs/100')) return reply({ id: 100, run_number: 5, run_attempt: 1, workflow_id: 42, event: 'push', head_branch: 'main', head_sha: source.headCommit, head_repository: { full_name: repository }, status: 'completed', conclusion: 'success' });
        if (path.endsWith('/actions/workflows/verify.yml')) return reply({ id: 42 });
        if (path.endsWith('/git/ref/heads/main')) return reply({ object: { sha: process.env.TEST_STALE_SOURCE ? 'b'.repeat(40) : source.headCommit } });
        if (path.includes('/git/commits/')) return reply({ sha: source.headCommit, parents: [] });
        if (path.includes('/contents/web/packages/')) return reply({ content: Buffer.from(JSON.stringify({ version: path.includes('/chat-ui/') ? baseVersions.chat : baseVersions.design })).toString('base64') });
        if (path.endsWith('/pages')) return reply({
          html_url: process.env.TEST_DOMAIN ? 'https://' + process.env.TEST_DOMAIN + '/' : 'http://serendipityoneinc.github.io/ZooWorkDesign/',
          cname: process.env.TEST_DOMAIN, build_type: 'workflow',
        });
        throw new Error('Unexpected GitHub request: ' + path);
      };
    `);
    const run = (command, extra = {}) => {
      const env = { ...process.env, GH_TOKEN: 'synthetic-test-token', DELIVERY_RUN_ID: '100', GITHUB_OUTPUT: join(root, 'outputs'), GITHUB_STEP_SUMMARY: join(root, 'summary'), ...extra };
      delete env.NODE_AUTH_TOKEN;
      delete env.NPM_TOKEN;
      return spawnSync(process.execPath, ['--import', join(root, 'mock-fetch.mjs'), join(root, 'scripts/deliver.mjs'), command], { cwd: root, env, encoding: 'utf8' });
    };
    for (const command of ['website-resolve', 'website-stage']) {
      const result = run(command);
      assert.equal(result.status, 0, result.stderr);
    }
    const prepared = JSON.parse(readFileSync(join(root, 'preview-output/preview-version.json')));
    assert.equal(prepared.publication, 'source-preview');
    assert.equal(prepared.packages, undefined);
    assert.match(readFileSync(join(root, 'outputs'), 'utf8'), /replace_preview=true/);
    const verified = run('website-finalize', { TEST_SITE_LIVE: '1' });
    assert.equal(verified.status, 0, verified.stderr);
    assert.match(verified.stdout, /Source website verified/);
    assert.match(readFileSync(join(root, 'summary'), 'utf8'), /No npm packages or channels were published/);
    const stale = run('website-stage', { TEST_STALE_SOURCE: '1' });
    assert.notEqual(stale.status, 0);
    assert.match(stale.stderr, /Source changed after verification/);
    const domain = { TEST_DOMAIN: 'design.zoowork.ai' };
    assert.notEqual(run('website-stage', domain).status, 0, 'Do not switch hosts mid-run');
    for (const command of ['website-resolve', 'website-stage', 'website-finalize']) {
      const result = run(command, { ...domain, TEST_SITE_LIVE: '1' });
      assert.equal(result.status, 0, result.stderr);
    }
    const custom = JSON.parse(readFileSync(join(root, 'preview-output/preview-version.json')));
    assert.equal(custom.site, 'https://design.zoowork.ai/');
    assert.equal(custom.basePath, '/');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
