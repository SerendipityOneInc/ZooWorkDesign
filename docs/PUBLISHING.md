# Public package and preview delivery

This repository publishes only `@zoowork/design-system` and `@zoowork/chat-ui` to npmjs.org with `access: public`. It never changes the visibility or contents of the separate legacy private packages.

## Publication responsibility

The publishing maintainer owns public npm permissions, stable version/channel selection and automatic publication. Verify itself does not publish packages. When the maintainer enables delivery, successful eligible Verify runs trigger the publishing workflow. Use current verified artifacts and follow [the release checklist](release/NPM-HANDOFF.md). Public installation links are in [RELEASES.md](RELEASES.md).

The automatic Verify → paired packages → preview → channel promotion flow is implemented in this repository. See the [maintainer checklist](release/NPM-HANDOFF.md) for setup and first-publication checks. The separate **Publish website** workflow can deploy a verified main source preview before npm publication; it has no npm credentials. See [website delivery](PREVIEW.md#website-delivery-independent-of-npm).

## Maintainer setup

1. Enable GitHub Pages for this repository, with **GitHub Actions** as the build source and the `github-pages` environment.
2. Publishing uses [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers) (OIDC); the repository holds no npm token. On npmjs.com, each of the two packages has a trusted publisher for GitHub Actions with repository `SerendipityOneInc/ZooWorkDesign`, workflow `publish-npm.yml` and environment `github-pages`, with **Allow npm dist-tag** enabled (channel promotion uses `npm dist-tag`). The `github-pages` environment only accepts `main`, so PR branches cannot obtain publishing credentials. Packages are published with npm provenance. The workflow installs npm 11.21 or later, which trusted dist-tag operations require.
3. The workflow has Pages/OIDC deployment permissions and uses official `upload-pages-artifact` / `deploy-pages` actions. No separate preview repository token is required. See [GitHub's workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## Verification and delivery

The **Verify packages and preview** workflow runs for main pushes. **Verify PR preview** calls the same read-only checks for PRs targeting main. This keeps the stable version counter on the existing workflow. Verification builds, checks types and lint, runs tests, checks notices, packages actual tgz files and installs them in an independent Vite/Next.js project. It uploads the package pair and a static preview from the same commit.

The delivery workflow runs trusted default-branch scripts. Forks, failed runs, closed PRs and superseded commits are ineligible. Downloaded PR artifacts are treated as data, not executed with publishing credentials.

1. Validate the source, package names, public access configuration, exact versions, integrity and archive boundaries.
2. Publish both packages to a staging tag. Verify the registry contents **without authentication**.
3. Publish the verified static files to the [matching Pages URL](PREVIEW.md#reviewing-a-pull-request) and read the version metadata there. Only verified main builds replace the root. Each PR updates its own `pr/N/` directory.
4. Only after the two package identities, versions and verified source match, promote channels and report success.

Both stable foundations and Chat use `latest`; same-repository PRs use `preview` / `pr-N`. Legacy Alpha source bases remain supported on `next`. Chat now has a `1.0.0` source baseline; main adds the existing Verify run_number to its patch (for example, run 5 yields `1.0.5`), while PRs yield `1.0.0-pr.N.RUN.ATTEMPT`. Retrying a main run keeps the same package version. The first public version is the one recorded by its successful Verify, not necessarily the local baseline `1.0.0`. Do not reset the workflow counter. The website uses the [configured GitHub Pages domain](PREVIEW.md#github-pages-custom-domain). Check its version metadata against the npm pair as described in [release links](RELEASES.md).

## Recovery

Use the existing `publish-npm.yml` workflow dispatch with a successful current Verify run ID. `dry_run=true` only validates artifacts; it does not exercise the OIDC exchange. An execution reuses the same artifacts and skips a published version only if integrity is identical. Never overwrite a version with different contents.

Registry tag reads have bounded retries. Permission errors and persistent mismatches still fail. npm and Pages are separate services: a failed deployment may leave staged npm versions, and a retry completes the remaining steps. It does not claim rollback of published packages.

Both delivery workflows share the same concurrency group. Website-only retries preserve package evidence for the same source; npm delivery may upgrade a source preview to a verified package-backed release. Do not interpret a website-only success as an npm release.

For PRs, **Delivery / npm + preview → Details** opens the review URL on success. On failure it opens the workflow logs. Check the run summary and the version metadata at the corresponding URL. After the first public release, separately verify an anonymous consumer install; source-only tests are insufficient.
