import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { describe, expect, it } from 'vitest'

import { CHANGELOG_ENTRIES, DESIGN_SYSTEM_VERSION } from './changelog'

const packageRoot = join(dirname(fileURLToPath(import.meta.url)), '..')
const packageJson = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8')) as {
  version: string
}
const markdown = readFileSync(join(packageRoot, 'CHANGELOG.md'), 'utf8')
describe('ZooWorkDesign public release history', () => {
  it('matches the installed package version and includes public distribution notes', () => {
    expect(packageJson.version).toBe(DESIGN_SYSTEM_VERSION)
    const milestone = CHANGELOG_ENTRIES.find(entry => entry.version === '3.0.110')
    const release = 'https://github.com/SerendipityOneInc/ZooWorkDesign/releases/tag/v3.0.110'
    expect(milestone?.revision?.href).toBe(release)
    expect(milestone?.date).toBe('2026-12-17')
    expect(markdown).toContain(`## [3.0.110](${release})`)
    const chatMarkdown = readFileSync(join(packageRoot, '../chat-ui/CHANGELOG.md'), 'utf8')
    expect(chatMarkdown).toContain(`## [1.0.49](${release})`)
    expect(markdown).toContain('@zoowork/design-system')
    expect(milestone?.changes.added?.join(' ')).toContain('公开包名')
    expect(milestone?.changes.added?.join(' ')).toContain('Chat UI 1.0.49')
  })

  it('does not expose internal repository links as public release history', () => {
    expect(markdown).not.toMatch(/ecap-workspace|Zoowork-design-system/)
    for (const entry of CHANGELOG_ENTRIES) {
      for (const link of [entry.pr, entry.revision]) {
        if (link) expect(link.href.startsWith('https://github.com/SerendipityOneInc/ZooWorkDesign/')).toBe(true)
      }
    }
  })
})
