# npm 首发：复用现有自动流程

不需要从零搭建发布流程。旧仓库已跑通自动发包；本公开仓库已有对应的 Verify → 配套打包 → npm → Pages → 通道提升流程。

## 2026-12-02 已核对

| 项目 | 当前结果 |
| --- | --- |
| 旧仓库可用的组织 Secret | 包含 `NPM_TOKEN`，仅核对名称，未读取密钥 |
| 本公开仓库可用的 Secret | 组织级和仓库级列表均未包含 `NPM_TOKEN` |
| 发布工作流 | `publish-npm.yml` 已实现，当前停用 |
| Pages | 已配置 GitHub Actions 构建源；新网址尚未完成部署 |
| 稳定源码 | PR #1、#2 已合并；main `f326857` 的 Verify `46834203397` 通过 |
| 公开安装 | 两个新包的匿名 registry 查询均为 404，尚不能作为可安装包宣传 |

## 研发执行的 3 步

1. **授权现有 Token**：在组织 Settings → Secrets and variables → Actions 中，允许 `NPM_TOKEN` 用于 `ZooWorkDesign`。同时确认该 Token 有权创建/发布 `@zooclaw/zooworkdesign` 和 `@zooclaw/zooworkdesign-chat`。仅 Secret 名称可见不能证明 npm 写权限。不要改变旧私有包的公开范围。
2. **首发并启用自动化**：准备好权限后启用 `Publish packages and preview`。手动选择当前 main 最新成功的 Verify run ID，先 `dry_run=true` 核对产物，再 `dry_run=false` 执行。后续成功 Verify 会触发同一套流程；不复用已过期的 run。dry-run 不验证 npm Token。
3. **确认对外交付**：查看 `Delivery / npm + preview` 成功状态；匿名安装两个包并跑完整 Chat。确认新 Pages 的 `preview-version.json` 与包、源码一致后，统一 README、Figma 和官网入口，创建对应 tag/Release。

源码基线为基础库 `3.0.0`、Chat `1.0.0`。正式版本由 Verify run_number 生成并写入产物，不手动重置计数，也不把基线版本当作已发布版本。

无需单独的跨仓库预览 Token：公开仓库使用官方 GitHub Pages actions。现有演示网址保留到新入口验收完成；后续更新从公开仓库产生，避免旧内部 Alpha 构建覆盖。

执行前后可使用匿名查询确认安装入口：

```sh
curl -fsS https://registry.npmjs.org/@zooclaw%2fzooworkdesign/latest
curl -fsS https://registry.npmjs.org/@zooclaw%2fzooworkdesign-chat/latest
```

本清单不包含密钥。授权、启用工作流和 npm 正式发布由发布负责人完成；详细顺序和失败恢复见 [PUBLISHING.md](../PUBLISHING.md)。
