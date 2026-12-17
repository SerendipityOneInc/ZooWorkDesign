## 改动与结果

说明使用者会看到什么变化。

## 同一 PR 的更新记录

- [ ] 已按实际改动更新相关包的 `CHANGELOG.md`。
- [ ] 已同步预览页 `web/packages/design-system/src/changelog.ts`，新增文案有中英文。
- [ ] 已检查记录准确，保留历史，待发布内容放 Unreleased。

仅文档、测试或 CI／构建工具维护时，说明以上项目不适用的原因：

## 验证与交付

- [ ] `pnpm check:changelog --base origin/main` 与相关验证通过。
- [ ] 已核对本次 PR 的预览和 npm 检查结果。如有失败，请说明原因。

**Review 预览**　同仓库 PR 交付成功后，点击最新提交的 **Delivery / npm + preview → Details**。更新时沿用同一链接，合并或关闭后清理。

**正式官网**　[ZooWorkDesign](https://serendipityoneinc.github.io/ZooWorkDesign/) 仅展示通过验证的 main 版本。[预览使用说明](https://github.com/SerendipityOneInc/ZooWorkDesign/blob/main/docs/PREVIEW.md#reviewing-a-pull-request)

不自动合并。
