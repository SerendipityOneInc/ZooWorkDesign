# ZooWorkDesign public repository

- React Web components: `web/packages/design-system`; Chat UI: `web/packages/chat-ui`; catalog: `web/apps/preview`.
- Node 24, pnpm 10.26.2. Run pnpm from `web/`. Keep React external, module-level client boundaries, CSS exports, types and asset-relative paths.
- Public packages are exclusively `@zoowork/zooworkdesign` and `@zoowork/zooworkdesign-chat`, using npmjs.org and `access: public`. Never publish or change permissions for the separate legacy private package names.
- Chat has an approved 1.0.0 stable source baseline. Both stable packages use `latest`; verified same-repository PR builds use `preview` / `pr-N`. Legacy Alpha bases remain compatible with `next`. Stable patch versions add the existing Verify run_number; do not reset that counter.
- The publishing maintainer owns npm publication. Keep the public delivery workflow disabled until they enable it after verification; source/UI readiness does not mean registry publication has happened.
- Before release: build, typecheck, lint, test, test:release, build:preview, pack:release, verify:theme, verify:consumer, verify:preview. Test the actual tgz and both packages together.
- Component or preview changes require matching package Markdown changelog, `src/changelog.ts` and bilingual preview messages in the same PR. Preserve public release history. Pure documentation/tooling changes may explain N/A.
- Publish only verified artifacts from the current source. Match source, versions, integrity and the live preview before promoting tags. A repeated version may only be skipped when integrity is identical.
- The delivery workflow runs trusted default-branch scripts and treats downloaded PR artifacts as data. Never run fork artifacts with publication credentials.
- GitHub Pages uses the official Pages artifact/deployment actions. npm write credentials stay in GitHub Secrets. Never copy local login tokens into source, logs or CI.
- Preserve Apache-2.0, third-party notices, upstream license bytes, fonts and scoped CC BY 4.0 attribution. Brand marks are excluded from the general artwork grant.
- New work uses isolated Git worktrees. Keep screenshots in ignored `.screenshots/`. Do not automatically merge PRs.
- Before public commits, verify the author's GitHub noreply email is configured for the public branch/worktree. Do not use work email addresses in commit metadata. Use fictional demo identities and example.com/test domains; keep internal approval and credential-access records outside the public repository.
