# 首发状态与验收 · 2026-12-02

## 当前状态

公开源码：[SerendipityOneInc/ZooWorkDesign](https://github.com/SerendipityOneInc/ZooWorkDesign)。Chat UI 按与基础组件相同的 Ready 要求验收；功能、工程验收与用户呈现 review 已通过；源码基线转为 1.0.0，公开 npm 首发尚待研发执行。源码、npm、官网与 Figma 是配套交付，不能以移除 Alpha 文案代替发布验收。

公开源码可本地构建及生成配套 tgz，见[接入指南](../CONSUMING.md)。效果预览已采用本公开仓库源码构建；实际提交见 preview-version.json，页面版本不等于 npm 已发布。

## Chat 修复与接入

| 场景 | 候选行为 |
| --- | --- |
| 上传中 | `isUploading` 或 uploading 附件共同限制发送和添加文件；`submitDisabled={false}` 不能绕过。 |
| 禁用附件 | 统一限制文件选择、粘贴、拖放和已经打开的文件选择器返回结果。 |
| 只读 | 禁止编辑器和附件修改；保留已有链接、内容查看及停止生成。 |
| 模型选择器 | 说明浮层退场时第一次 Esc 即关闭整个选择器；忽略关闭后迟到的选择结果。 |
| 接入 | 随包 README 提供完整会话示例及发送、流式、上传、重试、停止、模型/思考强度的宿主职责。 |

真实 tgz 消费示例位于 `web/fixtures/consumer/app/chat-session-example.tsx`。它在独立 Vite/Next.js 项目中安装两个打包产物，不通过 workspace 源码 alias 绕过打包检查。

## 本候选验收

执行环境：Node 24、pnpm 10.26.2。以下检查以本公开源码分支的实际运行及对应 Verify 为依据；合并后应核对 main 的新运行与产物。

- [x] build、typecheck、lint；第三方声明和原许可证哈希校验通过。
- [x] 组件/预览 1,104 项测试通过（基础 443、Chat 566、预览 95）；41 项发布检查通过。
- [x] 46 项浅深色主题检查及 Pages 路径导航检查通过。
- [x] 配套真实 tgz（基础 3.0.0、Chat 1.0.0）的 Vite/Next.js 类型、CSS/资源和 SSR/client 边界通过。
- [x] Chromium、Firefox、WebKit 完整 Chat 流程通过：发送、上传失败/重试/完成、纯附件发送、流式/错误/重试/停止、草稿、模型与 effort 保存/失败、只读、390px 深色布局。
- [x] 最终呈现 review：用户已明确认可效果；完整会话、输入框、浅深色、窄屏及模型面板符合设计预期。
- [x] 维护者 review 并合并候选 PR #1、#2；main `f326857` 的 Verify `46834203397` 已通过。

独立代码 review 已完成：运行时移植一致；浏览器安装前提已补齐，模型列表淡入测试改为等待实际可见状态。47 项排除素材仍不在源码中；包名、依赖、许可与发布工作流未改。

## 研发发布交接

发布由研发负责。本轮准备稳定版代码与版本规则，不启用公开发布工作流，不上传 npm。页面根据实际构建版本保留必要提示：稳定构建不显示重复状态标识或验收说明，PR 构建显示 Preview，旧 Alpha 构建仍标 Alpha。

1. **包名与配套版本**：当前公开源码使用 `@zooclaw/zooworkdesign`、`@zooclaw/zooworkdesign-chat`。确定正式版本及基础库的精确依赖；不要改变旧包历史的公开范围。
2. **稳定版配置已准备**：`web/packages/chat-ui/package.json` 的源码基线为 `1.0.0` / `latest`；版本生成、打包校验和测试已支持 stable，保留历史 Alpha 兼容。main 的 patch 加既有 Verify run_number（例如 run 5 → `1.0.5`），PR 为 `1.0.0-pr.N.RUN.ATTEMPT` / `preview`。正式版本以成功的 Verify 产物为准，不把本地基线当作已发布版本。
3. **状态一致**：源码 README、官网导航/标题和支持范围已采用版本驱动的成熟度，不再写死施工中。Figma 的成熟度仍需随正式对外交付核对。保留历史 Alpha 日志；组件内部“Ready”输入状态与库成熟度是不同概念。
4. **发布与自动化**：稳定版配置已合并。沿用已迁移的自动流程，使用当前 main 最新成功 Verify 产物；旧仓库可用的组织 NPM_TOKEN 尚未授权新仓库，先由管理员核对仓库可用范围和新包写权限，再由研发启用 `publish-npm.yml`。无需另建流程或复制本地登录凭据，详见 [npm 交接清单](NPM-HANDOFF.md)。
5. **外部交付**：用未登录 npm 的干净消费者安装两个正式包，跑通完整 Chat；部署官网后核对 `preview-version.json`，补齐 README 的真实安装命令和正式入口，创建对应源码 tag/Release。

## 后续公开源码维护

- 外部使用者以此公开仓库的 main、Release 和包内类型为准；新改动通过本仓库 PR review 与 Verify。
- 同步其他开发目录的改动时，只移植经过 review 的具体文件差异；保留本仓库的包名、许可、发布配置和公开历史，不覆盖整个工作目录。
- 组件改动同时更新包内 Changelog、共享更新记录和中英文预览文案；更新原作者署名或依赖时运行 `pnpm licenses:check`。
- 继续排除 `removed-assets.json` 列出的素材，不引入内部任务记录、凭据或内部 Git 历史。公开发布必须能由对应公开源码重新构建。
- CI 的成功只说明候选通过工程检查；公开 npm、正式网页与 Figma 发布分别记录实际结果。

## 1.0 切换记录

用户已明确要求 Chat Ready，并认可交互效果。稳定版配置已合并，原固定预览站已单独更新为公开源码构建；npm 首发仍由研发执行。用户进一步要求精简重复“已就绪”标识，本次只调整展示，不修改既有交互 API。研发接自动发布时应统一采用公开仓库源码，避免旧内部 Alpha 构建覆盖固定预览站。
