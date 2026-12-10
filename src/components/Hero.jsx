import { useState, useEffect, useRef } from 'react'
import { m, AnimatePresence } from 'framer-motion'
import { personalInfo, specializations, certifications, missions } from '../data'
import { Link, getNavDir } from '../router'
import { storage } from '../storage'

const roles = [
  'AI First - Full-Stack Engineer',
  'AI Integrator',
  'Systems Architect',
  'API Engineer',
  'Problem Solver',
]

function TypingRole() {
  const [roleIdx, setRoleIdx] = useState(0)
  const [text, setText] = useState('')
  const [deleting, setDeleting] = useState(false)

  const holdRef = useRef(null)

  useEffect(() => () => clearTimeout(holdRef.current), [])

  // ponytail: reduced-motion users see the full first title static (never a mid-word freeze)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (text === '') setText(roles[roleIdx])
      return
    }
    const current = roles[roleIdx]
    let timeout
    const step = () => {
      if (document.hidden) { timeout = setTimeout(step, 1000); return }
      if (!deleting) {
        setText(current.slice(0, text.length + 1))
        // ponytail: hold must survive re-renders, so it lives in a ref, not a cleared closure
        if (text.length + 1 === current.length) holdRef.current = setTimeout(() => setDeleting(true), 2000)
      } else {
        setText(current.slice(0, text.length - 1))
        if (text.length - 1 === 0) {
          setDeleting(false)
          setRoleIdx((roleIdx + 1) % roles.length)
        }
      }
    }
    timeout = setTimeout(step, deleting ? 40 : 80)
    return () => clearTimeout(timeout)
  }, [text, deleting, roleIdx])

  return (
    <span className="hero-typing">
      {text}
      <span className="contact-cursor" />
    </span>
  )
}

const LOADER_TITLES = [
  { at: 0, text: 'ESTABLISHING SECURE CONNECTION' },
  { at: 26, text: 'AUTHENTICATING SESSION' },
  { at: 44, text: 'FETCHING PORTFOLIO ASSETS' },
  { at: 66, text: 'WARMING RENDER PIPELINE' },
  { at: 84, text: 'VERIFYING INTEGRITY' },
  { at: 97, text: 'SECURE CHANNEL READY' },
]

const BOOT_STAGES = [
  { at: 0, text: 'resolving kgothatso.me … 200 OK' },
  { at: 10, text: 'handshake TLS 1.3 … cipher negotiated' },
  { at: 26, text: 'authenticating session … token OK' },
  { at: 44, text: 'fetching portfolio assets … 12 modules' },
  { at: 66, text: 'warming render pipeline … 60fps' },
  { at: 84, text: 'verifying integrity … checksum match' },
  { at: 97, text: 'secure channel established' },
]

export default function Hero() {
  // Server and first client render are identical; the session gate is checked after hydration.
  const [firstBoot, setFirstBoot] = useState(true)
  const [loading, setLoading] = useState(true)
  const [progress, setProgress] = useState(0)
  const [log, setLog] = useState([])
  const [ready, setReady] = useState(false)
  const [showContent, setShowContent] = useState(false)
  const intervalRef = useRef(null)
  const readyRef = useRef(false)
  const loadingRef = useRef(true)
  const stalledRef = useRef(false)

  // Phased boot sequence — stages unlock as progress crosses thresholds,
  // increments ease off near the end, with one occasional mid-sequence stall.
  useEffect(() => {
    const t0 = Date.now()
    const stamp = () => ((Date.now() - t0) / 1000).toFixed(2).padStart(5, '0')
    const push = (text) => setLog((prev) => [...prev.slice(-3), `[${stamp()}] ${text}`])
    let p = 0
    let stage = 1
    push(BOOT_STAGES[0].text)

    const tick = () => {
      if (!loadingRef.current) return
      // occasional stall in the 80s — packet loss, retry
      if (p > 80 && p < 94 && !stalledRef.current && Math.random() < 0.22) {
        stalledRef.current = true
        push('packet loss … retrying')
        intervalRef.current = setTimeout(tick, 650 + Math.random() * 400)
        return
      }
      const inc = (3 + Math.random() * 7) * (1 - p / 200)
      p = Math.min(p + inc, 100)
      setProgress(p)
      while (stage < BOOT_STAGES.length && p >= BOOT_STAGES[stage].at) {
        push(BOOT_STAGES[stage].text)
        stage += 1
      }
      if (p >= 100) {
        setReady(true)
        readyRef.current = true
        return
      }
      intervalRef.current = setTimeout(tick, 80 + Math.random() * 140)
    }
    intervalRef.current = setTimeout(tick, 350)
    return () => clearTimeout(intervalRef.current)
  }, [])

  useEffect(() => {
    if (storage.getSession('booted') !== '1') return
    setFirstBoot(false)
    readyRef.current = true
    loadingRef.current = false
    setReady(true)
    setLoading(false)
    setShowContent(true)
  }, [])

  const doTransition = () => {
    if (!readyRef.current) return
    loadingRef.current = false
    setLoading(false)
    storage.setSession('booted', '1')
    setTimeout(() => setShowContent(true), 80)
  }

  useEffect(() => {
    if (!loading) return
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') return
      if (readyRef.current) doTransition()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [loading])

  const heroVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.04, delayChildren: 0.02 } },
  }

  const childVariants = {
    hidden: { opacity: 0, y: 12 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.32, ease: [0.16, 1, 0.3, 1] } },
  }

  const nameFirst = personalInfo.name.split(' ')[0]
  const nameRest = personalInfo.name.split(' ').slice(1).join(' ')
  const kDir = firstBoot ? 'static' : (getNavDir() ?? 'none')

  const loaderTitle = [...LOADER_TITLES].reverse().find((t) => progress >= t.at)?.text ?? LOADER_TITLES[0].text

