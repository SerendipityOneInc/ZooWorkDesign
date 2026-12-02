import { describe, expect, it } from 'vitest'
import { chatReleaseCopy } from './chat-release'

describe('Chat build maturity', () => {
  it('treats stable builds as the default without status labels or acceptance notes', () => {
    expect(chatReleaseCopy('en', '1.0.0').stage).toBe('ready')
    expect(chatReleaseCopy('en', '1.0.0').label).toBeNull()
    expect(chatReleaseCopy('zh', '1.0.17').label).toBeNull()
    expect(chatReleaseCopy('en', '1.0.17').note).toBeNull()
  })
  it('keeps PR candidates distinct from both stable and legacy Alpha builds', () => {
    expect(chatReleaseCopy('en', '1.0.0-pr.1.123.1').label).toBe('Preview')
    expect(chatReleaseCopy('zh', '1.0.0-pr.1.123.1').label).toBe('预览版')
    expect(chatReleaseCopy('en', '0.1.0-alpha.62').label).toBe('Alpha')
    expect(chatReleaseCopy('en', '0.1.0-alpha.1.pr.16.123.1').label).toBe('Alpha')
    expect(chatReleaseCopy('en', 'unknown').stage).not.toBe('ready')
  })
})
