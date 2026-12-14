# 正式发布入口 / Official release links

基础组件与 Chat UI 已公开发布。开发者可从 npm 安装；设计资源单独进行 Figma Community 发布。

| 入口 | 用途 |
| --- | --- |
| [ZooWorkDesign 官网](https://serendipityoneinc.github.io/ZooWorkDesign/) | 首页、真实组件示例和完整 Chat 会话 |
| [基础组件 · @zoowork/design-system](https://www.npmjs.com/package/@zoowork/design-system) | npm 稳定包、版本和来源证明 |
| [Chat UI · @zoowork/chat-ui](https://www.npmjs.com/package/@zoowork/chat-ui) | npm 稳定包及配套基础库依赖 |
| [公开源码](https://github.com/SerendipityOneInc/ZooWorkDesign) | 源码、Issues、贡献与 PR |
| [安装与接入](CONSUMING.md) | npm / pnpm、CSS、主题、Vite 和 Next.js |
| [基础组件更新记录](../web/packages/design-system/CHANGELOG.md) · [Chat 更新记录](../web/packages/chat-ui/CHANGELOG.md) | 功能、修复和升级说明 |
| [Figma 设计资源](FIGMA.md) | 候选待最终 review；Community 发布及外部复制验收完成后提供正式链接 |
| [许可证与署名](../LICENSING.md) | 代码、设计素材、字体和第三方内容的授权范围 |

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

Both React packages are public on npm. Use the package links above for stable versions and provenance, and the integration guide for required CSS, theme and framework setup. Chat pins its companion foundation version; upgrade them together and commit your application's lockfile. Figma Community publication remains separate and pending final review and external-copy verification.
