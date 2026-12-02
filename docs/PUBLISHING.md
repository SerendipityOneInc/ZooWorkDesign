# Public package and preview delivery

This repository publishes only `@zooclaw/zooworkdesign` and `@zooclaw/zooworkdesign-chat` to npmjs.org with `access: public`. It never changes the visibility or contents of the separate legacy private packages.

## Current ownership and status · 2026-12-02

The publishing maintainer owns public npm permissions, stable version/channel selection and automatic publication. The delivery workflow is currently disabled; code review and Verify do not publish npm packages. Keep it disabled until the release owner completes [the stable-release handoff](release/READINESS.md#研发发布交接). Do not retry the old launch artifacts as the new release.

The automatic Verify → paired packages → preview → channel promotion flow is already implemented, based on the working legacy pipeline. The remaining setup is access for this new repository and the new public package names. See the [short maintainer handoff](release/NPM-HANDOFF.md).

## Maintainer setup

1. Enable GitHub Pages for this repository, with **GitHub Actions** as the build source and the `github-pages` environment.
2. Reuse the existing organization `NPM_TOKEN` if its npm permissions cover these two new package names. An organization administrator must make it available to this repository explicitly; access inherited by the legacy private repository does not prove availability here. If its npm scope is insufficient, the publishing maintainer adjusts that scope. Do not copy local session credentials into CI or messages.
3. The workflow has Pages/OIDC deployment permissions and uses official `upload-pages-artifact` / `deploy-pages` actions. No separate preview repository token is required. See [GitHub's workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## Verification and delivery

The Verify workflow builds, checks types and lint, runs tests, checks notices, packages actual tgz files and installs them in an independent Vite/Next.js project. It uploads the package pair and a static preview from the same commit.

The delivery workflow runs trusted default-branch scripts. Forks, failed runs, closed PRs and superseded commits are ineligible. Downloaded PR artifacts are treated as data, not executed with publishing credentials.

1. Validate the source, package names, public access configuration, exact versions, integrity and archive boundaries.
2. Publish both packages to a staging tag. Verify the registry contents **without authentication**.
3. Deploy the verified static artifact to GitHub Pages and read its live version metadata.
4. Only after the two package identities, versions and verified source match, promote channels and report success.

Both stable foundations and Chat use `latest`; same-repository PRs use `preview` / `pr-N`. Legacy Alpha source bases remain supported on `next`. Chat now has a `1.0.0` source baseline; main adds the existing Verify run_number to its patch (for example, run 5 yields `1.0.5`), while PRs yield `1.0.0-pr.N.RUN.ATTEMPT`. Retrying a main run keeps the same package version. The first public version is the one recorded by its successful Verify, not necessarily the local baseline `1.0.0`. Do not reset the workflow counter. Planned public preview after deployment: https://serendipityoneinc.github.io/ZooWorkDesign/. This URL is not a live release until deployment is verified.

## Recovery

Use the existing `publish-npm.yml` workflow dispatch with a successful current Verify run ID. `dry_run=true` only validates artifacts; it does not verify publishing credentials. An execution reuses the same artifacts and skips a published version only if integrity is identical. Never overwrite a version with different contents.

Registry tag reads have bounded retries. Permission errors and persistent mismatches still fail. npm and Pages are separate services: a failed deployment may leave staged npm versions, and a retry completes the remaining steps. It does not claim rollback of published packages.

Check `Delivery / npm + preview`, the run summary and live `preview-version.json`. After the first public release, separately verify an anonymous consumer install; source-only tests are insufficient.
