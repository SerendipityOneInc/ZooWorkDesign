<div align="center">

# ZooWorkDesign

**Build clear, beautiful interfaces for your tools and agents.**

English · [简体中文](README-zh_CN.md)

[Website](https://serendipityoneinc.github.io/ZooWorkDesign/) · [GitHub Releases](https://github.com/SerendipityOneInc/ZooWorkDesign/releases) · [Figma Community](https://www.figma.com/community/file/1714195269611998107/zooworkdesign-react-web-chat-ui) · [Release links](docs/RELEASES.md) · [Components](docs/COMPONENTS.md) · [Quick start](docs/QUICK_START.md) · [Integration](docs/CONSUMING.md) · [Changelog](web/packages/design-system/CHANGELOG.md)

![React 19](https://img.shields.io/badge/React-19-34322d?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-typed-34322d?style=flat-square)
![Apache 2.0](https://img.shields.io/badge/code-Apache_2.0-5b50ce?style=flat-square)
![Chat UI Ready](https://img.shields.io/badge/Chat_UI-Ready-34322d?style=flat-square)

</div>

[![ZooWorkDesign — real components, shared themes and agent interfaces](docs/assets/readme-hero.png)](docs/PREVIEW.md)

ZooWorkDesign combines foundations, forms, navigation, data display, feedback, layouts and chat patterns into a shared React Web library. Use individual components or compose a complete workspace. The preview renders the same packages you install.

- Paper Focus light/dark themes, typography, spacing, icons and original illustrations.
- Typed components, keyboard interactions and reusable workspace patterns.
- A separate Chat UI package for composers, messages, attachments, pickers and sessions.
- English/Chinese examples, 20 component guides, Vite and Next.js integration.
- Source, notices and exact artwork licensing scope included with each package.

## Release status and installation

**The foundation and Chat UI packages are publicly available on npm.** Install them in your React application without organization access or a publishing token. [Official release links](docs/RELEASES.md) connect the website, npm packages, source and design kit.

Use React 19 with matching React DOM and Tailwind CSS 4. Chat requires React and React DOM >=19.2.7 within React 19.

```bash
npm install @zoowork/design-system @zoowork/chat-ui
```

Chat is optional; install only `@zoowork/design-system` for foundation components. Use the stable `latest` channel and upgrade the pair together: Chat declares its exact foundation dependency. Commit your application's lockfile. [Integration](docs/CONSUMING.md) covers npm/pnpm, styles, Vite and Next.js; [source packaging](docs/CONSUMING.md#源码打包接入可选) is available for local development.

```css
@import 'tailwindcss';
@import '@zoowork/design-system/tailwind.css';
@import '@zoowork/design-system/brand.css';
/* Website components */
@import '@zoowork/design-system/marketing.css';
/* If Chat UI is installed */
@import '@zoowork/chat-ui/tailwind.css';
```

Set `data-brand-theme="paper-focus"` on your HTML root; add `class="dark"` for dark mode. Configure Tailwind's Vite or PostCSS plugin. Read [integration](docs/CONSUMING.md) for the complete setup.

```tsx
import { Button, Card, CardContent, CardHeader, CardTitle } from '@zoowork/design-system'

export function AgentCard() {
  return <Card>
    <CardHeader><CardTitle>Market brief</CardTitle></CardHeader>
    <CardContent><Button>Open agent</Button></CardContent>
  </Card>
}
```

## Build with Codex or Claude Code

Open your project and give your agent this prompt:

```text
Use https://github.com/SerendipityOneInc/ZooWorkDesign to build a team task board.
Include navigation, search, task cards, status filters and a create-task dialog.
Read README.md and docs/CONSUMING.md, check the current release status,
and install @zoowork/design-system and, when needed, @zoowork/chat-ui from npm,
and inspect their APIs and types. Reuse the theme and interactions, use clearly
labelled sample data, verify the build and key interactions, then start a preview.
For an existing app, preserve its routes, data integration and working features.
```

The library provides UI. Authentication, business permissions, APIs, routing, uploads and persistence belong to your application. Native iOS/macOS and Vue components are not included. See [support](docs/SUPPORT.md).

## Packages

| Package | Distribution | Content |
| --- | --- | --- |
| [`@zoowork/design-system`](https://www.npmjs.com/package/@zoowork/design-system) | Public npm · latest | Foundations, components, layouts and themes |
| [`@zoowork/chat-ui`](https://www.npmjs.com/package/@zoowork/chat-ui) | Public npm · latest | Composers, messages, pickers and complete sessions |

Check the published npm versions and Chat’s exact foundation dependency; [release links](docs/RELEASES.md) explain how to verify the pair and website source. PR artifacts are candidates, not stable releases. Update and commit your application's lockfile deliberately. [Complete Chat integration and state contract](web/packages/chat-ui/README.md).

## Develop locally

```bash
git clone https://github.com/SerendipityOneInc/ZooWorkDesign.git
cd ZooWorkDesign/web
pnpm install --frozen-lockfile
pnpm dev
```

Use Node 24 and pnpm 10.26.2. Vite prints the local URL. The catalog consumes compiled public entrypoints; rebuild the packages after editing their source.

```bash
pnpm build
pnpm typecheck
pnpm lint
pnpm test
pnpm test:release
pnpm build:preview
pnpm pack:release
pnpm exec playwright install --with-deps chromium firefox webkit
pnpm verify:consumer
```

Local consumer verification uses installed Google Chrome by default; if unavailable, run `CI=1 pnpm verify:consumer` to use Playwright Chromium. Firefox and WebKit use the installed Playwright browsers. Consumers can build from source and install both generated tgz files; see [integration](docs/CONSUMING.md). CI verifies real package installation, CSS, assets, keyboard interactions and Next.js server/client boundaries.

## Design resources and licenses

- Code and CSS: [Apache-2.0](LICENSE).
- Explicitly listed original artwork: [CC BY 4.0](DESIGN_ASSETS.md), credited to **ZooWork Design System · Design by Lynn Zhuang**.
- Fonts and third-party code retain their original licenses and authorship: [notices](THIRD_PARTY_NOTICES.md), [scope](LICENSING.md).
- Brand marks are excluded from the general artwork grant. See the [design kit and reuse guide](docs/FIGMA.md) for details.

[Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Theming](docs/THEMING.md) · [Publishing](docs/PUBLISHING.md)
