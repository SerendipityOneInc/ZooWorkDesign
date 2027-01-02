import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { useChatCopy } from '../chat-ui/shared'

function canAutoplay() {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
  return !connection?.saveData && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

// Extend just the outer pixels on tall or ultrawide screens. The original film
// stays sharp and uncut, and a second video never needs to be loaded or decoded.
function paintEdges(canvas: HTMLCanvasElement, source: HTMLVideoElement | HTMLImageElement) {
  const width = source instanceof HTMLVideoElement ? source.videoWidth : source.naturalWidth
  const height = source instanceof HTMLVideoElement ? source.videoHeight : source.naturalHeight
  if (!width || !height || !canvas.clientWidth) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const w = canvas.width
  const h = canvas.height
  if (canvas.closest('#story-index')) {
    // A moving mosaic has no uniform edge to stretch. Use its colors instead.
    ctx.drawImage(source, 0, 0, w, h)
  } else if (canvas.clientWidth / canvas.clientHeight < width / height) {
    ctx.drawImage(source, 0, 0, width, 2, 0, 0, w, h / 2)
    ctx.drawImage(source, 0, height - 2, width, 2, 0, h / 2, w, h / 2)
  } else {
    ctx.drawImage(source, 0, 0, 2, height, 0, 0, w / 2, h)
    ctx.drawImage(source, width - 2, 0, 2, height, w / 2, 0, w / 2, h)
  }
}

export function useHomeVideo(poster?: string) {
  const { c } = useChatCopy()
  const player = useRef<HTMLVideoElement>(null)
  const edges = useRef<HTMLCanvasElement>(null)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  const [automatic, setAutomatic] = useState(canAutoplay)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    const video = player.current
    const canvas = edges.current
    if (!canvas) return
    const still = new Image()
    let frame = 0
    const repaint = () => {
      if (frame && video) video.cancelVideoFrameCallback(frame)
      if (!canvas.clientWidth) return
      paintEdges(canvas, video && video.readyState >= 2 ? video : still)
      if (video && 'requestVideoFrameCallback' in video && !video.paused) {
        frame = video.requestVideoFrameCallback(repaint)
      }
    }
    still.onload = repaint
    if (poster) still.src = poster
    const observer = new ResizeObserver(repaint)
    observer.observe(canvas)
    video?.addEventListener('playing', repaint)
    video?.addEventListener('seeked', repaint)
    if (typeof video?.requestVideoFrameCallback !== 'function') video?.addEventListener('timeupdate', repaint)
    return () => {
      still.onload = null
      observer.disconnect()
      if (frame && video) video.cancelVideoFrameCallback(frame)
      video?.removeEventListener('playing', repaint)
      video?.removeEventListener('seeked', repaint)
      video?.removeEventListener('timeupdate', repaint)
    }
  }, [poster, failed])

  useEffect(() => {
    const video = player.current
    if (!video || failed) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const reduce = () => {
      if (motion.matches) {
        video.pause()
        setAutomatic(false)
      }
    }
    let visible = false
    let pending: number | undefined
    const play = () => {
      void video.play().catch(error => {
        if (error.name !== 'AbortError') setAutomatic(false)
      })
    }
    const sync = () => {
      window.clearTimeout(pending)
      if (!visible || document.hidden) {
        if (!video.paused) video.pause()
      } else if (automatic && video.paused) {
        // Skip clips that fly by during a long jump to a lower anchor.
        if (poster || video.readyState >= 2) play()
        else pending = window.setTimeout(play, 130)
      }
    }
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.55
      sync()
    }, { threshold: 0.55 }) : null
    // The animated layer scales as it passes. Measure the stationary screen.
    const screen = video.closest('.home-frame, .home-film') ?? video
    observer?.observe(screen)
    if (!observer) {
      const bounds = screen.getBoundingClientRect()
      visible = bounds.top <= 0 && bounds.bottom > 0
      sync()
    }
    motion.addEventListener('change', reduce)
    document.addEventListener('visibilitychange', sync)
    return () => {
      window.clearTimeout(pending)
      observer?.disconnect()
      motion.removeEventListener('change', reduce)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [automatic, failed, poster])

  function toggle() {
    const video = player.current
    if (!video) return
    if (video.paused) {
      void video.play().then(() => setAutomatic(true)).catch(() => setAutomatic(false))
    } else {
      setAutomatic(false)
      video.pause()
    }
  }

  const videoProps = {
    ref: player, width: 1920, height: 1080,
    muted: true, playsInline: true, loop: true, preload: 'none' as const,
    tabIndex: 0,
    'aria-keyshortcuts': 'Enter Space',
    'aria-description': playing
      ? c('Press Enter or Space to pause.', '按回车或空格键暂停。')
      : c('Press Enter or Space to play.', '按回车或空格键播放。'),
    onClick: toggle,
    onKeyDown: (event: KeyboardEvent<HTMLVideoElement>) => {
      if (event.key !== 'Enter' && event.key !== ' ') return
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      event.preventDefault()
      if (!event.repeat) toggle()
    },
    onPlay: () => setPlaying(true),
    onPlaying: () => setStarted(true),
    onPause: () => setPlaying(false),
    onError: () => setFailed(true),
  }
  return { edges, videoProps, automatic, started, failed }
}
