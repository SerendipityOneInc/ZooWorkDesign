# Changelog

## Unreleased

- 首页新增全屏短片和三段随滚动播放的分镜，点击画面即可暂停。重新排版组件入口、对话演示、设计资源和页脚，在接入指南中集中展示安装命令和代码示例。

## [3.0.110](https://github.com/SerendipityOneInc/ZooWorkDesign/releases/tag/v3.0.110) · 2026-12-17

- 基础组件 3.0.110 与 Chat UI 1.0.49 已配套发布，可通过 npm 一起安装。以下汇总截至本次 GitHub Release 的公开变更。

- 官网支持独立域名，正式版来自 main，每个 PR 使用独立预览链接。

- 从首页浏览组件时，默认打开组件目录顶部的介绍。

- 官网和文档可直接打开 ZooWorkDesign 的 Figma Community 文件。

- 官网与接入文档改用正式 npm 安装，汇总发布入口并说明配套版本与 Figma 独立发布状态。

- npm 包改用 Trusted Publishing 发布并附带 provenance 来源证明，可在 npm 页面核对每个版本对应的源码提交与构建流程。

- 公开 npm 包名改为 `@zoowork/design-system` 与 `@zoowork/chat-ui`（发布到公开组织 zoowork）；基础包版本延续此前私有包的编号，从 3.0.61 之后继续递增。

- 修复窄屏组件目录的长代码、按钮说明及连接卡片溢出问题；首页、组件目录和组合示例共用主题偏好，跳转和刷新后保持用户选择。

- 更新记录只显示已有的 PR 和发布链接。

- 账户与提及演示统一使用虚构身份，公开说明保留通用接入、发布与许可信息。

- 官网补齐 Figma 资源与接入文档入口，统一源码、效果预览和发布说明；沿用既有自动发包流程，明确新仓库授权和首发验收步骤。

- 稳定版 Chat 目录、搜索、章节标题与首页不再重复显示“已就绪”和内部验收说明，与其他组件采用一致的浏览方式；预发布版本继续保留提示。

- Chat 页面根据构建版本显示预发布提示，移除固定施工中标记。

- 预览更新记录补充 Chat UI 上传、只读和模型选择器修复，以及稳定版的接入与验收范围。

- First public source snapshot, distributed as `@zoowork/design-system`. Public npm packages and the component preview use matching verified build versions. Installation does not require access to the earlier private packages.
- Original code uses Apache 2.0. Preserve third-party notices, font licenses and the separate CC BY 4.0 grant for explicitly listed artwork.
- Foundations, forms, navigation, data display, feedback, workspace layouts and light/dark themes; typed APIs and 20 runnable component guides.
- Homepage and composition examples use real components; corrected WebKit mobile-menu Escape and focus return.

Earlier private development history stays in its original repository; it is not presented as releases of these new public package names.
