import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { experience } from '../data.js'
import Reveal from './Reveal.jsx'

function Job({ job }) {
  const ref = useRef(null)
  // A thin rule fills in as you read through each role
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.7', 'end 0.55'] })
  const fill = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])

  return (
    <article ref={ref} className="grid gap-8 border-t border-faint py-14 md:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] md:gap-16 md:py-20">
      <div className="md:sticky md:top-24 md:self-start">
        {job.logo && (
          <img
            src={`${import.meta.env.BASE_URL}${job.logo.src}`}
            alt={`${job.company} logo`}
            className={`mb-6 w-auto ${job.logo.shape === 'round' ? 'h-28' : 'h-9'}`}
            loading="lazy"
          />
        )}
        <p className="text-[15px] font-medium text-muted">{job.period}</p>
        <h3 className="mt-3 text-[clamp(1.7rem,3vw,2.4rem)] font-semibold leading-[1.08] tracking-[-0.02em]">
          {job.company}
        </h3>
        <p className="mt-2 text-[19px] text-ink/80">{job.role}</p>
        <p className="mt-1 text-[15px] text-muted">{job.location}</p>
        <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technologies">
          {job.stack.map((s) => (
            <li key={s} className="rounded-full bg-white px-3 py-1 text-[13px] text-ink/75 ring-1 ring-black/5">
              {s}
            </li>
          ))}
        </ul>
        {job.link && (
          <a
            href={job.link.href}
            target="_blank"
            rel="noreferrer"
            className="mt-6 inline-block text-[15px] font-medium text-cobalt hover:underline"
          >
            {job.link.label}
          </a>
        )}
      </div>

      <div className="relative pl-6">
        <div className="absolute left-0 top-1 bottom-1 w-px bg-faint" aria-hidden>
          <motion.div style={{ height: fill }} className="w-px bg-ink" />
        </div>
        <ul className="space-y-6">
          {job.points.map((p) => (
            <li key={p} className="max-w-[60ch] text-[clamp(1.05rem,1.5vw,1.25rem)] leading-relaxed text-ink/85">
              {p}
            </li>
          ))}
        </ul>
      </div>
    </article>
  )
}

export default function Experience() {
  return (
    <section id="work" data-scroll-stop className="bg-mist px-5 pt-28 pb-20 md:pt-36">
      <div className="mx-auto max-w-[1080px]">
        <Reveal as="h2" className="display mb-14 text-[clamp(3rem,8vw,6.5rem)] font-semibold">
          Where I've worked.
        </Reveal>
        {experience.map((job) => (
          <Job key={job.company} job={job} />
        ))}
      </div>
    </section>
  )
}
