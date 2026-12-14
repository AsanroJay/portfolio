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

    let holdUntil = 0 // swallow leftover momentum right after a stop
    let lastInput = 0 // last wheel/touch from the visitor (not nav-link scrolls)
    let catching = false

    const lenis = new Lenis({
      lerp: 0.09,
      anchors: { offset: -56 },
      virtualScroll: ({ event }) => {
        if (performance.now() < holdUntil) {
          if (event.cancelable) event.preventDefault()
          return false
        }
        lastInput = performance.now()
        return true
      },
    })

    // Stopping points: a hard flick that would fly past one of these glides to its top instead.
    // Mark a section with data-scroll-stop to add one.
    lenis.on('scroll', () => {
      if (catching || performance.now() - lastInput > 250) return
      const now = lenis.animatedScroll
      const target = lenis.targetScroll
      if (target <= now) return // only on the way down
      const lead = window.innerHeight * 0.35
      for (const el of document.querySelectorAll('[data-scroll-stop]')) {
        const y = Math.round(el.getBoundingClientRect().top + window.scrollY)
        if (now < y - 2 && target > y + lead) {
          catching = true
          lenis.scrollTo(y, {
            lock: true,
            duration: 0.9,
            easing: (t) => 1 - Math.pow(1 - t, 4),
            onComplete: () => {
              holdUntil = performance.now() + 450
              catching = false
            },
          })
          break
        }
      }
    })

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
