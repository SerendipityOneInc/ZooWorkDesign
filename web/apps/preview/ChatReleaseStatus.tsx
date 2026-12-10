import { Badge } from '@zoowork/design-system'
import { usePreviewLocale } from './locale'
import { chatReleaseCopy } from './chat-release'

/** Documentation status; never added to the product components themselves. */
export function ChatReleaseBadge({ compact = false }: { compact?: boolean }) {
  const { locale } = usePreviewLocale()
  const release = chatReleaseCopy(locale)
  if (!release.label) return null
  return <Badge variant={release.variant} className="pv-release-badge" data-compact={compact || undefined}>
    <span>{release.label}</span>
  </Badge>
}

export function ChatReleaseHeading({ title }: { title: string }) {
  const { locale } = usePreviewLocale()
  const release = chatReleaseCopy(locale)
  if (release.stage === 'ready') return <h2>{title}</h2>
  return <>
    <div className="pv-release-heading"><h2>{title}</h2><ChatReleaseBadge /></div>
    <p className="pv-release-note">{release.note}</p>
  </>
}
