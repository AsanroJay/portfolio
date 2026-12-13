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

// The statement lights up word by word as you scroll through it
export default function Statement() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.75', 'end end'] })
  const words = statement.split(' ')

  return (
    <section ref={ref} className="relative h-[220svh]" aria-label="About me">
      <div className="sticky top-0 flex h-svh items-center">
        <p className="mx-auto max-w-[980px] px-5 text-[clamp(1.85rem,4.6vw,3.9rem)] font-semibold leading-[1.12] tracking-[-0.025em] text-ink">
          {words.map((w, i) => {
            const start = (i / words.length) * 0.85
            const end = start + 0.85 / words.length + 0.04
            return (
              <Word key={i} progress={scrollYProgress} range={[start, end]}>
                {w}
              </Word>
            )
          })}
        </p>
      </div>
    </section>
  )
}
