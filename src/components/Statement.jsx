import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { statement } from '../data.js'

function Word({ children, progress, range }) {
  const opacity = useTransform(progress, range, [0.16, 1])
  return (
    <span className="relative mr-[0.25em] inline-block">
      <motion.span style={{ opacity }}>{children}</motion.span>
    </span>
  )
}

// The statement lights up word by word as you scroll through it.
// Blank lines in `statement` start a new paragraph; the first paragraph is set larger as the lead.
export default function Statement() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.75', 'end end'] })

  const paragraphs = statement
    .trim()
    .split(/\n\s*\n/)
    .map((p) => p.trim().split(/\s+/))
  const total = paragraphs.reduce((n, p) => n + p.length, 0)

  let index = 0 // running word count, so the reveal flows across paragraphs

  return (
    <section ref={ref} className="relative h-[260svh]" aria-label="About me" data-scroll-stop>
      <div className="sticky top-0 flex h-svh items-center">
        <div className="mx-auto max-w-[860px] px-5 font-semibold tracking-[-0.02em] text-ink">
          {paragraphs.map((words, pi) => (
            <p
              key={pi}
              className={
                pi === 0
                  ? 'mb-[0.7em] text-[clamp(2rem,4.4vw,3.6rem)] leading-[1.08] tracking-[-0.03em]'
                  : 'mt-[1em] text-[clamp(1.3rem,2.35vw,2.1rem)] leading-[1.28]'
              }
            >
              {words.map((w) => {
                const i = index++
                const start = (i / total) * 0.85
                const end = start + 0.85 / total + 0.04
                return (
                  <Word key={i} progress={scrollYProgress} range={[start, end]}>
                    {w}
                  </Word>
                )
              })}
            </p>
          ))}
        </div>
      </div>
    </section>
  )
}
