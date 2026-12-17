import type { CatalogId } from '../catalog'
import type { PreviewLocale } from '../locale'

export const repository = 'https://github.com/SerendipityOneInc/ZooWorkDesign'
export const figmaCommunityUrl = 'https://www.figma.com/community/file/1714195269611998107/zooworkdesign-react-web-chat-ui'

// Only the production route serves extensionless paths. Pages and PRs stay portable.
function cleanLinks() {
  return window.location.hostname === 'zoowork.ai' && import.meta.env.BASE_URL === '/ZooWorkDesign/'
}

export function getStartedHref() {
  return cleanLinks() ? `${import.meta.env.BASE_URL}get-started` : '#get-started'
}

export function catalogHref(locale: PreviewLocale, section: CatalogId = 'purpose') {
  if (cleanLinks()) return `${import.meta.env.BASE_URL}components${section === 'purpose' ? '' : '#' + section}`
  return `${import.meta.env.BASE_URL}?view=components&lang=${locale}#${section}`
}
