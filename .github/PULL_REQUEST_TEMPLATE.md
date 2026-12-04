## 改动与结果

说明使用者会看到什么变化。

## 同一 PR 的更新记录

- [ ] 已按实际改动更新相关包的 `CHANGELOG.md`。
- [ ] 已同步预览页 `web/packages/design-system/src/changelog.ts`，新增文案有中英文。
- [ ] 已检查记录准确，保留历史，待发布内容放 Unreleased。

仅文档、测试或 CI／构建工具维护时，说明以上项目不适用的原因：

## 验证与交付

- [ ] `pnpm check:changelog --base origin/main` 与相关验证通过。
- [ ] npm 与固定预览发布状态已核对；如未成功，写明实际状态。

官网与当前效果预览：[统一入口](https://github.com/SerendipityOneInc/ZooWorkDesign/blob/main/docs/PREVIEW.md)

与本 PR 精确对应的源码/版本以 Verify 产物或本地构建为准；公开仓库 Pages 正式入口见 docs/PREVIEW.md。

不自动合并。
