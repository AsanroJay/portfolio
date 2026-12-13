import { useLayoutEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { projects } from '../data.js'
import ProjectArt from './ProjectArt.jsx'
import Reveal from './Reveal.jsx'

function ProjectCard({ p, index }) {
  return (
    <article
      aria-label={p.title}
      className="grid h-full w-full shrink-0 overflow-hidden rounded-[28px] bg-night-2 text-white md:w-[min(86vw,1080px)] md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]"
    >
      <div className="flex flex-col p-8 md:p-12">
        <p className="text-[14px] font-medium" style={{ color: p.accent }}>
          {p.year}
        </p>
        <h3 className="mt-3 text-[clamp(1.9rem,3.4vw,3rem)] font-semibold leading-[1.04] tracking-[-0.025em]">
          {p.title}
        </h3>
        <p className="mt-4 max-w-[40ch] text-[17px] leading-relaxed text-white/70">{p.tagline}</p>
        <ul className="mt-6 space-y-2.5 text-[15px] leading-relaxed text-white/85">
          {p.points.map((pt) => (
            <li key={pt} className="flex gap-3">
              <span className="mt-[0.6em] h-1 w-1 shrink-0 rounded-full" style={{ background: p.accent }} />
              <span>{pt}</span>
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-8 text-[13px] text-white/55">
          {p.stack.map((s) => (
            <span key={s}>{s}</span>
          ))}
          {p.link && (
            <a href={p.link} target="_blank" rel="noreferrer" className="ml-auto font-medium hover:underline" style={{ color: p.accent }}>
              View code
            </a>
          )}
        </div>
      </div>
      <div className="relative min-h-[380px] border-t border-white/5 bg-black/40 md:border-t-0 md:border-l">
        <ProjectArt kind={p.art} accent={p.accent} index={index} />
        <p className="pointer-events-none absolute bottom-4 left-0 right-0 text-center text-[12px] text-white/40">{p.hint}</p>
      </div>
    </article>
  )
}

function useIsDesktop() {
  const [d, setD] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches)
  useLayoutEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)')
    const on = () => setD(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return d
}

// Vertical scroll drives a horizontal track while the section is pinned
function HorizontalGallery() {
  const section = useRef(null)
  const track = useRef(null)
  const [distance, setDistance] = useState(0)

  useLayoutEffect(() => {
    const measure = () => {
      if (!track.current) return
      setDistance(Math.max(0, track.current.scrollWidth - window.innerWidth))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(track.current)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const x = useTransform(scrollYProgress, [0, 1], [0, -distance])
  const bar = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])

  return (
    <div ref={section} style={{ height: `calc(100svh + ${distance}px)` }} className="relative">
      <div className="sticky top-0 flex h-svh flex-col justify-center overflow-hidden">
        <motion.div
          ref={track}
          style={{ x }}
          className="flex h-[min(76svh,640px)] w-max gap-6 pl-[max(1.25rem,calc((100vw-1080px)/2))] pr-[max(1.25rem,calc((100vw-1080px)/2))]"
        >
          {projects.map((p, i) => (
            <ProjectCard key={p.id} p={p} index={i} />
          ))}
        </motion.div>
        <div className="mx-auto mt-8 h-[3px] w-40 overflow-hidden rounded-full bg-white/15" aria-hidden>
          <motion.div style={{ width: bar }} className="h-full bg-white" />
        </div>
      </div>
    </div>
  )
}

export default function Projects() {
  const desktop = useIsDesktop()
  const reduce = useReducedMotion()
  const pinned = desktop && !reduce

  return (
    <section id="projects" className="bg-night pt-28 text-white md:pt-36">
      <div className="mx-auto max-w-[1080px] px-5">
        <Reveal as="h2" className="display text-[clamp(3rem,8vw,6.5rem)] font-semibold">
          Things I've built.
        </Reveal>
        <Reveal as="p" delay={0.1} className="mt-6 max-w-[46ch] text-[clamp(1.1rem,1.8vw,1.4rem)] leading-snug text-white/60">
          Games, databases and data work from school and my own time. Each one has a small demo you can play with.
        </Reveal>
      </div>

      {pinned ? (
        <div className="mt-6">
          <HorizontalGallery />
        </div>
      ) : (
        <div className="mx-auto mt-14 flex max-w-[1080px] flex-col gap-6 px-5 pb-24">
          {projects.map((p, i) => (
            <ProjectCard key={p.id} p={p} index={i} />
          ))}
        </div>
      )}
    </section>
  )
}
