import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { HomePage } from './HomePage'

afterEach(() => { vi.useRealTimers(); vi.unstubAllEnvs() })

describe('builder homepage', () => {
  it('closes mobile navigation on Escape when a pointer click does not focus the trigger', () => {
    render(<HomePage initialLocale="en" />)
    const toggle = screen.getByRole('button', { name: 'Navigation menu' })
    fireEvent.click(toggle)
    expect(toggle).not.toHaveFocus()
    expect(screen.getByRole('navigation', { name: 'Mobile navigation' })).toBeInTheDocument()
    fireEvent.keyDown(document.body, { key: 'Escape' })
    expect(screen.queryByRole('navigation', { name: 'Mobile navigation' })).not.toBeInTheDocument()
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveFocus()

    const editor = screen.getByRole('textbox', { name: 'Try the message composer' })
    editor.focus()
    fireEvent.keyDown(editor, { key: 'Escape' })
    expect(editor).toHaveFocus()
  })

  it('presents the three storyboard frames between the film and the demos with their own destinations', () => {
    vi.stubEnv('BASE_URL', '/ZooWorkDesign/')
    const { container } = render(<HomePage initialLocale="en" />)
    const frames = container.querySelectorAll<HTMLElement>('section.home-frame')
    const catalog = '/ZooWorkDesign/?view=components&lang=en#'
    const expected = [
      ['story-radius', 'radius.jpg', catalog + 'color'],
      ['story-button', 'button-spec.jpg', catalog + 'button'],
      ['story-index', 'design-index.jpg', 'https://www.figma.com/community/file/1714195269611998107/zooworkdesign-react-web-chat-ui'],
    ]
    expect(frames).toHaveLength(expected.length)
    expect(container.querySelector('.home-film')).toAppearBefore(frames[0])
    expected.forEach(([id, image, href], index) => {
      const frame = frames[index]
      expect(frame.id).toBe(id)
      expect(frame.querySelector('.home-frame-steps')).not.toBeInTheDocument()
      expect(frame.querySelector('.home-frame-art img')).toHaveAttribute('src', '/ZooWorkDesign/assets/home/' + image)
      const clip = frame.querySelector('.home-frame-art video')
      expect(clip).toHaveAttribute('src', `/ZooWorkDesign/videos/${id}.mp4`)
      expect(clip).toMatchObject({ muted: true, playsInline: true, loop: true, autoplay: false, preload: 'none' })
      expect(frame.querySelector('.home-frame-link')).toHaveAttribute('href', href)
    })
    expect(frames[frames.length - 1]).toAppearBefore(screen.getByRole('main'))
  })

  it('keeps catalog links on the deployment path and translates the visible demo', () => {
    vi.stubEnv('BASE_URL', '/ZooWorkDesign/')
    render(<HomePage initialLocale="en" />)
    const main = within(screen.getByRole('main'))
    const hero = within(main.getByRole('region', { name: /React components/ }))
    const film = screen.getByLabelText(/Room for You/)
    const header = screen.getByRole('link', { name: 'ZooWorkDesign home' }).closest('header')!
    expect(header).toAppearBefore(film)
    expect(film).toAppearBefore(screen.getByRole('main'))
    expect(screen.getByRole('main')).toHaveAttribute('id', 'home-main')
    expect(screen.queryByText('Enter site')).not.toBeInTheDocument()
    const nav = within(screen.getByRole('navigation', { name: 'Main navigation' }))
    expect(nav.getAllByRole('link')).toHaveLength(5)
    expect(nav.getByRole('link', { name: 'Components' })).toHaveAttribute('href', '/ZooWorkDesign/?view=components&lang=en#purpose')
    expect(nav.getByRole('link', { name: 'Chat UI' })).toHaveAttribute('href', '/ZooWorkDesign/?view=components&lang=en#chat-session')
    expect(nav.getByRole('link', { name: 'Figma' })).toHaveAttribute('href', 'https://www.figma.com/community/file/1714195269611998107/zooworkdesign-react-web-chat-ui')
    expect(nav.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://github.com/SerendipityOneInc/ZooWorkDesign')
    expect(nav.getByRole('link', { name: 'Get started' })).toHaveAttribute('href', '#get-started')
    expect(film).toHaveAttribute('src', '/ZooWorkDesign/videos/room-for-you.mp4')
    expect(film).toHaveAttribute('poster', '/ZooWorkDesign/assets/home/room-for-you.jpg')
    expect(hero.getByRole('link', { name: 'Explore components' })).toHaveAttribute('href', '/ZooWorkDesign/?view=components&lang=en#purpose')
    expect(hero.getByRole('link', { name: 'Try Chat UI' })).toHaveAttribute('href', '#examples')
    expect(hero.getByRole('link', { name: 'Setup guide' })).toHaveAttribute('href', '#get-started')
    expect(main.getByRole('link', { name: 'Inputs' })).toHaveAttribute('href', '/ZooWorkDesign/?view=components&lang=en#form')
    expect(main.getByRole('link', { name: 'Browse the catalog' })).toHaveAttribute('href', '/ZooWorkDesign/?view=components&lang=en#purpose')
    const footer = within(screen.getByRole('navigation', { name: 'Footer' }).closest('footer')!)
    expect(footer.getByRole('button', { name: 'Switch to dark mode' })).toBeInTheDocument()
    fireEvent.click(footer.getByRole('button', { name: 'EN — English. Switch to Chinese (Simplified).' }))
    expect(screen.queryByText('进入官网')).not.toBeInTheDocument()
    expect(nav.getByRole('link', { name: '组件' })).toHaveAttribute('href', '/ZooWorkDesign/?view=components&lang=zh#purpose')
    expect(nav.getByRole('link', { name: 'Chat UI' })).toHaveAttribute('href', '/ZooWorkDesign/?view=components&lang=zh#chat-session')
    expect(nav.getByRole('link', { name: '接入指南' })).toHaveAttribute('href', '#get-started')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('工具与 AI 助手')
    expect(hero.getByRole('link', { name: '浏览组件' })).toHaveAttribute('href', '/ZooWorkDesign/?view=components&lang=zh#purpose')
    expect(screen.getByRole('textbox', { name: '试用消息输入框' })).toBeInTheDocument()
    expect(hero.getByRole('link', { name: '试用 Chat UI' })).toHaveAttribute('href', '#examples')
    expect(screen.getByRole('link', { name: '对话输入框' })).toHaveAttribute('href', '/ZooWorkDesign/?view=components&lang=zh#chat-composer')
    fireEvent.click(screen.getByRole('button', { name: '导航菜单' }))
    const mobile = within(screen.getByRole('navigation', { name: '移动端导航' }))
    expect(mobile.getByRole('link', { name: 'React 组件' })).toHaveAttribute('href', '/ZooWorkDesign/?view=components&lang=zh#purpose')
  })

  it.each([
    ['en', 'Footer'],
    ['zh', '页脚'],
  ] as const)('keeps the shortcut, resource and footer destinations in %s', (locale, footerLabel) => {
    vi.stubEnv('BASE_URL', '/ZooWorkDesign/')
    render(<HomePage initialLocale={locale} />)
    const main = screen.getByRole('main')
    const catalog = `/ZooWorkDesign/?view=components&lang=${locale}#`
    const repository = 'https://github.com/SerendipityOneInc/ZooWorkDesign'
    const figma = 'https://www.figma.com/community/file/1714195269611998107/zooworkdesign-react-web-chat-ui'
    const destinations = (section: HTMLElement) =>
      within(section).getAllByRole('link').map(link => link.getAttribute('href')).sort()
    const shortcuts = main.querySelector<HTMLElement>('.home-shortcuts')!
    expect(destinations(shortcuts)).toEqual(
      ['button', 'form', 'tabs', 'table', 'dialog', 'chat-composer'].map(id => catalog + id).sort(),
    )
    const resources = main.querySelector<HTMLElement>('#design-resources')!
    expect(destinations(resources)).toEqual([catalog + 'purpose', catalog + 'color', figma].sort())
    const footerNav = screen.getByRole('navigation', { name: footerLabel })
    expect(destinations(footerNav)).toEqual([
      repository + '/blob/main/docs/RELEASES.md', repository + '/blob/main/docs/CONSUMING.md',
      figma, catalog + 'changelog', '/ZooWorkDesign/assets/licenses/index.html', repository,
    ].sort())
    const backToFilm = footerNav.closest('footer')!.querySelector<HTMLAnchorElement>('a[href="#top"]')
    expect(backToFilm).toHaveAccessibleName()
    expect(footerNav).not.toContainElement(backToFilm)
  })

  it.each([
    ['en', 'Open in Figma Community', 'Navigation menu', 'Mobile navigation', 'Footer'],
    ['zh', '在 Figma Community 中打开', '导航菜单', '移动端导航', '页脚'],
  ] as const)('links directly to the public Figma kit in %s', (locale, action, toggle, menu, footer) => {
    const { container } = render(<HomePage initialLocale={locale} />)
    const url = 'https://www.figma.com/community/file/1714195269611998107/zooworkdesign-react-web-chat-ui'
    const main = within(screen.getByRole('main'))
    expect(main.getByRole('link', { name: locale === 'en' ? 'Figma kit' : 'Figma 设计文件' })).toHaveAttribute('href', url)
    fireEvent.click(screen.getByRole('button', { name: toggle }))
    const mobile = within(screen.getByRole('navigation', { name: menu }))
    const bottom = within(screen.getByRole('navigation', { name: footer }))
    expect(mobile.getByRole('link', { name: 'Figma Community' })).toHaveAttribute('href', url)
    expect(main.getByRole('link', { name: action })).toHaveAttribute('href', url)
    expect(bottom.getByRole('link', { name: 'Figma Community' })).toHaveAttribute('href', url)
    expect(container).not.toHaveTextContent(/public release in preparation|正在准备中|公开发布准备中/i)
  })

  it('offers public npm installation in both languages', () => {
    const { container } = render(<HomePage initialLocale="en" />)
    const setup = within(container.querySelector<HTMLElement>('#get-started')!)
    expect(setup.getByLabelText('Install from npm', { selector: 'pre' })).toHaveTextContent('npm install @zoowork/design-system @zoowork/chat-ui')
    expect(container).not.toHaveTextContent(/Chat UI · Alpha|Under construction|施工中/)
    expect(screen.queryByText('Alpha', { exact: true })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'EN — English. Switch to Chinese (Simplified).' }))
    expect(setup.getByLabelText('npm 安装', { selector: 'pre' })).toHaveTextContent('npm install @zoowork/design-system @zoowork/chat-ui')
    expect(container).not.toHaveTextContent('Chat UI 保持 Alpha')
  })

  it('switches between copyable React and CSS setup examples', () => {
    const { container } = render(<HomePage initialLocale="en" />)
    const setup = within(container.querySelector<HTMLElement>('#get-started')!)
    const react = setup.getByRole('tabpanel', { name: 'React' })
    expect(react).toHaveTextContent('@zoowork/design-system')
    expect(within(react).getByRole('button', { name: /copy/i })).toBeEnabled()
    fireEvent.mouseDown(setup.getByRole('tab', { name: 'CSS' }), { button: 0, ctrlKey: false })
    const css = setup.getByRole('tabpanel', { name: 'CSS' })
    expect(css).toHaveTextContent('@zoowork/chat-ui/tailwind.css')
    expect(within(css).getByRole('button', { name: /copy/i })).toBeEnabled()
  })

  it('runs a local reply, cancels pending replies, and resets the selected conversation', () => {
    vi.useFakeTimers()
    render(<HomePage initialLocale="en" />)
    const demo = within(screen.getByRole('region', { name: 'Interactive agent demo' }))
    const editor = demo.getByRole('textbox', { name: 'Try the message composer' })
    const enter = (text: string) => {
      editor.textContent = text
      fireEvent.input(editor)
      fireEvent.click(demo.getByRole('button', { name: 'Send message' }))
    }
    enter('Build my own tool')
    expect(demo.getByRole('log')).toHaveTextContent('Build my own tool')
    expect(demo.getByRole('button', { name: 'Stop generation' })).toBeInTheDocument()
    fireEvent.click(demo.getByRole('button', { name: 'Stop generation' }))
    act(() => { vi.advanceTimersByTime(2000) })
    expect(demo.queryByText(/this reply is a local demo/)).not.toBeInTheDocument()
    expect(demo.getByRole('status')).toHaveTextContent('Demo reply stopped')
    enter('Try again')
    act(() => { vi.advanceTimersByTime(2000) })
    expect(demo.getByText(/this reply is a local demo/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Research notes' }))
    expect(demo.getByRole('log')).toHaveTextContent('user interviews')
    expect(demo.queryByText('Build my own tool')).not.toBeInTheDocument()
  })

  it('leads from the conversation to resources and setup without a second demo', () => {
    const { container } = render(<HomePage initialLocale="en" />)
    expect(container.querySelector('#capabilities')).not.toBeInTheDocument()
    expect(Array.from(container.querySelectorAll('main h2'), heading => heading.closest('section')?.id))
      .toEqual(['examples', 'design-resources', 'get-started'])
    fireEvent.click(screen.getByRole('button', { name: 'Navigation menu' }))
    const menu = within(screen.getByRole('navigation', { name: 'Mobile navigation' }))
    expect(menu.getByRole('link', { name: 'Try Chat UI' })).toHaveAttribute('href', '#examples')
    expect(container.querySelector('a[href="#capabilities"]')).not.toBeInTheDocument()
  })
})
