# 跨仓库接入

[20 个常用组件](COMPONENTS.md) · [主题配置与排错](THEMING.md) · [支持范围](SUPPORT.md)

## 适用范围

React Web 组件库，支持 React 19（Chat UI 要求 React/React DOM >=19.2.7）和 Tailwind CSS 4。Vue、原生 iOS 不能直接运行这些 React 组件，可以参考 token 和视觉规范。没有 Tailwind 的项目需先配置 Tailwind 4，CSS 中包含需要编译的 `@theme` 和 `@utility`。

## 从 npm 安装（推荐）

两个包已公开发布，无需加入组织或提供发布 Token。[正式发布入口](RELEASES.md)汇总官网、包页面、源码和设计资源。

在已有 React 19 / Tailwind CSS 4 项目中选择一种包管理器：

```bash
npm install @zoowork/design-system @zoowork/chat-ui
```

```bash
pnpm add @zoowork/design-system @zoowork/chat-ui
```

不使用 Chat 时可仅安装 `@zoowork/design-system`。宿主需提供匹配的 React / React DOM；Chat 要求 19.x 内 >=19.2.7。安装后继续完成下面的[样式与主题](#样式与主题)配置；只安装包不会自动配置 Tailwind。

默认安装稳定渠道 `latest`。Chat 精确依赖同次发布的基础库，已有项目应一起升级这两个包，并提交 lockfile；不要把 PR 的 `preview` / `pr-N` 当作稳定版。可先核对版本配对：

```bash
npm view @zoowork/design-system@latest version
npm view @zoowork/chat-ui@latest version dependencies
```

需要可复现的安装时，用上面查询到的 Chat 版本及其声明的基础库版本替换 `latest`，在依赖中固定准确版本。发布新版不会自动更新已部署的业务项目，升级、测试和部署由业务项目执行。

## 源码打包接入（可选）

仅在开发组件或验证未发布修改时使用以下方式；普通接入直接使用上面的 npm 安装。

使用 Node 24 / pnpm 10.26.2，从公开源码生成配套包：

```bash
git clone https://github.com/SerendipityOneInc/ZooWorkDesign.git
cd ZooWorkDesign/web
pnpm install --frozen-lockfile
pnpm build
pnpm pack:release
```

仓库根目录 `artifacts/release.json` 记录两个 tgz 的准确文件名、版本与完整性。将两个 tgz 复制到消费项目的 `vendor/`。在消费项目 `package.json` 合并下面配置，将占位符替换成这次生成的真实文件名，不覆盖项目已有配置：

```json
{
  "dependencies": {
    "@zoowork/design-system": "file:./vendor/<foundation-file>.tgz",
    "@zoowork/chat-ui": "file:./vendor/<chat-file>.tgz"
  },
  "pnpm": {
    "overrides": {
      "@zoowork/design-system": "file:./vendor/<foundation-file>.tgz"
    }
  }
}
```

再运行 `pnpm install`。Chat 精确依赖配套基础库；上述 override 让它也使用同一个本地 tgz，避免把本地候选与 registry 上的另一个版本混用。只使用基础库时可省略 Chat 和该 override。

从本地候选切回正式包时，按 npm 上的配套版本安装，并移除本地 file/override 配置。公开安装不需要发布 Token。不要把效果预览的开发包名、版本或 PR 候选标签当作正式版本；升级后提交自己项目的 lockfile。

## 样式与主题

在全局 CSS 的其他规则之前导入：

```css
@import 'tailwindcss';
@import '@zoowork/design-system/tailwind.css';
@import '@zoowork/design-system/brand.css';
/* 官网导航、页脚等组件需要 */
@import '@zoowork/design-system/marketing.css';
/* 仅安装了 chat-ui 时需要 */
@import '@zoowork/chat-ui/tailwind.css';
```

`tailwind.css` 的 `@source './dist/**/*.js'` 相对已安装包解析，因此不要求消费者硬编码 node_modules 路径。Tailwind 默认不扫描 node_modules，漏掉这一步会导致按钮、布局等失去样式。

`brand.css` 包含本地字体资源与品牌排版。所有资源都随 npm 包提供，不依赖外部产品的 public 目录。

```html
<html data-brand-theme="paper-focus">
```

深色模式用 `<html class="dark" data-brand-theme="paper-focus">`。React 与 React DOM 由消费项目提供，两个版本应一致。

## Vite

安装 Tailwind 4 和 `@tailwindcss/vite`，在 Vite plugins 中注册 `tailwindcss()`；在主入口 import 上述 CSS。无需设置组件源码 alias。导入组件来自 `@zoowork/design-system` / `@zoowork/chat-ui`。

## Next.js App Router

使用 Tailwind 4 的 `@tailwindcss/postcss` 插件。在根 layout 导入 globals.css 并设置根节点主题属性。

有事件处理、useState、聊天输入等交互的消费组件需要 `"use client"`。包的交互组件保留自己的 client 边界；无需将整个应用变成 client component。默认无需 transpilePackages，npm 包已经输出 JavaScript 和类型声明。

```tsx
'use client'

import { useState } from 'react'
import { Button, FocusModalityProvider } from '@zoowork/design-system'

export default function Example() {
  const [count, setCount] = useState(0)
  return <FocusModalityProvider>
    <Button onClick={() => setCount(count + 1)}>已创建 {count} 个</Button>
  </FocusModalityProvider>
}
```

## 组件、业务逻辑与聊天配置

[Chat 包内 README](../web/packages/chat-ui/README.md)提供可直接复用的完整会话示例、模型/思考强度接入和输入/上传/停止/只读约定。

组件提供视觉和交互。请求接口、鉴权、文件上传、消息发送、路由和持久化由消费项目接入。聊天渲染使用 `ChatUiProvider` 注入翻译、Markdown 等宿主能力；生产用法与类型定义在组件预览和包的 `.d.ts` 中可查。

## 可运行的最小示例

仓库的 [`web/fixtures/consumer`](../web/fixtures/consumer) 是同时覆盖 Vite 与 Next.js App Router 的实际消费示例，包括 20 个基础示例及完整 Chat 会话、发送/停止、附件重试、模型/思考强度保存、只读和窄屏深色状态。查看 [`app/chat-session-example.tsx`](../web/fixtures/consumer/app/chat-session-example.tsx)、[`app/demo.tsx`](../web/fixtures/consumer/app/demo.tsx)、[`app/globals.css`](../web/fixtures/consumer/app/globals.css) 和两个框架配置即可复用接入方式。

该目录是验证模板，包版本由验证脚本注入，不要直接在模板里安装或把它作为新的 workspace 应用。首次运行前，在仓库 `web/` 安装浏览器：

```bash
pnpm exec playwright install --with-deps chromium firefox webkit
pnpm build
pnpm pack:release
pnpm verify:consumer
```

本地消费者脚本默认使用已安装的 Google Chrome 作为 Chromium 验收浏览器；无 Chrome 时可用 `CI=1 pnpm verify:consumer` 使用上面安装的 Playwright Chromium。Firefox/WebKit 使用 Playwright 管理的浏览器。Linux 的系统依赖安装可能需要管理员权限。

脚本在临时项目中安装本次两个 tgz，并验证真实交互、样式与 SSR。临时测试中用覆盖指向配套基础包，避免意外连接另一个 registry 版本。

## 升级与兼容性

新功能或修复在设计系统仓库修改，通过 CI 后发布新版本。业务项目使用 `pnpm up @zoowork/design-system@<配套基础库版本> @zoowork/chat-ui@<Chat版本>` 显式升级，提交自己的 lockfile；不使用 Chat 时可省略第二个包。不要直接改 node_modules，也不要长期复制组件到业务仓库。

若消费项目启用了 pnpm `minimumReleaseAge`，刚发布的版本可能暂时被阻止。按该项目的依赖策略选择等待或对这次安装明确允许新版本，不全局关闭保护。
