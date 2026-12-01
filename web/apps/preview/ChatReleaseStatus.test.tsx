import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { ChatReleaseHeading } from './ChatReleaseStatus'
import { PreviewLocaleProvider } from './locale'

vi.mock('../../packages/chat-ui/package.json', () => ({ version: '1.0.0' }))
afterEach(cleanup)

it.each([['en', 'Ready'], ['zh', '已就绪']] as const)('shows reviewed stable maturity in the %s catalog', (locale, label) => {
  const { container } = render(<PreviewLocaleProvider initialLocale={locale}><ChatReleaseHeading title="Chat session" /></PreviewLocaleProvider>)
  expect(screen.getByRole('heading', { name: 'Chat session' })).toBeVisible()
  expect(screen.getByText(label)).toBeVisible()
  expect(container).not.toHaveTextContent(/Alpha|Under construction|施工中|WIP/)
})
