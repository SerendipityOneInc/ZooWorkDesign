import assert from 'node:assert/strict';

function positive(value) {
  assert.match(String(value), /^[1-9]\d*$/);
  assert.ok(Number.isSafeInteger(Number(value)));
  return Number(value);
}
export function deliveryVersions(bases, context) {
  const design = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.exec(bases.design);
  const chat = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-alpha\.(0|[1-9]\d*))?$/.exec(bases.chat);
  assert.ok(design && chat, 'Source versions must be stable design-system and stable or alpha.N chat-ui');
  const chatIsAlpha = chat[4] !== undefined;
  const id = positive(context.runId);
  const sequence = positive(context.runNumber);
  const attempt = positive(context.runAttempt);
  if (context.event === 'pull_request') {
    const suffix = `pr.${positive(context.pullRequest)}.${id}.${attempt}`;
    return { design: `${bases.design}-${suffix}`, chat: `${bases.chat}${chatIsAlpha ? '.' : '-'}${suffix}`, designTag: 'preview', chatTag: 'preview' };
  }
  assert.equal(context.event, 'push');
  assert.ok(!context.pullRequest);
  const patch = Number(design[3]) + sequence;
  const chatSequence = Number(chatIsAlpha ? chat[4] : chat[3]) + sequence;
  assert.ok(Number.isSafeInteger(patch) && Number.isSafeInteger(chatSequence));
  return {
    design: `${design[1]}.${design[2]}.${patch}`,
    chat: chatIsAlpha ? `${chat[1]}.${chat[2]}.${chat[3]}-alpha.${chatSequence}` : `${chat[1]}.${chat[2]}.${chatSequence}`,
    designTag: 'latest', chatTag: chatIsAlpha ? 'next' : 'latest',
  };
}

export const officialSite = 'https://serendipityoneinc.github.io/ZooWorkDesign/';

export const customSite = 'https://design.zoowork.ai/';

// Pages can report http while HTTPS enforcement is off. Always use HTTPS.
export function pagesRoot({ html_url, cname, build_type }) {
  assert.equal(build_type, 'workflow', 'Enable GitHub Actions as the Pages source');
  const url = new URL(html_url);
  assert.ok(['http:', 'https:'].includes(url.protocol));
  url.protocol = 'https:';
  const expected = cname ? customSite : officialSite;
  if (cname) assert.equal(cname, new URL(customSite).hostname);
  assert.equal(url.href, expected, 'Unexpected GitHub Pages address');
  return expected;
}

export function pagesTarget(source, root = officialSite) {
  assert.ok(root === officialSite || root === customSite, 'Unexpected Pages root');
  const isPR = source.event === 'pull_request';
  if (!isPR) assert.ok(source.event === 'push' && source.pullRequest == null, 'Only main can own the website root');
  const path = isPR ? 'pr/' + positive(source.pullRequest) + '/' : '';
  const url = new URL(path, root);
  return { site: url.href, basePath: url.pathname };
}

export function currentSource({ run, pr, workflowId, repository, mainSha }) {
  if (run.workflow_id !== workflowId || run.status !== 'completed' || run.conclusion !== 'success' || run.head_repository?.full_name !== repository) return false;
  if (run.event === 'push') return run.head_branch === 'main' && run.head_sha === mainSha;
  return run.event === 'pull_request' && pr?.base?.ref === 'main' && pr.state === 'open' && pr.head?.repo?.full_name === repository && pr.head.sha === run.head_sha;
}
export function assertCurrentSource(state, source) {
  assert.ok(currentSource(state), 'Source changed after verification');
  for (const [actual, expected] of [[state.run.event, source.event], [state.pr?.number ?? null, source.pullRequest], [state.run.id, source.runId], [state.run.run_number, source.runNumber], [state.run.run_attempt, source.runAttempt], [state.run.head_sha, source.headCommit]]) {
    assert.equal(actual, expected, 'Verified source run or attempt changed');
  }
}

// Builds use portable URLs. Only the trusted publisher selects the live host.
export function validatePageTarget(page, source) {
  const custom = pagesTarget(source, customSite);
  const { site, basePath } = page.site === custom.site ? custom : pagesTarget(source, officialSite);
  assert.equal(page.site, site, 'Wrong site for this delivery');
  assert.equal(page.basePath, basePath, 'Wrong build path for this delivery');
}

