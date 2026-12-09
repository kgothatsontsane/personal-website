import { useEffect, useState } from 'react'
import { storage } from './storage'

const mq = () => globalThis.matchMedia?.('(prefers-color-scheme: dark)')

export default function useTheme() {
  const [theme, setTheme] = useState('dark')

  useEffect(() => {
    const saved = storage.get('theme')
    if (saved === 'dark' || saved === 'light') setTheme(saved)
    else if (mq()) setTheme(mq().matches ? 'dark' : 'light')
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0a0a0f' : '#f4f2ec')
  }, [theme])

  // Live-follow OS changes until the user picks a theme manually
  useEffect(() => {
    if (storage.get('theme')) return
    const media = mq()
    if (!media) return
    const onChange = (e) => setTheme(e.matches ? 'dark' : 'light')
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  const toggle = () =>
    setTheme(t => {
      const next = t === 'dark' ? 'light' : 'dark'
      storage.set('theme', next)
      return next
    })

  return { theme, toggle }
}
