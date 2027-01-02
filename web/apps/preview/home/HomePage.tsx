import { previewBase } from '../preview-assets'
import { useEffect } from 'react'
import { ArrowDownIcon, ArrowRightIcon, ArrowUpIcon, ArrowUpRightIcon, MoonIcon, SunIcon } from '@heroicons/react/24/outline'
import { Button, FocusModalityProvider } from '@zoowork/design-system'
import { ComponentMark, Orbit, ResourceMark } from './HomeGraphics'
import { PreviewLocaleProvider, type PreviewLocale } from '../locale'
import { useChatCopy } from '../chat-ui/shared'
import { HomeAgentDemo } from './HomeAgentDemo'
import { HomeHeader } from './HomeHeader'
import { HomeSetup } from './HomeSetup'
import { HomeStoryboard } from './HomeStoryboard'
import { HomeReveal } from './HomeReveal'
import { homeSections, previewEntry } from '../preview-view'
import { SiteBrand } from '../SiteBrand'
import { LanguageSelector } from '../LanguageSelector'
import { usePreviewTheme } from '../usePreviewTheme'
import { catalogHref, figmaCommunityUrl, getStartedHref, repository } from './links'
import './home.css'
import './home-hero.css'
import './home-demo.css'
import './home-resources.css'

export function HomePage({ initialLocale }: { initialLocale?: PreviewLocale } = {}) {
  return <PreviewLocaleProvider initialLocale={initialLocale}><FocusModalityProvider><HomeContent /></FocusModalityProvider></PreviewLocaleProvider>
}

function HomeContent() {
  const { c } = useChatCopy()
  useEffect(() => {
    const anchor = window.location.hash.slice(1) || previewEntry(window.location.pathname)
    // Keep existing links to the retired checklist on the live demo.
    const section = anchor === 'capabilities' ? 'examples' : anchor
    if (!homeSections.includes(section)) return
    const frame = requestAnimationFrame(() => document.getElementById(section)?.scrollIntoView({ behavior: 'instant' }))
    return () => cancelAnimationFrame(frame)
  }, [])
  return <div className="home-page" id="top">
    <a className="home-skip-link" href="#home-main">{c('Skip to content', '跳到正文')}</a>
    <HomeHeader />
    <HomeStoryboard />
    <HomeDocument />
  </div>
}

function HomeDocument() {
  const { c } = useChatCopy()
  return <div className="home-document">
    <main id="home-main" tabIndex={-1}>
      <HomeIntro />
      <section className="home-showcase" id="examples" aria-label={c('Built with ZooWorkDesign', '使用 ZooWorkDesign 搭建')}>
        <HomeAgentDemo />
      </section>
      <HomeResources />
      <HomeSetup />
    </main>
    <HomeFooter />
  </div>
}

function HomeIntro() {
  const { locale, c } = useChatCopy()
  const shortcuts = [
    ['button', c('Button', '按钮')],
    ['form', c('Inputs', '输入框')],
    ['tabs', c('Tabs', '标签页')],
    ['table', c('Table', '表格')],
    ['dialog', c('Dialog', '对话框')],
    ['chat-composer', c('Chat composer', '对话输入框')],
  ] as const
  return <div className="home-intro">
    <section className="home-hero home-container" aria-labelledby="home-title">
      <div className="home-hero-copy">
        <h1 id="home-title">{c('React components', '用 React 构建')}{' '}<span>{c('for tools & agents.', '工具与 AI 助手')}</span></h1>
        <p>{c(
          'Design workspaces and AI chat in Figma, then build them in React with the same open-source components.',
          '用同一套开源组件，在 Figma 里设计工作台和对话界面，在 React 里实现。',
        )}</p>
        <div className="home-hero-actions">
          <a href={catalogHref(locale)}>{c('Explore components', '浏览组件')}<ArrowRightIcon /></a>
          <a href="#examples">{c('Try Chat UI', '试用 Chat UI')}<ArrowDownIcon /></a>
        </div>
        <div className="home-hero-links">
          <a href={getStartedHref()}>{c('Setup guide', '接入指南')}<ArrowDownIcon /></a>
          <a href={figmaCommunityUrl} target="_blank" rel="noopener noreferrer">{c('Figma kit', 'Figma 设计文件')}<ArrowUpRightIcon /></a>
        </div>
      </div>
      <Orbit />
    </section>
    <nav className="home-shortcuts home-container" aria-label={c('Component shortcuts', '常用组件快捷入口')}>
      {shortcuts.map(([id, label]) => (
        <a key={id} href={catalogHref(locale, id)}><ComponentMark kind={id} />{label}</a>
      ))}
    </nav>
  </div>
}

