import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { HomeFilm } from './HomeFilm'
import { useHomeVideo } from './useHomeVideo'

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

function Clip() {
  const { videoProps } = useHomeVideo()
  return <video {...videoProps} />
}

function renderFilm(reducedMotion = false, content = <HomeFilm />) {
  const media = window.matchMedia
  vi.spyOn(window, 'matchMedia').mockImplementation(query => ({
    ...media(query), matches: reducedMotion && query.includes('prefers-reduced-motion'),
  }))
  let inView: (visible: boolean) => void
  vi.stubGlobal('IntersectionObserver', class {
    constructor(private notify: (entries: { isIntersecting: boolean; intersectionRatio: number }[]) => void) {}
    observe() { inView = isIntersecting => act(() => this.notify([{ isIntersecting, intersectionRatio: isIntersecting ? 1 : 0 }])) }
    disconnect() {}
  })

  // jsdom does not implement playback or dispatch the corresponding media events.
  let paused = true
  vi.spyOn(HTMLMediaElement.prototype, 'paused', 'get').mockImplementation(() => paused)
  const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(async function (this: HTMLMediaElement) {
    paused = false
    fireEvent.play(this)
  })
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(function (this: HTMLMediaElement) {
    paused = true
    fireEvent.pause(this)
  })
  const { container } = render(content)
  return { video: container.querySelector('video')!, play, setVisible: (visible: boolean) => inView(visible) }
}

describe('HomeFilm', () => {
  it('skips clips passed during a long anchor jump and plays the one that settles', () => {
    vi.useFakeTimers()
    const { play, setVisible, video } = renderFilm(false, <Clip />)
    setVisible(true)
    act(() => vi.advanceTimersByTime(60))
    setVisible(false)
    act(() => vi.advanceTimersByTime(300))
    expect(play).not.toHaveBeenCalled()
    setVisible(true)
    act(() => vi.advanceTimersByTime(300))
    expect(play).toHaveBeenCalledTimes(1)
    setVisible(false)
    expect(video.paused).toBe(true)
  })

  it('plays muted and inline only in view, resuming after scrolling back', () => {
    const { video, play, setVisible } = renderFilm()
    expect(video).toMatchObject({ autoplay: true, muted: true, playsInline: true, loop: true, preload: 'none' })
    expect(play).not.toHaveBeenCalled()
    setVisible(true)
    expect(video.paused).toBe(false)
    setVisible(false)
    expect(video.paused).toBe(true)
    setVisible(true)
    expect(play).toHaveBeenCalledTimes(2)
  })

  it('keeps a manually paused film paused on re-entry', () => {
    const { play, setVisible, video } = renderFilm()
    setVisible(true)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.queryByText('Room for You')).not.toBeInTheDocument()
    expect(video).toHaveAccessibleName(/Room for You/)
    expect(screen.getByRole('link', { name: 'View the storyboard' })).toHaveAttribute('href', '#story-radius')
    fireEvent.click(video)
    setVisible(false)
    setVisible(true)
    expect(play).toHaveBeenCalledTimes(1)
    expect(video.paused).toBe(true)
  })

  it('waits for an explicit play request with reduced motion', async () => {
    const { play, setVisible, video } = renderFilm(true)
    expect(video.autoplay).toBe(false)
    setVisible(true)
    expect(play).not.toHaveBeenCalled()
    await act(async () => { fireEvent.click(video) })
    expect(video.paused).toBe(false)
  })

  it('toggles focused clips with Enter and Space without repeating or scrolling', async () => {
    const { video, play } = renderFilm(true, <Clip />)
    video.focus()
    expect(video).toHaveFocus()
    await act(async () => { expect(fireEvent.keyDown(video, { key: 'Enter' })).toBe(false) })
    expect(video.paused).toBe(false)
    fireEvent.keyDown(video, { key: 'Enter', repeat: true })
    expect(video.paused).toBe(false)
    expect(fireEvent.keyDown(video, { key: ' ' })).toBe(false)
    expect(video.paused).toBe(true)
    expect(fireEvent.keyDown(video, { key: 'ArrowDown' })).toBe(true)
    expect(play).toHaveBeenCalledTimes(1)
  })

  it('retains the poster and description when playback fails', () => {
    const { video } = renderFilm()
    fireEvent.error(video)
    expect(screen.getByRole('img', { name: video.getAttribute('aria-label')! })).toHaveAttribute('src', video.getAttribute('poster'))
    expect(screen.getByRole('status')).toHaveTextContent('Film unavailable')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
