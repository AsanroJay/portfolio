import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { profile } from '../data.js'

const ease = [0.22, 1, 0.36, 1]

// Each line rises out of a mask, one after the other: the page's single load moment
function Line({ children, delay }) {
  return (
    <span className="block overflow-hidden pb-[0.08em]">
      <motion.span
        className="block"
        initial={{ y: '105%' }}
        animate={{ y: '0%' }}
        transition={{ duration: 1.1, delay, ease }}
      >
        {children}
      </motion.span>
    </span>
  )
}

export default function Hero() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.82])
  const opacity = useTransform(scrollYProgress, [0, 0.7], [1, 0])
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '-12%'])
  const [first, ...rest] = profile.name.split(' ')
  const line1 = `${first} ${rest[0]}`
  const line2 = rest.slice(1).join(' ')

  return (
    <section id="top" ref={ref} className="relative h-[110svh]">
      <motion.div
        style={{ scale, opacity, y }}
        className="sticky top-0 flex h-svh flex-col items-center justify-center px-5 text-center"
      >
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="mb-6 text-[17px] font-medium text-muted"
        >
          Hi, I'm {profile.shortName}.
        </motion.p>

        <h1 className="display font-semibold text-[clamp(3.6rem,15vw,12.5rem)] text-ink">
          <Line delay={0.25}>{line1}</Line>
          <Line delay={0.4}>{line2}</Line>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.95, ease }}
          className="mt-8 max-w-[34ch] text-[clamp(1.2rem,2.2vw,1.6rem)] leading-snug text-ink/80"
        >
          {profile.role}, based in Metro Manila.
        </motion.p>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.25 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-3 text-[15px]"
        >
          <a
            href="#projects"
            className="rounded-full bg-cobalt px-6 py-3 font-medium text-white transition-[filter] hover:brightness-110"
          >
            See my projects
          </a>
          <a href="#contact" className="rounded-full px-5 py-3 font-medium text-cobalt hover:underline">
            Get in touch
          </a>
        </motion.div>
      </motion.div>

      <motion.div
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.8 }}
        className="pointer-events-none absolute bottom-[12svh] left-1/2 -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          className="h-9 w-[22px] rounded-full border-2 border-ink/25 p-1"
        >
          <div className="mx-auto h-2 w-1 rounded-full bg-ink/40" />
        </motion.div>
      </motion.div>
    </section>
  )
}
