# 公开版本状态与验收

## 当前交付范围

[ZooWorkDesign 公开源码](https://github.com/SerendipityOneInc/ZooWorkDesign) 提供 React Web 基础组件和 Chat UI，两个包已在 npm 公开发布。安装命令与所有正式入口见[发布入口](../RELEASES.md)及[接入指南](../CONSUMING.md)。

2026-12-17 核验了[正式版本 v3.0.110](https://github.com/SerendipityOneInc/ZooWorkDesign/releases/tag/v3.0.110)。基础包 `3.0.110` 与 Chat UI `1.0.49` 配套，官网版本记录和 Git 标签均指向 `9c95b1f`。可从 npm 安装这两个包，最新稳定版以 npm 的 `latest` 为准。

2026-12-13 匿名核对：基础包 `3.0.87`、Chat `1.0.26` 可读取，Chat 精确依赖基础包 `3.0.87`；官网版本记录与公开源码 `4736b7a8565076a8994dd271a42c0173ff4d3acb` 对应。这是核验时的版本快照，后续最新稳定版本以 npm 为准。

2026-12-10 已对当时公开的基础包 `3.0.84` / Chat `1.0.23` 完成匿名独立安装、Vite/Next.js、CSS/资源与三浏览器 Chat 流程验收。之后版本仍以各自 Verify 和发布结果为准，不将历史安装结果当作每个新版本都已复测。

预览使用公开源码构建，实际提交见 `preview-version.json`。源码、npm、官网与 Figma 分别记录交付状态；页面版本或 CI 成功不代表 npm 已发布。设计文件已在 [Figma Community](https://www.figma.com/community/file/1714195269611998107/zooworkdesign-react-web-chat-ui) 公开发布。

官网可通过独立的 **Publish website** 流程部署最新 main 的已验收产物，无需 npm 发布权限；源码预览在版本文件中标记为 `source-preview`。正式入口与部署验收见[官网与预览说明](../PREVIEW.md)。

## Chat 接入行为

| 场景 | 行为 |
| --- | --- |
| 上传中 | `isUploading` 或 uploading 附件共同限制发送和添加文件；`submitDisabled={false}` 不能绕过。 |
| 禁用附件 | 统一限制文件选择、粘贴、拖放和已经打开的文件选择器返回结果。 |
| 只读 | 禁止编辑器和附件修改；保留已有链接、内容查看及停止生成。 |
| 模型选择器 | 说明浮层退场时第一次 Esc 即关闭整个选择器；忽略关闭后迟到的选择结果。 |
| 接入职责 | 宿主提供发送、流式接口、上传、重试、停止与模型/思考强度保存，见 Chat 包 README。 |

真实 tgz 消费示例位于 `web/fixtures/consumer/app/chat-session-example.tsx`，在独立 Vite/Next.js 项目中安装两个打包产物，不通过 workspace 源码 alias 绕过打包检查。

## 工程验收

使用 Node 24、pnpm 10.26.2。每次发布以目标提交的 [Verify 运行](https://github.com/SerendipityOneInc/ZooWorkDesign/actions/workflows/verify.yml) 为准，合并后重新核对 main 的运行与产物。

- build、typecheck、lint、组件/预览测试和发布检查。
- 第三方署名、原始许可证、字体及素材哈希校验。
- 浅深色主题、Pages 路径、双语导航、键盘与焦点检查。
- 实际 tgz 的 Vite/Next.js 类型、CSS/资源及 SSR/client 边界检查。
- Chromium、Firefox、WebKit 完整 Chat 流程：发送、上传/重试、纯附件、流式/错误/停止、草稿、模型与 effort、只读和窄屏深色布局。

## 研发发布交接

发布维护者按 [npm 发布清单](NPM-HANDOFF.md) 维护 Trusted Publishing、产物和渠道，发布后核对匿名安装结果。具体账号授权状态和审批过程不放入公开文档。

- 稳定版使用 `latest`；PR 候选使用 `preview` / `pr-N`。具体版本规则见 [PUBLISHING.md](../PUBLISHING.md)。
- 稳定预览不重复展示成熟度标签；PR 和历史 Alpha 构建保留相应提示。
- 后续发布继续核对 npm、官网 `preview-version.json` 和源码；[正式入口](../RELEASES.md)提供安装与版本查询，GitHub Release 记录已核对的版本组合。
- 独立账号已从 Community 复制到个人草稿。修改 Button 实例文字并切换尺寸后，文字和主组件关联均保留。示例画板可以在 Light 和 Dark 间切换。
- 在另一份副本中验证了 ChatComposer 的 Empty 和 Ready 状态，以及 ChatSession 从桌面到 390 px 移动端的切换。
- 6 个文字样式改用 Inter 并发布后，独立账号从 Community 重新复制了完整的 147 页文件。抽查 Sonner、PrimaryNavItem、AgentPicker、SkillsSubMenu 和 Button 共 5 页，未出现字体缺失或许可提示。详见[设计文件使用说明](../FIGMA.md)。

## 后续维护

所有对外交付改动通过本仓库 PR 和 Verify。组件改动同步包内 Changelog、共享更新记录及中英文预览文案；依赖或署名变化运行 `pnpm licenses:check`。

继续排除 `removed-assets.json` 列出的素材；仅使用虚构演示数据。许可原文、来源和证据限制随实际分发内容保留。公开产物应能由对应公开源码重新构建。
