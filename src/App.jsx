import { useEffect, useRef, useState } from 'react'
import { m, LazyMotion, domAnimation, useScroll, useSpring } from 'framer-motion'
import Nav from './components/Nav'
import Hero from './components/Hero'
import About from './components/About'
import Research from './components/Research'
import Blog from './components/Blog'
import Projects from './components/Projects'
import Stats from './components/Stats'
import Certifications from './components/Certifications'
import Timeline from './components/Timeline'
import Contact from './components/Contact'
import Particles from './components/Particles'
import CodeBackground from './components/CodeBackground'
import Wasted from './components/Wasted'
import BackToTop from './components/BackToTop'
import CommandPalette from './components/CommandPalette'
import LearningMarquee from './components/LearningMarquee'
import Manifesto from './components/Manifesto'
import ConfettiCanvas from './components/ConfettiCanvas'
import Footer from './components/Footer'
import { useRoute, setRouteText } from './router'

const META = {
  '/': ['Kgothatso Ntsane — AI First - Full-Stack Engineer', 'https://kgothatso.me/', 'AI First - Full-Stack Engineer with 7+ years across React, Node.js, TypeScript, Python, cloud and security.'],
  '/about': ['About — Kgothatso Ntsane', 'https://kgothatso.me/about', 'About Kgothatso Ntsane: self-taught engineer, security-minded full-stack development, Honours research and certifications.'],
  '/research': ['Research — Kgothatso Ntsane', 'https://kgothatso.me/research', 'Applied research in digital forensics, explainable AI and insider-threat detection by Kgothatso Ntsane.'],
  '/projects': ['Projects — Kgothatso Ntsane', 'https://kgothatso.me/projects', 'Selected projects: AI-powered insider threat detection and cybercrime law search.'],
  '/blog': ['Blog — Kgothatso Ntsane', 'https://kgothatso.me/blog', 'Notes on full-stack engineering, security, AI, databases and shipping software that holds up.'],
  '/contact': ['Contact — Kgothatso Ntsane', 'https://kgothatso.me/contact', 'Contact Kgothatso Ntsane for full-stack engineering, security and AI work.'],
}

const LABEL = {
  '/': 'home',
  '/about': 'about',
  '/research': 'research',
  '/projects': 'projects',
  '/blog': 'blog',
  '/contact': 'contact',
}

const LONG = new Set(['/', '/about', '/research', '/projects', '/blog'])

function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 300, damping: 32, restDelta: 0.001 })
  return <m.div className="scroll-progress" style={{ scaleX, willChange: 'transform' }} aria-hidden="true" />
}

const PAGE = {
  '/': (
    <>
      <Hero />
      <Manifesto />
      <Stats />
    </>
  ),
  '/about': (
    <>
      <About />
      <Certifications />
      <Timeline />
      <LearningMarquee />
    </>
  ),
  '/research': <Research />,
  '/projects': <Projects />,
  '/blog': <Blog />,
  '/contact': <Contact />,
}

export default function App() {
  const [searchOpen, setSearchOpen] = useState(false)
  const route = useRoute()
  const mainRef = useRef(null)
  const firstRender = useRef(true)

  useEffect(() => {
    const [title, url, description] = META[route]
    document.title = title
    const set = (selector, attr, value) => document.querySelector(selector)?.setAttribute(attr, value)
    set('link[rel="canonical"]', 'href', url)
    set('meta[name="description"]', 'content', description)
    set('meta[property="og:title"]', 'content', title)
    set('meta[property="og:description"]', 'content', description)
    set('meta[property="og:url"]', 'content', url)
    set('meta[name="twitter:title"]', 'content', title)
    set('meta[name="twitter:description"]', 'content', description)
    setRouteText(`Current page: ${LABEL[route]}`)
    if (firstRender.current) firstRender.current = false
    else mainRef.current?.focus({ preventScroll: true })
  }, [route])

  return (
    <LazyMotion features={domAnimation} strict>
      <ScrollProgress />
      <Particles />
      <CodeBackground />
      <ConfettiCanvas />
      <div className="noise-overlay" aria-hidden="true" />
      <div className="scanlines" aria-hidden="true" />
      <Nav onSearchOpen={() => setSearchOpen(true)} />
      <CommandPalette open={searchOpen} setOpen={setSearchOpen} />
      <Wasted />
      {LONG.has(route) && <BackToTop />}
      <main id="main" ref={mainRef} tabIndex={-1} key={route}>
        {PAGE[route]}
      </main>
      <Footer />
    </LazyMotion>
  )
}