const heroStats = [
  { value: missions.length, label: 'Projects Completed' },
  { value: specializations.length, label: 'Skills Mastered' },
  { value: certifications.length, label: 'Certifications' },
  { value: 7, suffix: '+', label: 'Years Experience' },
]

  return (
    <>
      <AnimatePresence>
        {loading && (
          <m.div
            className="loading-screen"
            role="dialog"
            aria-modal="true"
            aria-label="Loading portfolio"
            onClick={() => readyRef.current && doTransition()}
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.4 } }}
          >
            <m.div
              key={loaderTitle}
              className="loading-text"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.25 } }}
            >
              {loaderTitle}
            </m.div>
            <div className="loading-bar-track">
              <div className="loading-bar-fill" style={{ width: `${progress}%` }} />
            </div>
            <div className="loading-pct">{Math.floor(progress)}%</div>
            <div className="loading-messages" aria-live="polite">
              {log.map((line, i) => (
                <div key={`${i}-${line}`} className={i === log.length - 1 ? 'loading-log-line' : 'loading-log-line dim'}>
                  <span className="loading-log-ok">✓</span> {line}
                </div>
              ))}
            </div>
            {ready && (
              <>
                <div className="loading-prompt">▸ PRESS ANY KEY TO CONTINUE</div>
                <button type="button" className="loading-skip" onClick={() => doTransition()}>
                  SKIP INTRO →
                </button>
              </>
            )}
          </m.div>
        )}
      </AnimatePresence>

      <m.section
        id="hero"
        className="hero hero-full"
        variants={heroVariants}
        initial="hidden"
        animate={showContent ? 'visible' : 'hidden'}
        inert={loading}
      >
        <div className="hero-edge" />
        <img
          src="/images/hero-portrait.jpg"
          alt=""
          width="1200"
          height="800"
          fetchPriority="high"
          decoding="async"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 22%', opacity: 0.16, pointerEvents: 'none', filter: 'contrast(1.12) brightness(1.06) saturate(1.08)', imageRendering: '-webkit-optimize-contrast' }}
          aria-hidden="true"
        />
        <div className="hero-sparkle" aria-hidden="true" />
        <m.div
          className="hero-monogram"
          variants={{
            hidden: { opacity: 0, scale: 0.9 },
            visible: { opacity: 0.04, scale: 1, transition: { duration: 1.2, ease: [0.16, 1, 0.3, 1] } },
          }}
        >
          KN
        </m.div>

        <div className="hero-content">
          <m.div className="hero-label" variants={childVariants}>
            {personalInfo.tagline}
          </m.div>
          <m.div className="hero-name-block" variants={childVariants}>
            <h1 className="hero-name hero-name-first">
              <span className="hero-k" data-dir={kDir}>
                <span className="hero-k-outline" aria-hidden="true">{nameFirst.slice(0, 1)}</span>
                <span className="hero-k-solid">{nameFirst.slice(0, 1)}</span>
              </span>{nameFirst.slice(1)}
            </h1>
            <div className="hero-name hero-name-last">
              <span className="text-stroke-hero" data-text={nameRest}>
                {nameRest}
              </span>
            </div>
          </m.div>
          <m.div className="hero-meta" variants={childVariants}>
            <div className="hero-meta-line"><span className="hero-typing-wrap"><TypingRole /></span></div>
            <div className="hero-meta-line">{personalInfo.location}</div>
            <div className="hero-meta-line">{personalInfo.missionCount}+ Years of Experience</div>
          </m.div>

          <m.div className="hero-cta" variants={childVariants}>
            <Link className="btn-primary" href="/projects">View Projects</Link>
            <Link className="btn-secondary" href="/contact">Contact</Link>
            <div className="hero-cv-wrap">
              <a
                className="hero-cv-link"
                href="/kgothatso-ntsane-resume.pdf"
                download
              >
                <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M6 1v8M3 6l3 3 3-3M2 10h8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Download CV
              </a>
              <div className="hero-cv-menu" role="menu" aria-label="Download CV by role">
                <a role="menuitem" href="/kgothatso-ntsane-resume.pdf" download>Senior Full-Stack (React/Node)</a>
                <a role="menuitem" href="/cv/ai-first-fullstack.pdf" download>AI-First Full Stack</a>
                <a role="menuitem" href="/cv/dotnet-fullstack.pdf" download>.NET Full Stack</a>
                <a role="menuitem" href="/cv/engineering-lead.pdf" download>Engineering Lead</a>
                <a role="menuitem" href="/cv/ecommerce-fullstack.pdf" download>E-commerce Full Stack</a>
              </div>
            </div>
          </m.div>
        </div>
        <div className="hero-edge-bottom" />
      </m.section>
    </>
  )
}
