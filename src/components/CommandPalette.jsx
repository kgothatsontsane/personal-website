import { useState, useEffect, useRef, useCallback } from 'react'
import { m, AnimatePresence } from 'framer-motion'
import { navigate, useRoute } from '../router'

const routes = [
  { path: '/', label: 'Home', shortcut: 'H' },
  { path: '/', label: 'Philosophy', shortcut: 'P', anchor: 'philosophy' },
  { path: '/', label: 'Skills', shortcut: 'S', anchor: 'stats' },
  { path: '/about', label: 'About', shortcut: 'A' },
  { path: '/about', label: 'Certs', shortcut: 'C', anchor: 'certifications' },
  { path: '/about', label: 'Timeline', shortcut: 'T', anchor: 'timeline' },
  { path: '/research', label: 'Research', shortcut: 'R' },
  { path: '/projects', label: 'Projects', shortcut: 'J' },
  { path: '/blog', label: 'Blog', shortcut: 'B' },
  { path: '/contact', label: 'Contact', shortcut: 'E' },
  { path: '/kgothatso-ntsane-resume.pdf', label: 'Download CV — Senior Full-Stack' },
  { path: '/cv/ai-first-fullstack.pdf', label: 'Download CV — AI-First' },
  { path: '/cv/dotnet-fullstack.pdf', label: 'Download CV — .NET' },
  { path: '/cv/engineering-lead.pdf', label: 'Download CV — Engineering Lead' },
  { path: '/cv/ecommerce-fullstack.pdf', label: 'Download CV — E-commerce' },
]

const behavior = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'

function scrollToAnchor(id, tries = 0) {
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: behavior() })
  else if (tries < 20) setTimeout(() => scrollToAnchor(id, tries + 1), 100)
}

export default function CommandPalette({ open, setOpen }) {
  const [query, setQuery] = useState('')
  const inputRef = useRef(null)
  const panelRef = useRef(null)
  const restoreRef = useRef(null)
  const route = useRoute()

  const filtered = routes.filter(s =>
    s.label.toLowerCase().includes(query.toLowerCase()) ||
    s.path.toLowerCase().includes(query.toLowerCase())
  )

  const go = useCallback((r) => {
    setOpen(false)
    if (r.path.endsWith('.pdf')) {
      const a = document.createElement('a')
      a.href = r.path
      a.download = ''
      document.body.appendChild(a)
      a.click()
      a.remove()
      return
    }
    if (r.path !== route) navigate(r.path)
    if (r.anchor) scrollToAnchor(r.anchor)
  }, [route, setOpen])

  useEffect(() => {
    const onKey = (e) => {
      if (document.querySelector('.loading-screen')) return
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen(o => !o)
        return
      }
      if (e.key === 'Escape') { setOpen(false); return }
      if (open) return
      const tag = e.target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.metaKey || e.ctrlKey || e.altKey) return
      const hit = routes.find(r => r.shortcut.toLowerCase() === e.key.toLowerCase())
      if (hit) { e.preventDefault(); go(hit) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setOpen, open, go])

  useEffect(() => {
    if (open) {
      restoreRef.current = document.activeElement
      setQuery('')
      setTimeout(() => inputRef.current?.focus(), 50)
    } else if (restoreRef.current) {
      restoreRef.current.focus?.({ preventScroll: true })
      restoreRef.current = null
    }
  }, [open])

  const onPanelKey = (e) => {
    if (e.key !== 'Tab') return
    const focusable = panelRef.current?.querySelectorAll('input, button')
    if (!focusable?.length) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
  }

  return (
    <AnimatePresence>
      {open && (
        <m.div
          className="cmd-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={() => setOpen(false)}
        >
          <m.div
            ref={panelRef}
            className="cmd-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Quick navigation"
            onKeyDown={onPanelKey}
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="cmd-input-wrap">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="var(--fg-dim)" strokeWidth="1.5" aria-hidden="true">
                <circle cx="6" cy="6" r="5" />
                <line x1="10" y1="10" x2="13" y2="13" />
              </svg>
              <input
                ref={inputRef}
                className="cmd-input"
                aria-label="Search pages"
                placeholder="Navigate to..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && filtered.length > 0) go(filtered[0])
                }}
              />
              <span className="cmd-hint">ESC</span>
            </div>
            <div className="cmd-results">
              {filtered.map((s) => (
                <button key={s.label} className="cmd-result" onClick={() => go(s)}>
                  <span className="cmd-result-label">{s.label}</span>
                  <span className="cmd-result-shortcut">{s.shortcut}</span>
                </button>
              ))}
              {filtered.length === 0 && <div className="cmd-empty">No results found</div>}
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  )
}
