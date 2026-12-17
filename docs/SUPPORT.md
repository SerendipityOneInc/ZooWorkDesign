# 首版支持范围

| 项目 | 当前范围 |
| --- | --- |
| UI 框架 | React Web；基础包 React 19；Chat UI 的 peer 范围以包声明为准，当前要求 React/React DOM >=19.2.7 |
| 样式 | Tailwind CSS 4；需要消费项目编译，支持 Paper Focus 浅色/深色 |
| 真实安装验证 | Vite 7.3.7、Next.js 15.5.29 App Router；测试实际 tgz 和独立依赖树 |
| 浏览器验证 | 核心预览流程已在 Chrome、Firefox 和 WebKit 验证；窄视口不等于真实 iOS 设备验证 |
| 基础组件 | 已公开发布 3.x；素材及营销链接兼容性变化见 [迁移指南](MIGRATING_TO_V3.md) |
| Chat UI | 已公开发布稳定版；安装与版本配对见[正式发布入口](RELEASES.md)，使用时固定版本并核对 Changelog。 |
| [Figma Community](https://www.figma.com/community/file/1714195269611998107/zooworkdesign-react-web-chat-ui) | 对应视觉、变量与组件属性；浏览器行为以 React 实现为准 |
| 暂不支持 | 在 Vue 或原生 iOS/Android 中直接运行 React 组件；可复用适用的设计规范和 tokens |

React 与 React DOM 使用匹配版本。Node 24 / pnpm 10.26.2 是本仓库开发验证环境，不意味着浏览器需要 Node。

## 当前弃用项

- Button 的 `variant="primary"` 是 `default` 的视觉别名，新代码使用 `default`。
- Alert 的 `icon` 旧属性使用首个 SVG 子节点替代；常见提示可使用 `status`。
- 旧 `FieldProps`、`BadgeProps`、`AlertProps` 优先改用 `React.ComponentProps<typeof Component>`。
- 旧 Toast API 保留兼容，新接入优先使用 Sonner / sonnerToast。

这些弃用说明不指定未经确认的移除日期。组件更新查 Changelog，消费项目显式升级并提交 lockfile。

## 后续版本验收

组件、依赖或配置变化后，按改动范围验证真实安装、主题、键盘焦点和响应式布局。公开版本检查匿名安装和入口；Figma 文件的外部复制与组件复用单独验收。
