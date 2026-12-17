# Component preview / 组件预览

[Official website / 正式官网](https://serendipityoneinc.github.io/ZooWorkDesign/) · [Source](https://github.com/SerendipityOneInc/ZooWorkDesign) · [Release links / 发布入口](RELEASES.md) · [Integration](CONSUMING.md) · [Figma Community](https://www.figma.com/community/file/1714195269611998107/zooworkdesign-react-web-chat-ui)

The official website above serves verified builds from `main`. Check its [version metadata](https://serendipityoneinc.github.io/ZooWorkDesign/preview-version.json) for the actual source commit and build versions. For exact-source review, build this checkout or use its matching Verify artifact. This page is the shared preview entry point for the README, quick start and Figma kit.

The earlier [preview site](https://lynn-srp.github.io/zoowork-design-system-preview/) is retained as a historical preview and may show older code. Use the official site for current releases.

## Reviewing a pull request

Open **Delivery / npm + preview → Details** on the latest successful commit of a same-repository PR targeting `main`. The delivery summary also links to the preview. The address stays at `pr/<number>/` under the active Pages URL across updates. Check its own `preview-version.json` for the PR number and head SHA. A failed build leaves the previous successful build in place. Closing or merging the PR triggers a permissionless signal. The publisher on main checks each preview against the current PR state on GitHub and removes only closed previews. A subsequent main deployment repeats the check in case a close event was missed. Reopened PRs keep their previews.

在 PR 的检查列表中点击 **Delivery / npm + preview → Details** 即可预览。每个 PR 的地址固定，更新后可刷新同一链接。预览可公开访问，请勿放入敏感数据。外部 fork 仅运行验证。

## Website delivery, independent of npm

**Publish website** deploys the latest successful **Verify packages and preview** main build. It uses the verified Pages artifact and package evidence, runs only reviewed default-branch scripts, and checks source, versions, archive integrity and public file boundaries before deployment. PR, failed, foreign and superseded runs cannot be used as website releases.

The workflow has no npm credentials and never publishes packages or promotes registry tags. A source-only deployment records `publication: "source-preview"` in `preview-version.json`; its version numbers identify the tested build, not a published npm version. Both packages are publicly available; use [npm installation](CONSUMING.md) and [release links](RELEASES.md) to verify the installed pair.

Website and npm delivery share a deployment queue. Build order is checked separately for each URL, and retrying a source-only deployment cannot erase package-publication evidence for the same build. The existing package-delivery workflow remains under the publishing maintainer's control.

The publisher restores the complete site from the trusted Actions snapshot identified by `pr/state.json`, changes only the requested path, and checks the public marker and main metadata after deployment. Snapshots are retained for up to 90 days. Only a verified main build can initialize the site or recover an expired snapshot. After expiry, deploy a new verified main build and re-run **Verify PR preview** for affected open PRs.

### GitHub Pages custom domain

The default project site and the custom domain use the same portable static build. The publisher reads the repository’s Pages settings and accepts only the default project URL and `https://design.zoowork.ai/`. The domain owner can bind the subdomain in [Settings → Pages](https://github.com/SerendipityOneInc/ZooWorkDesign/settings/pages) and set the DNS CNAME for `design` to `serendipityoneinc.github.io` following [GitHub’s guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site). Wait for HTTPS before verifying delivery.

After binding, check `/get-started/`, `/components/` and `/pr/<number>/` on the subdomain. Each entry has its own static index. Existing query and hash links remain supported. Changing the domain does not require a proxy on the product site.

To recover a deployment, run **Publish website** from the default branch with the current main's successful Verify `run_id`. Inspect the workflow summary and live `preview-version.json`, then check the homepage, `#chat-session`, Chinese/dark mode, Figma/documentation links and `assets/licenses/index.html`. A successful build alone does not establish a live deployment.

中文：官网更新与 npm 发包分开执行。官网只部署最新 main 已通过验收的产物，不使用 npm Token，也不改变包的发布状态。两个 npm 包已公开，普通接入使用稳定渠道；源码 tgz 用于本地开发验证。官网来源以实际版本文件为准。

The homepage, catalog and composition examples render the actual packages. They support English/Chinese, light/dark themes, keyboard interaction and narrow screens. Stable Chat builds use ordinary component headings and links without repeated readiness badges or acceptance notes. PR candidates show Preview, and older Alpha builds remain identified as Alpha. Demonstrations use local sample data.

```bash
git clone https://github.com/SerendipityOneInc/ZooWorkDesign.git
cd ZooWorkDesign/web
pnpm install --frozen-lockfile
pnpm dev
```

Use Node 24 / pnpm 10.26.2 and open the actual URL printed by Vite. After changing package source, rebuild the packages; the catalog imports compiled entrypoints.

`pnpm build:preview` produces root-path static output. `pnpm build:preview:pages` builds with relative paths. Verification uses the project URL and simulates the custom domain. Delivery records the active Pages URL in the version metadata. Serve output over HTTP, not by double-clicking index.html.

Once enabled by the publishing maintainer, the delivery workflow deploys only verified static output with GitHub's Pages actions. Package channels move after the live preview matches; see [publishing](PUBLISHING.md). CI artifacts require GitHub access, while the deployed site is publicly accessible.

To update the README hero from actual components, start the preview and run `node scripts/capture-readme-hero.mjs <actual-local-url>` from the repository root. The image is saved to `docs/assets/readme-hero.png`.
