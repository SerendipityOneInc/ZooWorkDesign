import assert from 'node:assert/strict';
import { test } from 'node:test';
import { serveDesign } from '../deploy/website/worker.mjs';
import { officialSite } from './delivery-model.mjs';

const host = 'https://zoowork.ai/ZooWorkDesign';
test('short links serve the main index without redirects or forwarding identity', async () => {
  for (const path of ['', '/', '/components', '/get-started', '/components/?lang=en#purpose', '/?view=patterns']) {
    const request = new Request(host + path, { headers: { Cookie: 'test', Authorization: 'test' } });
    const response = await serveDesign(request, async (url, options) => {
      assert.equal(url, officialSite);
      assert.deepEqual(options, { method: 'GET', redirect: 'manual' });
      return new Response('main', { headers: { 'Set-Cookie': 'example=value' } });
    });
    assert.equal(await response.text(), 'main');
    assert.ok(!response.headers.has('set-cookie'));
  }
});

test('the public host exposes only official static paths and never follows redirects', async () => {
  for (const path of ['/pr/12/', '/pr/state.json', '/api/', 'Other', '/assets/%252e%252e/pr/', '/assets/a%2f..%2fpr/1']) {
    const result = await serveDesign(new Request(host + path), () => assert.fail('unexpected upstream'));
    assert.ok([403, 404].includes(result.status));
  }
  assert.equal((await serveDesign(new Request(host, { method: 'POST' }))).status, 405);
  const result = await serveDesign(new Request(host + '/assets/app.js?id=1'), async url => {
    assert.equal(url, officialSite + 'assets/app.js');
    return Response.redirect('https://example.com/');
  });
  assert.equal(result.status, 502);
});
