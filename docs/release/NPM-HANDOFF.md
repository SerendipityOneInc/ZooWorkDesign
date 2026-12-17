# npm 发布检查清单

公开首发已完成。[GitHub Release v3.0.110](https://github.com/SerendipityOneInc/ZooWorkDesign/releases/tag/v3.0.110) 记录了一组已核对的版本。日常发布由自动流程执行，最新版本见[正式发布入口](../RELEASES.md)。

公开包为 `@zoowork/design-system` 与 `@zoowork/chat-ui`。由发布维护者确认权限，并使用 Verify → 配套打包 → npm → Pages → 通道提升流程。

官网可由独立的 **Publish website** 流程先行部署；它不发布 npm，也不代表两个包已可安装。两个流程共用部署队列，同一版本的官网重试会保留 npm 发布证据。

## 发布前

1. 确认候选提交已经合并到 main，并通过最新的 Verify；包名、版本、许可证、资源范围和构建来源一致。
2. 确认两个包在 npmjs.com 上已配置 Trusted Publishing（仓库 `SerendipityOneInc/ZooWorkDesign`、工作流 `publish-npm.yml`、环境 `github-pages`，并勾选 Allow npm dist-tag）。仓库不保存任何 npm Token；不要将凭据写入源码、日志或文档。
3. 按 [PUBLISHING.md](../PUBLISHING.md) 配置 Pages 和发布权限。具体账号、权限配置状态及内部审批记录在私有渠道维护。

## 自动发布与手动重试

1. 符合条件的 Verify 成功后自动触发 `Publish packages and preview`。仅在需要手动重试时，由维护者选择当前 main 最新成功的 Verify run ID。
2. 手动重试时先以 `dry_run=true` 核对产物，再以 `dry_run=false` 执行。dry-run 不验证 npm 发布权限；不要使用已过期或被新提交替代的产物。
3. 查看 `Delivery / npm + preview` 成功状态。后续成功 Verify 使用同一套自动流程；版本规则及失败恢复见 [PUBLISHING.md](../PUBLISHING.md)。

## 发布后

- 不带 npm 登录凭据安装两个正式包，并跑通完整 Chat 示例。
- 核对官网 `preview-version.json`、源码与两个包的版本对应关系。
- 核对正式安装命令、官网与 Figma 入口。发布 GitHub Release 时，将标签指向已验证的源码提交，并列出两个包的配套版本。

源码基线为基础库 `3.0.0`、Chat `1.0.0`。正式版本以成功 Verify 和发布记录为准，不把源码基线当作已发布版本，也不重置工作流计数。

可使用匿名查询确认安装入口：

```sh
curl -fsS https://registry.npmjs.org/@zoowork%2fdesign-system/latest
curl -fsS https://registry.npmjs.org/@zoowork%2fchat-ui/latest
```

只有实际发布并通过匿名安装验收后，才将入口标为可用。源码或 CI 检查通过本身不代表 npm 已发布。
