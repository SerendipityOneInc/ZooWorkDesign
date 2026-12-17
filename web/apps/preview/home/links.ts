import type { CatalogId } from '../catalog'
import type { PreviewLocale } from '../locale'

export const repository = 'https://github.com/SerendipityOneInc/ZooWorkDesign'
export const figmaCommunityUrl = 'https://www.figma.com/community/file/1714195269611998107/zooworkdesign-react-web-chat-ui'

export function catalogHref(locale: PreviewLocale, section: CatalogId = 'purpose') {
  return `${import.meta.env.BASE_URL}?view=components&lang=${locale}#${section}`
}
