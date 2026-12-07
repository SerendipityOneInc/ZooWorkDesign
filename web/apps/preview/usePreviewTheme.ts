import { useEffect, useState } from 'react'
import type { AppearanceValue } from '@zooclaw/zooworkdesign'

const storageKey = 'zooworkdesign-appearance'

function savedAppearance(): AppearanceValue {
  try {
    const value = window.localStorage.getItem(storageKey)
    if (value === 'light' || value === 'dark' || value === 'system') return value
  } catch { /* Storage can be unavailable in embedded or restricted browsers. */ }
  return 'light'
}

/** Share the visitor's choice across the separately loaded website entrypoints. */
export function usePreviewTheme() {
  const [appearance, setValue] = useState(savedAppearance)
  const [systemDark, setSystemDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches)
  const dark = appearance === 'dark' || (appearance === 'system' && systemDark)

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const update = () => setSystemDark(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => { document.documentElement.classList.toggle('dark', dark) }, [dark])

  function setAppearance(next: AppearanceValue) {
    setValue(next)
    try { window.localStorage.setItem(storageKey, next) } catch { /* The current page still works without persistence. */ }
  }

  return { appearance, dark, setAppearance }
}
