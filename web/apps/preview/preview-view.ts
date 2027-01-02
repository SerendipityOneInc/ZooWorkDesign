import { previewBase } from './preview-assets'

export const storyboardIds = ['story-radius', 'story-button', 'story-index']
export const homeSections = ['home-main', 'examples', 'capabilities', 'design-resources', 'get-started', ...storyboardIds]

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
  return !hash || hash === '#top' || homeSections.includes(hash.slice(1)) ? 'home' : 'components'
}