export function validateDelivery({ delivery, source, packages, page }) {
  validatePageTarget(page, source);
  for (const key of ['event', 'pullRequest', 'runId', 'runNumber', 'runAttempt', 'headCommit']) assert.equal(delivery[key], source[key], `Wrong delivery ${key}`);
  assert.match(delivery.sourceCommit, /^[a-f0-9]{40}$/);
  if (source.event === 'push') assert.equal(delivery.sourceCommit, source.headCommit);
  const versions = deliveryVersions(delivery.baseVersions, source);
  assert.deepEqual(delivery.versions, versions);
  assert.deepEqual(packages.map(({ name, version, tag }) => ({ name, version, tag })), [
    { name: '@zoowork/design-system', version: versions.design, tag: versions.designTag },
    { name: '@zoowork/chat-ui', version: versions.chat, tag: versions.chatTag },
  ]);
  assert.equal(page.version, versions.design);
  assert.equal(page.chatUiVersion, versions.chat);
  assert.equal(page.sourceCommit, delivery.sourceCommit);
  assert.deepEqual(page.delivery, delivery);
}

export function superseded(previous, next) {
  // Sequence numbers order builds within one URL only. A legacy PR at / must not block main.
  return Boolean(previous && previous.event === next.event && previous.pullRequest === next.pullRequest &&
    (BigInt(previous.runId) > BigInt(next.runId) ||
    (String(previous.runId) === String(next.runId) && previous.runAttempt > next.runAttempt)));
}
export function websitePlan(previous, next) {
  assert.equal(next.event, 'push', 'The website only deploys verified main builds');
  assert.ok(!next.pullRequest, 'PR previews are not website releases');
  if (superseded(previous?.delivery, next)) return { replacePreview: false, reason: 'A newer preview is already live' };
  const sameBuild = previous?.sourceCommit === next.sourceCommit &&
    String(previous?.delivery?.runId) === String(next.runId);
  // A website-only retry must not erase the package verification recorded by npm delivery.
  if (sameBuild && previous?.delivery?.event === 'push' && previous?.packages?.length) return { replacePreview: false, reason: 'This source already has a package-backed preview' };
  return { replacePreview: true, reason: 'Deploy the verified source preview' };
}
export function matchesWebsitePreview(page, { delivery, packages }) {
  return Boolean(page && page.delivery?.event === 'push' && page.delivery?.pullRequest == null && page.publication === 'source-preview' && !page.packages &&
    page.version === packages[0].version && page.chatUiVersion === packages[1].version &&
    page.sourceCommit === delivery.sourceCommit &&
    ['runId', 'runAttempt', 'headCommit', 'sourceCommit'].every(key => page.delivery?.[key] === delivery[key]));
}
export function promotionTags(item, source) {
  if (source.event === 'pull_request') {
    assert.equal(item.tag, 'preview');
    return ['preview', 'pr-' + positive(source.pullRequest)];
  }
  return [item.tag, 'preview'];
}
export function matchesLivePreview(page, { delivery, packages, source }) {
  const target = pagesTarget(delivery, source?.siteRoot);
  return Boolean(page && page.site === target.site && page.basePath === target.basePath &&
    page.delivery?.event === delivery.event && page.delivery?.pullRequest === delivery.pullRequest &&
    page.version === packages[0].version && page.chatUiVersion === packages[1].version &&
    page.sourceCommit === delivery.sourceCommit &&
    ['runId', 'runAttempt', 'headCommit', 'sourceCommit'].every(key => page.delivery?.[key] === delivery[key]) &&
    page.packages?.length === packages.length && packages.every((item, index) =>
      ['name', 'version', 'tag'].every(key => page.packages[index]?.[key] === item[key])));
}
export function safeArchive(paths, details) {
  for (const name of paths) {
    assert.ok(name.startsWith('package/') && !/[\x00-\x1f\\]/.test(name), 'Unsafe archive path');
    assert.ok(!name.split('/').some(part => part === '..' || (part.startsWith('.') && part !== '.')), 'Hidden/traversing package file');
  }
  assert.ok(details.every(line => /^[-d]/.test(line)), 'Archive links and special files are forbidden');
}
