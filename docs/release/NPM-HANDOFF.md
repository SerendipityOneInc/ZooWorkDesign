# npm 首发检查清单

公开包为 `@zoowork/zooworkdesign` 与 `@zoowork/zooworkdesign-chat`。由发布维护者确认权限，并使用 Verify → 配套打包 → npm → Pages → 通道提升流程。

官网可由独立的 **Publish website** 流程先行部署；它不发布 npm，也不代表两个包已可安装。两个流程共用部署队列，同一版本的官网重试会保留 npm 发布证据。

## 发布前

包名迁移合并后，必须选择该提交或后续 main 的成功 Verify 产物；旧 `@zooclaw` 产物不能用于 `@zoowork` 首发。GitHub 仍使用本公开仓库，npm 组织使用 `@zoowork`。

1. 确认候选提交已经合并到 main，并通过最新的 Verify；包名、版本、许可证、资源范围和构建来源一致。
2. 确认 `NPM_TOKEN` 已通过 GitHub Actions Secrets 提供给本仓库，且发布账号与 Token 均可在 `@zoowork` 组织创建、发布两个目标包。Secret 名称可见不代表 npm 写权限；不要将凭据写入源码、日志或文档。
3. 按 [PUBLISHING.md](../PUBLISHING.md) 配置 Pages 和发布权限。具体账号、权限配置状态及内部审批记录在私有渠道维护。

## 执行首发

1. 维护者完成检查后启用 `Publish packages and preview`，选择当前 main 最新成功的 Verify run ID。
2. 先以 `dry_run=true` 核对产物，再以 `dry_run=false` 执行。dry-run 不验证 npm Token；不要使用已过期或被新提交替代的产物。
3. 查看 `Delivery / npm + preview` 成功状态。后续成功 Verify 使用同一套自动流程；版本规则及失败恢复见 [PUBLISHING.md](../PUBLISHING.md)。

## 发布后

- 不带 npm 登录凭据安装两个正式包，并跑通完整 Chat 示例。
- 核对官网 `preview-version.json`、源码与两个包的版本对应关系。
- 更新正式安装命令、官网与 Figma 入口，并创建对应源码 tag/Release。

源码基线为基础库 `3.0.0`、Chat `1.0.0`。正式版本以成功 Verify 和发布记录为准，不把源码基线当作已发布版本，也不重置工作流计数。

可使用匿名查询确认安装入口：

```sh
curl -fsS https://registry.npmjs.org/@zoowork%2fzooworkdesign/latest
curl -fsS https://registry.npmjs.org/@zoowork%2fzooworkdesign-chat/latest
```

只有实际发布并通过匿名安装验收后，才将入口标为可用。源码或 CI 检查通过本身不代表 npm 已发布。
