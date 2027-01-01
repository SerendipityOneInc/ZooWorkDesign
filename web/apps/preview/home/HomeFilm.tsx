import { useState } from 'react'
import { ArrowDownIcon } from '@heroicons/react/24/outline'
import { useChatCopy } from '../chat-ui/shared'
import { previewAsset } from '../preview-assets'
import { previewEntry, storyboardIds } from '../preview-view'
import { useHomeVideo } from './useHomeVideo'

export function HomeFilm() {
  const { c } = useChatCopy()
  const poster = previewAsset('assets/home/room-for-you.jpg')
  // Select once so rotating a device never restarts playback.
  const [film] = useState(() => previewAsset(window.matchMedia('(min-width: 1281px)').matches
    ? 'videos/room-for-you-1080p.mp4' : 'videos/room-for-you.mp4'))
  const { edges, videoProps, automatic, failed } = useHomeVideo(poster)
  const [opening] = useState(() => !previewEntry(window.location.pathname) &&
    (!window.location.hash || window.location.hash === '#top'))

  const description = c(
    'Room for You. A silent film showing how color, type and spacing become buttons, a message composer and a conversation.',
    'Room for You。无声短片，从色彩、字体和间距到按钮、输入框和完整对话。',
  )
  return <figure className="home-film">
    <div className="home-film-screen">
      <canvas ref={edges} width="64" height="36" aria-hidden="true" />
      {failed ? <img src={poster} alt={description} /> : (
        <video {...videoProps} src={film} poster={poster} aria-label={description} autoPlay={automatic && opening} />
      )}
    </div>
    <figcaption>
      <a href={`#${storyboardIds[0]}`} className="home-story-start" aria-label={c('View the storyboard', '查看分镜')}><ArrowDownIcon /></a>
      {failed && <span role="status">{c('Film unavailable', '短片暂时无法播放')}</span>}
    </figcaption>
  </figure>
}
