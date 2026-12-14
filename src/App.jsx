import { useEffect } from 'react'
import Lenis from 'lenis'
import { MotionConfig, useReducedMotion } from 'framer-motion'
import Nav from './components/Nav.jsx'
import Hero from './components/Hero.jsx'
import Statement from './components/Statement.jsx'
import Experience from './components/Experience.jsx'
import Projects from './components/Projects.jsx'
import Research from './components/Research.jsx'
import Skills from './components/Skills.jsx'
import Contact from './components/Contact.jsx'

export default function App() {
  const reduce = useReducedMotion()

  // Buttery inertial scrolling, skipped for people who prefer reduced motion
  useEffect(() => {
    if (reduce) return
    const lenis = new Lenis({ lerp: 0.09, anchors: { offset: -56 } })
    let id
    const raf = (t) => {
      lenis.raf(t)
      id = requestAnimationFrame(raf)
    }
    id = requestAnimationFrame(raf)
    return () => {
      cancelAnimationFrame(id)
      lenis.destroy()
    }
  }, [reduce])

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#work"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <Nav />
      <main>
        <Hero />
        <Statement />
        <Experience />
        <Projects />
        <Research />
        <Skills />
      </main>
      <Contact />
    </MotionConfig>
  )
}
