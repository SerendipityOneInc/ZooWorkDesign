# Changelog

## [1.0.49](https://github.com/SerendipityOneInc/ZooWorkDesign/releases/tag/v3.0.110) · 2026-12-17

- 基础组件 3.0.110 与 Chat UI 1.0.49 已配套发布，可通过 npm 一起安装。以下汇总截至本次 GitHub Release 的公开变更。

- 官网支持独立域名，正式版来自 main，每个 PR 使用独立预览链接。

- 从首页浏览组件时，默认打开组件目录顶部的介绍。

- 官网和文档可直接打开 ZooWorkDesign 的 Figma Community 文件。

- 官网与接入文档改用正式 npm 安装，汇总发布入口并说明配套版本与 Figma 独立发布状态。

- npm 包改用 Trusted Publishing 发布并附带 provenance 来源证明，可在 npm 页面核对每个版本对应的源码提交与构建流程。

- 公开 npm 包名改为 `@zoowork/design-system` 与 `@zoowork/chat-ui`（发布到公开组织 zoowork）；基础包版本延续此前私有包的编号，从 3.0.61 之后继续递增。

- 模型降级与订阅提醒在窄屏下自动换行，保留完整提示和操作入口。

- Chat UI 转为 1.0 稳定版源码基线，支持 main → latest 和 PR → preview；保留旧 Alpha 版本兼容。

- 修复上传中仍可发送、禁用附件后的粘贴/拖放绕过、只读编辑器及附件修改入口；保留只读链接访问和停止生成。
- 修复模型说明浮层退场时第一次 Esc 无法关闭选择器的问题。
- 随包提供完整会话接入示例和宿主状态约定；真实安装包覆盖会话、上传重试、停止及模型/思考强度的三浏览器验收。

- First public source snapshot, distributed as `@zoowork/chat-ui`. Public npm packages and the component preview use matching verified build versions. Installation does not require access to the earlier private packages.
- Original code uses Apache 2.0. Preserve third-party notices, font licenses and the separate CC BY 4.0 grant for explicitly listed artwork.
- Chat UI includes composers, messages, attachments, pickers and sessions. Stable releases use `latest` and pin the matching foundation version. Legacy Alpha builds remain compatible with `next`.
- Homepage and composition examples use real components; corrected WebKit mobile-menu Escape and focus return.

Earlier private development history stays in its original repository; it is not presented as releases of these new public package names.
