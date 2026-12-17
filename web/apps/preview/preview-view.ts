import { previewBase } from './preview-assets'
/** The homepage and catalog share one static entry, including on GitHub Pages. */
export function previewEntry(pathname: string, base = previewBase()) {
  return pathname.startsWith(base) ? pathname.slice(base.length).replace(/\/$/, '') : ''
}

export function resolvePreviewView(search: string, hash: string, entry = ''): 'home' | 'components' | 'patterns' {
  const view = new URLSearchParams(search).get('view')
  if (view === 'patterns') return view
  if (view === 'components') return view
  if (view === 'home') return view
  if (entry === 'components') return 'components'
  const homeSections = ['', '#top', '#home-main', '#examples', '#capabilities', '#design-resources', '#get-started']
  return homeSections.includes(hash) ? 'home' : 'components'
}
