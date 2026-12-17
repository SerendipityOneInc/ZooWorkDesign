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

  it('keeps catalog links on the deployment path and translates the visible demo', () => {
    vi.stubEnv('BASE_URL', '/ZooWorkDesign/')
    render(<HomePage initialLocale="en" />)
    for (const name of ['Explore components', 'Find your next building block', 'Browse the catalog']) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', '/ZooWorkDesign/?view=components&lang=en#purpose')
    }
    fireEvent.click(screen.getByRole('button', { name: 'EN — English. Switch to Chinese (Simplified).' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('让好想法')
    expect(screen.getByRole('link', { name: '浏览组件' })).toHaveAttribute('href', '/ZooWorkDesign/?view=components&lang=zh#purpose')
    expect(screen.getByRole('textbox', { name: '试用消息输入框' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '导航菜单' }))
    const mobile = within(screen.getByRole('navigation', { name: '移动端导航' }))
    expect(mobile.getByRole('link', { name: 'React 组件' })).toHaveAttribute('href', '/ZooWorkDesign/?view=components&lang=zh#purpose')
  })

  it.each([
    ['en', 'Open in Figma Community', 'Navigation menu', 'Mobile navigation', 'Footer'],
    ['zh', '在 Figma Community 中打开', '导航菜单', '移动端导航', '页脚'],
  ] as const)('links directly to the public Figma kit in %s', (locale, action, toggle, menu, footer) => {
    const { container } = render(<HomePage initialLocale={locale} />)
    const url = 'https://www.figma.com/community/file/1714195269611998107/zooworkdesign-react-web-chat-ui'
    fireEvent.click(screen.getByRole('button', { name: toggle }))
    const mobile = within(screen.getByRole('navigation', { name: menu }))
    const bottom = within(screen.getByRole('navigation', { name: footer }))
    expect(mobile.getByRole('link', { name: 'Figma Community' })).toHaveAttribute('href', url)
    expect(screen.getByRole('link', { name: action })).toHaveAttribute('href', url)
    expect(bottom.getByRole('link', { name: 'Figma Community' })).toHaveAttribute('href', url)
    expect(container).not.toHaveTextContent(/public release in preparation|正在准备中|公开发布准备中/i)
  })

  it('offers public npm installation in both languages', () => {
    const { container } = render(<HomePage initialLocale="en" />)
    expect(screen.getByLabelText('Install from npm')).toHaveTextContent('npm install @zoowork/design-system @zoowork/chat-ui')
    expect(container).not.toHaveTextContent(/Chat UI · Alpha|Under construction|施工中/)
    expect(screen.queryByText('Alpha', { exact: true })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'EN — English. Switch to Chinese (Simplified).' }))
    expect(screen.getByLabelText('npm 安装')).toHaveTextContent('npm install @zoowork/design-system @zoowork/chat-ui')
    expect(container).not.toHaveTextContent('Chat UI 保持 Alpha')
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

  it('lets visitors try the hero palette and controls without changing the page theme', () => {
    render(<HomePage initialLocale="en" />)
    const scene = screen.getByRole('region', { name: 'Interactive component composition' })
    fireEvent.click(within(scene).getByRole('radio', { name: 'Moss' }))
    expect(scene).toHaveClass('home-palette-moss')
    expect(within(scene).getByRole('radio', { name: 'Violet' })).not.toBeChecked()
    const automate = within(scene).getByRole('switch', { name: 'A little automation' })
    fireEvent.click(automate)
    expect(automate).toHaveAttribute('aria-checked', 'false')
    fireEvent.click(within(scene).getByRole('checkbox', { name: 'Give that idea a try' }))
    expect(within(scene).getByRole('checkbox')).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByRole('link', { name: 'ZooWorkDesign home' })).toBeInTheDocument()
  })
})
