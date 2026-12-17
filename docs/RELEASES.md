# 正式发布入口 / Official release links

基础组件与 Chat UI 已在 npm 公开发布。可编辑的设计文件已在 Figma Community 免费发布。

| 入口 | 用途 |
| --- | --- |
| [ZooWorkDesign 官网](https://serendipityoneinc.github.io/ZooWorkDesign/) | 首页、真实组件示例和完整 Chat 会话 |
| [基础组件 · @zoowork/design-system](https://www.npmjs.com/package/@zoowork/design-system) | npm 稳定包、版本和来源证明 |
| [Chat UI · @zoowork/chat-ui](https://www.npmjs.com/package/@zoowork/chat-ui) | npm 稳定包及配套基础库依赖 |
| [GitHub Releases](https://github.com/SerendipityOneInc/ZooWorkDesign/releases) | 版本说明、配套包与对应源码标签 |
| [公开源码](https://github.com/SerendipityOneInc/ZooWorkDesign) | 源码、Issues、贡献与 PR |
| [安装与接入](CONSUMING.md) | npm / pnpm、CSS、主题、Vite 和 Next.js |
| [基础组件更新记录](../web/packages/design-system/CHANGELOG.md) · [Chat 更新记录](../web/packages/chat-ui/CHANGELOG.md) | 功能、修复和升级说明 |
| [Figma Community](https://www.figma.com/community/file/1714195269611998107/zooworkdesign-react-web-chat-ui) | 免费设计文件，包含组件、浅深色变量和完整会话示例。[使用说明](FIGMA.md) |
| [许可证与署名](../LICENSING.md) | 代码、设计素材、字体和第三方内容的授权范围 |

## 版本记录

[2026-12-17 · v3.0.110](https://github.com/SerendipityOneInc/ZooWorkDesign/releases/tag/v3.0.110) 对应[源码 `9c95b1f`](https://github.com/SerendipityOneInc/ZooWorkDesign/commit/9c95b1fc671b2df77b3c5dce3f34857f6011b72f)。要复现这一版，请安装 `@zoowork/design-system@3.0.110` 和 `@zoowork/chat-ui@1.0.49`。后续自动构建可能已有更新的稳定版本。

## 安装与版本配对

```bash
npm install @zoowork/design-system @zoowork/chat-ui
```

稳定版本使用 `latest`。Chat 精确依赖配套的基础组件版本，两个包一起升级，并保留应用 lockfile。不要根据源码中的版本基线或 PR 预览版本猜测 npm 版本。

```bash
npm view @zoowork/design-system@latest version
npm view @zoowork/chat-ui@latest version dependencies
```

官网的 [preview-version.json](https://serendipityoneinc.github.io/ZooWorkDesign/preview-version.json) 记录实际源码提交和构建版本。带 `packages` 的记录可与 npm 配套版本核对；标记 `publication: "source-preview"` 的构建只代表源码预览。GitHub Release/tag、源码基线和 npm 版本是不同记录，不以其中一个代替另一个。

## English

Both React packages are public on npm. [Release v3.0.110](https://github.com/SerendipityOneInc/ZooWorkDesign/releases/tag/v3.0.110) pairs Design System 3.0.110 with Chat UI 1.0.49. Later automated builds may have newer versions on npm. Use the package links above for stable versions and provenance, and the integration guide for CSS, themes and framework setup. Chat pins its companion foundation version. Upgrade both packages together and commit your lockfile.

[Open the free design kit on Figma Community](https://www.figma.com/community/file/1714195269611998107/zooworkdesign-react-web-chat-ui) to explore component variants, themes and chat layouts.
