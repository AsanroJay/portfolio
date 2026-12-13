import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { profile } from '../data.js'

const ease = [0.22, 1, 0.36, 1]

// Each line rises out of a mask, one after the other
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
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.9])
  const opacity = useTransform(scrollYProgress, [0, 0.7], [1, 0])
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '-8%'])
  // the photo drifts a little slower than the text as you scroll away
  const photoY = useTransform(scrollYProgress, [0, 1], ['0%', '5%'])
  const [first, ...rest] = profile.name.split(' ')
  const line1 = `${first} ${rest[0]}`
  const line2 = rest.slice(1).join(' ')

  return (
    <section id="top" ref={ref} className="relative md:h-[110svh]">
      <motion.div
        style={{ scale, opacity, y }}
        className="mx-auto grid max-w-[1080px] gap-10 px-5 pt-28 md:sticky md:top-0 md:h-svh md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] md:items-end md:gap-8 md:pt-0"
      >
        <div className="md:self-center md:pt-12">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="mb-5 text-[17px] font-medium text-muted"
          >
            Hi, I'm {profile.shortName}.
          </motion.p>

          <h1 className="display font-semibold text-[clamp(3.4rem,8vw,7.75rem)] text-ink">
            <Line delay={0.25}>{line1}</Line>
            <Line delay={0.4}>{line2}</Line>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.95, ease }}
            className="mt-7 max-w-[30ch] text-[clamp(1.2rem,1.9vw,1.55rem)] leading-snug text-ink/80"
          >
            {profile.role}, based in Metro Manila.
          </motion.p>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.25 }}
            className="mt-9 flex flex-wrap items-center gap-3 text-[15px]"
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
        </div>

        {/* cut-out portrait, standing on the bottom edge of the screen */}
        <motion.div style={{ y: photoY }} className="flex justify-center md:h-full md:items-end md:justify-end">
          <motion.img
            src={`${import.meta.env.BASE_URL}${profile.photo}`}
            alt={profile.name}
            width="615"
            height="1360"
            fetchPriority="high"
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.4, delay: 0.35, ease }}
            className="h-[62svh] w-auto max-w-none object-contain object-bottom md:h-[86svh]"
            style={{
              maskImage: 'linear-gradient(to bottom, black 82%, transparent)',
              WebkitMaskImage: 'linear-gradient(to bottom, black 82%, transparent)',
            }}
          />
        </motion.div>
      </motion.div>

      <motion.div
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.8 }}
        className="pointer-events-none absolute bottom-[12svh] left-1/2 hidden -translate-x-1/2 md:block"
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
