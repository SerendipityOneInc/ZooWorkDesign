import { useEffect, useRef, useState } from 'react'
import { ArrowUpRightIcon, Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline'
import { Button } from '@zoowork/design-system'
import { SiteBrand } from '../SiteBrand'
import { useChatCopy } from '../chat-ui/shared'
import { previewBase } from '../preview-assets'
import { catalogHref, figmaCommunityUrl, getStartedHref, repository } from './links'

export function HomeHeader() {
  const { locale, c } = useChatCopy()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [onGuide, setOnGuide] = useState(false)
  useEffect(() => {
    const guide = document.getElementById('get-started')
    if (!guide || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(([entry]) => setOnGuide(entry.intersectionRatio >= .5), { threshold: .5 })
    observer.observe(guide)
    return () => observer.disconnect()
  }, [])
  const trigger = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!mobileOpen) return
    const desktop = window.matchMedia('(min-width: 851px)')
    const close = () => setMobileOpen(false)
    const onEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      event.preventDefault()
      close()
      trigger.current?.focus()
    }
    // In WebKit a pointer click may not focus the trigger.
    document.addEventListener('keydown', onEscape)
    desktop.addEventListener('change', close)
    return () => {
      document.removeEventListener('keydown', onEscape)
      desktop.removeEventListener('change', close)
    }
  }, [mobileOpen])
  const groups = [
    { title: c('Components', '组件'), items: [
      { title: c('React components', 'React 组件'), href: catalogHref(locale) },
      { title: 'Chat UI', href: catalogHref(locale, 'chat-session') },
      { title: c('Foundations', '基础规范'), href: catalogHref(locale, 'color') },
      { title: c('Try Chat UI', '试用 Chat UI'), href: '#examples' },
    ] },
    { title: c('Resources', '资源'), items: [
      { title: c('Get started', '接入指南'), href: getStartedHref() },
      { title: 'Figma Community', href: figmaCommunityUrl },
      { title: 'GitHub', href: repository },
      { title: c('Releases', '版本发布'), href: `${repository}/blob/main/docs/RELEASES.md` },
      { title: c('Changelog', '更新记录'), href: catalogHref(locale, 'changelog') },
    ] },
  ]
  return <header className="home-header" data-menu-open={mobileOpen}>
    <div className="home-header-inner">
      <a className="home-brand" href={`${previewBase()}?lang=${locale}`} aria-label={c('ZooWorkDesign home', 'ZooWorkDesign 首页')}><SiteBrand /></a>
      <nav className="home-nav" aria-label={c('Main navigation', '主导航')}>
        <a href={catalogHref(locale)}>{c('Components', '组件')}</a>
        <a href={catalogHref(locale, 'chat-session')}>Chat UI</a>
        <a href={figmaCommunityUrl} target="_blank" rel="noopener noreferrer">Figma</a>
        <a href={repository} target="_blank" rel="noopener noreferrer">GitHub</a>
        <a href={getStartedHref()} aria-current={onGuide ? 'location' : undefined}>{c('Get started', '接入指南')}</a>
      </nav>
      <Button ref={trigger} variant="ghost" size="icon-sm" className="home-menu-toggle"
        aria-label={c('Navigation menu', '导航菜单')} aria-expanded={mobileOpen} aria-controls="home-mobile-nav"
        onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <XMarkIcon /> : <Bars3Icon />}</Button>
    </div>
    {mobileOpen && <nav id="home-mobile-nav" className="home-mobile-nav" aria-label={c('Mobile navigation', '移动端导航')}>
      {groups.map(group => <div key={group.title}>
        <p>{group.title}</p>
        {group.items.map(item => <a key={item.title} href={item.href} onClick={() => setMobileOpen(false)}>{item.title}<ArrowUpRightIcon /></a>)}
      </div>)}
    </nav>}
  </header>
}
