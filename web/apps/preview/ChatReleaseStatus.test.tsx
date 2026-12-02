import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { ChatReleaseBadge, ChatReleaseHeading } from './ChatReleaseStatus'
import { PreviewLocaleProvider } from './locale'

vi.mock('../../packages/chat-ui/package.json', () => ({ version: '1.0.0' }))
afterEach(cleanup)

it.each(['en', 'zh'] as const)('keeps stable %s catalog headings and navigation free of release badges', locale => {
  const { container } = render(<PreviewLocaleProvider initialLocale={locale}><ChatReleaseHeading title="Chat session" /><ChatReleaseBadge compact /></PreviewLocaleProvider>)
  expect(screen.getByRole('heading', { name: 'Chat session' })).toBeVisible()
  expect(container.querySelector('.pv-release-badge')).toBeNull()
  expect(container.querySelector('.pv-release-note')).toBeNull()
  expect(container).not.toHaveTextContent(/Ready|已就绪|已完成验收|Alpha|Under construction|施工中|WIP/)
})
