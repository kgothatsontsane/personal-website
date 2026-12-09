import { useState, useEffect, useRef } from 'react'
import { m, AnimatePresence } from 'framer-motion'

const KONAMI = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a']

export default function Wasted() {
  const [show, setShow] = useState(false)
  const idxRef = useRef(0)
  const timeoutRef = useRef(null)

  useEffect(() => {
    const onKey = (e) => {
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key
      if (key === KONAMI[idxRef.current]) {
        const next = idxRef.current + 1
        if (next === KONAMI.length) {
          setShow(true)
          timeoutRef.current = setTimeout(() => setShow(false), 3000)
          idxRef.current = 0
        } else {
          idxRef.current = next
        }
      } else {
        idxRef.current = 0
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [])

  return (
    <AnimatePresence>
      {show && (
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 1 } }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99999,
            background: 'rgba(0,0,0,0.85)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <div style={{
            fontFamily: 'var(--font-display)',
            fontSize: '12rem',
            color: '#cc0000',
            letterSpacing: '0.1em',
            textShadow: '0 0 40px rgba(204,0,0,0.6)',
            lineHeight: 1,
          }}>
            WASTED
          </div>
          <div style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.7rem',
            color: 'var(--fg-muted)',
            letterSpacing: '2px',
            marginTop: '1rem',
          }}>
            KONAMI CODE ACTIVATED
          </div>
        </m.div>
      )}
    </AnimatePresence>
  )
}
