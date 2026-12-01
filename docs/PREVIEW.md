# Component preview / 组件预览

[UI review preview](https://lynn-srp.github.io/zoowork-design-system-preview/) · [Release status](release/READINESS.md)

As of 2026-12-01, the new repository Pages site and public npm launch are pending. The UI review link above uses a separate development delivery: its package names and versions do not describe this public source candidate. For exact-source review, build this checkout locally or use its Verify artifact.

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
