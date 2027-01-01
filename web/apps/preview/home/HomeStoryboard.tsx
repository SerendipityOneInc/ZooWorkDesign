import { ArrowUpRightIcon } from '@heroicons/react/24/outline'
import { useEffect, useRef, type CSSProperties } from 'react'
import { useChatCopy } from '../chat-ui/shared'
import { previewAsset } from '../preview-assets'
import { storyboardIds } from '../preview-view'
import { catalogHref, figmaCommunityUrl } from './links'
import { HomeFilm } from './HomeFilm'
import { useHomeVideo } from './useHomeVideo'
import './home-storyboard.css'

// Native snap can send a short swipe or wheel notch back to the same frame.
// Complete those gestures without preventing normal page scroll or pinch zoom.
function useFramePaging() {
  const reel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = reel.current
    const firstFrame = root?.firstElementChild
    if (!root || !firstFrame) return
    const length = root.childElementCount
    const position = () => -root.getBoundingClientRect().top / firstFrame.clientHeight
    const origin = (target: EventTarget | null) => {
      if (target instanceof Element && target.closest('.home-mobile-nav')) return null
      const current = position()
      // Allow an upward swipe at the seam, never take over the examples below.
      return current < 0 || current > length + .001 ? null : Math.round(current)
    }
    const complete = (start: number, delta: number) => {
      const current = position()
      if (Math.abs(current - start) > .5 || current > length + .001) return
      const step = start + Math.sign(delta)
      if (step < 0 || step > length) return
      const next = step === length ? root.nextElementSibling : root.children.item(step)
      next?.scrollIntoView({ block: 'start' })
    }

    let wheelTimer: number | undefined
    let touchTimer: number | undefined
    let distance = 0
    let wheelStart: number | null = null
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return
      wheelStart ??= origin(event.target)
      if (wheelStart === null) return
      const height = firstFrame.clientHeight
      distance += event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? height : 1)
      window.clearTimeout(wheelTimer)
      wheelTimer = window.setTimeout(() => {
        if (wheelStart !== null && Math.abs(distance) >= 24 && Math.abs(distance) < height * .55) {
          complete(wheelStart, distance)
        }
        distance = 0
        wheelStart = null
      }, 100)
    }

    let touch: { start: number; x: number; y: number } | null = null
    const onTouchStart = (event: TouchEvent) => {
      window.clearTimeout(touchTimer)
      const start = origin(event.target)
      const point = event.touches[0]
      touch = start !== null && event.touches.length === 1 ? { start, x: point.clientX, y: point.clientY } : null
    }
    const onTouchEnd = (event: TouchEvent) => {
      if (!touch) return
      const { start, x, y } = touch
      touch = null
      const point = event.changedTouches[0]
      const delta = y - point.clientY
      if (Math.abs(delta) < 48 || Math.abs(delta) <= Math.abs(x - point.clientX)) return
      touchTimer = window.setTimeout(() => complete(start, delta), 90)
    }
    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchend', onTouchEnd)
      window.clearTimeout(wheelTimer)
      window.clearTimeout(touchTimer)
    }
  }, [])
  return reel
}

// The 1920 × 1080 index has 5 columns and 3 rows. Reflow all 15 original
// tiles on narrow screens without requesting a separate set of images.
function PortraitIndex() {
  return <div className="home-index-grid" aria-hidden="true"
    style={{ '--sheet': `url("${previewAsset('assets/home/design-index.jpg')}")` } as CSSProperties}>
    {Array.from({ length: 15 }, (_, i) => (
      <span key={i} style={{ backgroundPosition: `${(i % 5) * 25}% ${Math.floor(i / 5) * 50}%` }} />
    ))}
  </div>
}

type Chapter = { asset: string; title: string; href: string; alt: string }

function StoryChapter({ chapter, index }: { chapter: Chapter; index: number }) {
  const { asset, title, href, alt } = chapter
  const { edges, videoProps, started, failed } = useHomeVideo()
  const id = storyboardIds[index]
  return (
    <section className="home-frame" id={id} aria-label={title}>
      <div className="home-frame-art">
        <img src={previewAsset(`assets/home/${asset}.jpg`)} alt={failed ? alt : ''} width="1920" height="1080"
          loading={index === 0 ? 'eager' : 'lazy'} decoding="async" />
        {asset === 'design-index' && <PortraitIndex />}
        {!failed && <div className="home-clip" data-started={started}>
          <canvas ref={edges} width="64" height="36" aria-hidden="true" />
          <video {...videoProps} src={previewAsset(`videos/${id}.mp4`)} aria-label={alt} />
        </div>}
      </div>
      <div className="home-frame-caption">
        <a className="home-frame-link" href={href} target={href === figmaCommunityUrl ? '_blank' : undefined} rel="noopener noreferrer">
          {title}<ArrowUpRightIcon />
        </a>
      </div>
    </section>
  )
}

export function HomeStoryboard() {
  const { locale, c } = useChatCopy()
  const reel = useFramePaging()
  const frames = [
    {
      asset: 'radius', title: c('Design tokens', '设计变量'), href: catalogHref(locale, 'color'),
      alt: c('An 8 px corner radius drawn over the curve of a control.', '控件圆角的切线和 8 像素半径标注。'),
    },
    {
      asset: 'button-spec', title: c('Button', '按钮'), href: catalogHref(locale, 'button'),
      alt: c('A 36 px button expands into a grid of 144 variants.', '高 36 像素的按钮展开成 144 个变体。'),
    },
    {
      asset: 'design-index', title: c('Figma design kit', 'Figma 设计套件'), href: figmaCommunityUrl,
      alt: c('A shifting grid of ZooWork symbols and letterforms explores color, spacing and time.', 'ZooWork 标志和字形组成动态拼图，展示色彩、间距与时间。'),
    },
  ]
  return <div className="home-storyboard" ref={reel}>
    <HomeFilm />
    {frames.map((chapter, index) => <StoryChapter key={chapter.asset} chapter={chapter} index={index} />)}
  </div>
}