function HomeResources() {
  const { locale, c } = useChatCopy()
  const resources = [
    {
      id: 'catalog', title: c('Component catalog', '组件目录'),
      copy: c('Try each state and copy the React code.', '试用组件的不同状态，复制 React 示例代码。'),
      action: c('Browse the catalog', '浏览组件目录'), href: catalogHref(locale),
    },
    {
      id: 'tokens', title: c('Design tokens', '设计变量'),
      copy: c('Find colors, type, spacing and radii.', '查找颜色、字体、间距和圆角规范。'),
      action: c('Explore foundations', '查看基础规范'), href: catalogHref(locale, 'color'),
    },
    {
      id: 'kit', title: c('Figma design kit', 'Figma 设计文件'),
      copy: c('Duplicate components, themes and chat layouts in Figma.', '在 Figma 里复制组件、主题和对话布局。'),
      action: c('Open in Figma Community', '在 Figma Community 中打开'), href: figmaCommunityUrl,
    },
  ] as const
  return <section className="home-resources home-container" id="design-resources" aria-labelledby="home-resources-title">
    <h2 id="home-resources-title">{c('Resources', '设计资源')}</h2>
    <HomeReveal className="home-resource-list">
      {resources.map(({ id, title, copy, href, action }) => (
        <a key={id} href={href} aria-label={action} target={id === 'kit' ? '_blank' : undefined} rel="noopener noreferrer">
          <ResourceMark kind={id} />
          <h3>{title}</h3>
          <p>{copy}</p>
          <ArrowUpRightIcon />
        </a>
      ))}
    </HomeReveal>
  </section>
}

function HomeFooter() {
  const { locale, c } = useChatCopy()
  const { dark, setAppearance } = usePreviewTheme()
  return <footer className="home-footer">
    <div className="home-container">
      <div className="home-footer-tools">
        <nav aria-label={c('Footer', '页脚')}>
          <div>
            <a href={`${repository}/blob/main/docs/CONSUMING.md`} target="_blank" rel="noopener noreferrer">{c('Documentation', '接入文档')}</a>
            <a href={`${repository}/blob/main/docs/RELEASES.md`} target="_blank" rel="noopener noreferrer">{c('Releases', '版本发布')}</a>
          </div>
          <div>
            <a href={catalogHref(locale, 'changelog')}>{c('Changelog', '更新记录')}</a>
            <a href={`${previewBase()}assets/licenses/index.html`}>{c('Credits & licenses', '署名与许可')}</a>
          </div>
          <div>
            <a href={figmaCommunityUrl} target="_blank" rel="noopener noreferrer">Figma Community<ArrowUpRightIcon /></a>
            <a href={repository} target="_blank" rel="noopener noreferrer">GitHub<ArrowUpRightIcon /></a>
          </div>
        </nav>
        <div className="home-preferences">
          <Button variant="ghost" size="icon-lg" onClick={() => setAppearance(dark ? 'light' : 'dark')}
            aria-label={dark ? c('Switch to light mode', '切换为浅色模式') : c('Switch to dark mode', '切换为深色模式')}>
            {dark ? <SunIcon /> : <MoonIcon />}
          </Button>
          <LanguageSelector />
          <a href="#top">{c('Back to top', '回到顶部')}<ArrowUpIcon /></a>
        </div>
      </div>
      <SiteBrand />
    </div>
  </footer>
}
