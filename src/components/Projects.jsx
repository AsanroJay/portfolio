import { useLayoutEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { projects } from '../data.js'
import ProjectArt from './ProjectArt.jsx'
import Reveal from './Reveal.jsx'

function ProjectInfo({ p }) {
  return (
    <>
      <p className="text-[14px] font-medium" style={{ color: p.accent }}>
        {p.year}
      </p>
      {p.titleImage ? (
        <h3 className="mt-3">
          <img
            src={`${import.meta.env.BASE_URL}${p.titleImage}`}
            alt={p.title}
            className="w-full max-w-[250px] [@media(max-height:820px)]:max-w-[190px]"
            loading="lazy"
          />
        </h3>
      ) : (
        <h3
          className={`mt-3 font-semibold leading-[1.04] tracking-[-0.025em] [overflow-wrap:anywhere] ${
            p.wide ? 'text-[clamp(1.9rem,2.6vw,2.5rem)]' : 'text-[clamp(1.9rem,3.4vw,3rem)]'
          }`}
        >
          {p.title}
        </h3>
      )}
      <p className={`mt-4 max-w-[40ch] leading-relaxed text-white/70 ${p.wide ? 'text-[16px]' : 'text-[17px]'}`}>{p.tagline}</p>
      <ul
        className={`mt-5 leading-relaxed text-white/85 [@media(max-height:720px)]:hidden ${
          p.wide ? 'space-y-2 text-[14px]' : 'space-y-2.5 text-[15px]'
        }`}
      >
        {p.points.map((pt) => (
          <li key={pt} className="flex gap-3">
            <span className="mt-[0.6em] h-1 w-1 shrink-0 rounded-full" style={{ background: p.accent }} />
            <span>{pt}</span>
          </li>
        ))}
      </ul>
      <div className="mt-auto pt-6">
        {(p.live || p.link) && (
          <div className="mb-4 flex flex-wrap justify-center gap-3">
            {p.live && (
              <a
                href={p.live}
                target="_blank"
                rel="noreferrer"
                className="rounded-full px-5 py-2.5 text-[14px] font-semibold text-black transition-[filter] hover:brightness-110"
                style={{ background: p.accent }}
              >
                Visit live site
              </a>
            )}
            {p.link && (
              <a
                href={p.link}
                target="_blank"
                rel="noreferrer"
                className="rounded-full px-5 py-2.5 text-[14px] font-semibold ring-1 transition-colors hover:bg-white/10"
                style={{ color: p.accent, '--tw-ring-color': p.accent }}
              >
                View code
              </a>
            )}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-white/55">
          {p.stack.map((s) => (
            <span key={s}>{s}</span>
          ))}
          {p.credit && <span className="w-full text-white/40">{p.credit}</span>}
        </div>
      </div>
    </>
  )
}

function ProjectCard({ p }) {
  // A game gets its own card at the game's real 16:9 shape, after a card for the write-up
  if (p.wide) {
    return (
      <>
        <article
          aria-label={p.title}
          className="flex h-full w-full shrink-0 flex-col overflow-hidden rounded-[28px] bg-night-2 p-8 text-white md:w-[400px] md:p-9"
        >
          <ProjectInfo p={p} />
        </article>
        <div
          className={`relative w-full shrink-0 self-center overflow-hidden rounded-[28px] bg-black md:aspect-video md:w-[min(calc(100vw-2.5rem),calc(min(76svh,640px)*16/9))] ${
            p.tallOnMobile ? 'aspect-[3/4]' : 'aspect-video'
          }`}
        >
          <ProjectArt kind={p.art} accent={p.accent} hint={p.hint} project={p} />
        </div>
      </>
    )
  }

  return (
    <article
      aria-label={p.title}
      className="grid h-full w-full shrink-0 overflow-hidden rounded-[28px] bg-night-2 text-white md:w-[min(86vw,1080px)] md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:grid-rows-[minmax(0,1fr)]"
    >
      <div className="flex min-h-0 flex-col overflow-hidden p-8 md:p-12">
        <ProjectInfo p={p} />
      </div>
      <div className="relative min-h-[380px] border-t border-white/5 bg-black/40 md:border-t-0 md:border-l">
        <ProjectArt kind={p.art} accent={p.accent} hint={p.hint} project={p} />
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
    <div ref={section} style={{ height: `calc(100svh + ${distance}px)` }} className="relative" data-scroll-stop>
      <div className="sticky top-0 flex h-svh flex-col justify-center overflow-hidden">
        <motion.div
          ref={track}
          style={{ x }}
          className="flex h-[min(76svh,640px)] w-max gap-6 pl-[max(1.25rem,calc((100vw-1080px)/2))] pr-[max(1.25rem,calc((100vw-1080px)/2))]"
        >
          {projects.map((p) => (
            <ProjectCard key={p.id} p={p} />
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
    <section id="projects" data-scroll-stop className="bg-night pt-28 text-white md:pt-36">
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
          {projects.map((p) => (
            <ProjectCard key={p.id} p={p} />
          ))}
        </div>
      )}
    </section>
  )
}
