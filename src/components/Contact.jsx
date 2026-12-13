import { useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { profile } from '../data.js'

export default function Contact() {
  const ref = useRef(null)
  const [copied, setCopied] = useState(false)
  // The headline grows into place as the footer scrolls up
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const scale = useTransform(scrollYProgress, [0, 1], [0.86, 1])
  const opacity = useTransform(scrollYProgress, [0, 0.6], [0.2, 1])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${profile.email}`
    }
  }

  return (
    <footer id="contact" ref={ref} className="bg-night px-5 pt-32 pb-10 text-white md:pt-44">
      <div className="mx-auto max-w-[1080px]">
        <motion.h2 style={{ scale, opacity }} className="display origin-left text-[clamp(3.4rem,11vw,9.5rem)] font-semibold">
          Let's build
          <br />
          something.
        </motion.h2>
        <p className="mt-8 max-w-[44ch] text-[clamp(1.1rem,1.8vw,1.4rem)] leading-snug text-white/60">
          I'm open to internships, freelance work and research collaborations. The fastest way to reach me is email.
        </p>

        <div className="mt-12 flex flex-wrap items-center gap-3 text-[15px]">
          <a
            href={`mailto:${profile.email}`}
            className="rounded-full bg-white px-6 py-3 font-medium text-black transition-[filter] hover:brightness-90"
          >
            Email me
          </a>
          <button
            type="button"
            onClick={copy}
            className="rounded-full px-5 py-3 font-medium text-white/80 ring-1 ring-white/20 transition-colors hover:bg-white/10"
          >
            {copied ? 'Email copied' : 'Copy email address'}
          </button>
          {profile.resume && (
            <a href={profile.resume} className="rounded-full px-5 py-3 font-medium text-white/80 ring-1 ring-white/20 hover:bg-white/10">
              Download CV
            </a>
          )}
        </div>

        <div className="mt-28 flex flex-col gap-4 border-t border-white/10 pt-6 text-[13px] text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {profile.name}. {profile.location}.
          </p>
          <ul className="flex gap-6">
            <li>
              <a href={profile.github} target="_blank" rel="noreferrer" className="hover:text-white">
                GitHub
              </a>
            </li>
            <li>
              <a href={profile.linkedin} target="_blank" rel="noreferrer" className="hover:text-white">
                LinkedIn
              </a>
            </li>
            <li>
              <a href={`mailto:${profile.email}`} className="hover:text-white">
                {profile.email}
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
