# Component preview / 组件预览

[UI review preview](https://lynn-srp.github.io/zoowork-design-system-preview/) · [Release status](release/READINESS.md)

As of 2026-12-02, the UI review link above serves a build of this public repository. Check its `preview-version.json` for the actual source commit; it may precede the latest main. Preview deployment does not imply npm publication. For exact-source review, build this checkout or use its matching Verify artifact.

The future release URL is `https://serendipityoneinc.github.io/ZooWorkDesign/`. It is not yet serving the site. Keep user-facing links on the working UI preview until the publishing maintainer verifies the new deployment, then update the README, PR template and Figma links together. The public release workflow uses only public repository artifacts; it does not need the legacy preview repository token.

The homepage, catalog and composition examples render the actual packages. They support English/Chinese, light/dark themes, keyboard interaction and narrow screens. Stable Chat builds use ordinary component headings and links without repeated readiness badges or acceptance notes. PR candidates show Preview, and older Alpha builds remain identified as Alpha. Demonstrations use local sample data.

```bash
git clone https://github.com/SerendipityOneInc/ZooWorkDesign.git
cd ZooWorkDesign/web
pnpm install --frozen-lockfile
pnpm dev
```

Use Node 24 / pnpm 10.26.2 and open the actual URL printed by Vite. After changing package source, rebuild the packages; the catalog imports compiled entrypoints.

`pnpm build:preview` produces root-path static output. `pnpm build:preview:pages` targets `/ZooWorkDesign/` and writes version metadata. Serve output over HTTP, not by double-clicking index.html.

Once enabled by the publishing maintainer, the delivery workflow deploys only verified static output with GitHub's Pages actions. Package channels move after the live preview matches; see [publishing](PUBLISHING.md). CI artifacts require GitHub access, while the deployed site is publicly accessible.

To update the README hero from actual components, start the preview and run `node scripts/capture-readme-hero.mjs <actual-local-url>` from the repository root. The image is saved to `docs/assets/readme-hero.png`.
