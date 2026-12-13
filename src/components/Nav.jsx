import { useState } from 'react'
import { motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { profile } from '../data.js'

const links = [
  { href: '#work', label: 'Work' },
  { href: '#projects', label: 'Projects' },
  { href: '#research', label: 'Research' },
  { href: '#contact', label: 'Contact' },
]

export default function Nav() {
  const { scrollY } = useScroll()
  const [hidden, setHidden] = useState(false)
  const [solid, setSolid] = useState(false)

  // Tuck the bar away while scrolling down, bring it back on any upward scroll
  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setHidden(y > prev && y > 240)
    setSolid(y > 24)
  })

  return (
    <motion.header
      initial={false}
      animate={{ y: hidden ? '-100%' : '0%' }}
      transition={{ duration: 0.45, ease: [0.28, 0.11, 0.32, 1] }}
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
        solid ? 'bg-white/72 backdrop-blur-xl backdrop-saturate-150 border-b border-black/5' : 'bg-transparent'
      }`}
    >
      <nav className="mx-auto flex h-12 max-w-[1080px] items-center justify-between px-5 text-[13px]">
        <a href="#top" className="font-semibold tracking-tight text-ink">
          {profile.name.split(' ').slice(0, 2).join(' ')}
        </a>
        <ul className="flex items-center gap-5 sm:gap-7 text-ink/80">
          {links.map((l) => (
            <li key={l.href} className={l.href === '#research' ? 'hidden sm:block' : ''}>
              <a href={l.href} className="transition-colors hover:text-ink">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </motion.header>
  )
}
