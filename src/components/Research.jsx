import { research } from '../data.js'
import Reveal from './Reveal.jsx'

export default function Research() {
  return (
    <section id="research" data-scroll-stop className="px-5 py-28 md:py-40">
      <div className="mx-auto max-w-[1080px]">
        <Reveal as="h2" className="display text-[clamp(3rem,8vw,6.5rem)] font-semibold">
          Research.
        </Reveal>
        <Reveal as="p" delay={0.1} className="mt-6 max-w-[48ch] text-[clamp(1.1rem,1.8vw,1.4rem)] leading-snug text-muted">
          Computational linguistics for Philippine languages: how they relate to each other, and how well language models understand them.
        </Reveal>

        <div className="mt-16 grid gap-6 md:grid-cols-2">
          {research.map((r, i) => (
            <Reveal key={r.title} delay={i * 0.12} className="flex flex-col rounded-[28px] bg-mist p-8 md:p-10">
              <p className="text-[14px] font-medium text-cobalt">{r.status}</p>
              <h3 className="mt-4 text-[clamp(1.35rem,2.2vw,1.75rem)] font-semibold leading-[1.18] tracking-[-0.015em]">
                {r.title}
              </h3>
              <p className="mt-6 text-[15px] text-ink/75">{r.authors}</p>
              <p className="mt-1 text-[15px] text-muted">{r.venue}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
