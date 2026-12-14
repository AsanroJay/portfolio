import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { research } from '../data.js'
import Reveal from './Reveal.jsx'

const asset = (p) => `${import.meta.env.BASE_URL}${p}`

// Full-screen poster viewer. Closes on Esc, the Close button or a click on the backdrop.
function PosterViewer({ src, title, onClose }) {
  const overlay = useRef(null)
  const closeBtn = useRef(null)

  useEffect(() => {
    closeBtn.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onClose()
    // keep the page underneath from scrolling while the poster is open
    const stop = (e) => e.preventDefault()
    const el = overlay.current
    document.addEventListener('keydown', onKey)
    el.addEventListener('wheel', stop, { passive: false })
    el.addEventListener('touchmove', stop, { passive: false })
    return () => {
      document.removeEventListener('keydown', onKey)
      el.removeEventListener('wheel', stop)
      el.removeEventListener('touchmove', stop)
    }
  }, [onClose])

  return (
    <motion.div
      ref={overlay}
      data-lenis-prevent
      role="dialog"
      aria-modal="true"
      aria-label={`Poster: ${title}`}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm md:p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.img
        src={src}
        alt={`Conference poster: ${title}`}
        className="max-h-full max-w-full rounded-lg object-contain shadow-2xl"
        initial={{ scale: 0.94, y: 12 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.96, opacity: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      />
      <div className="absolute top-4 right-4 flex gap-2 text-[14px] font-medium md:top-6 md:right-6">
        <a href={src} target="_blank" rel="noreferrer" className="rounded-full bg-white/10 px-4 py-2 text-white hover:bg-white/20">
          Open full size
        </a>
        <button ref={closeBtn} type="button" onClick={onClose} className="rounded-full bg-white px-4 py-2 text-black hover:bg-white/90">
          Close
        </button>
      </div>
    </motion.div>
  )
}

function FeaturedPaper({ r }) {
  const [open, setOpen] = useState(false)

  return (
    <Reveal className="overflow-hidden rounded-[28px] bg-mist">
      <div className="grid gap-10 p-6 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:gap-12 md:p-10">
        {/* poster */}
        <div>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="group relative block w-full cursor-zoom-in overflow-hidden rounded-2xl bg-white shadow-[0_18px_40px_-18px_rgba(0,0,0,.35)] ring-1 ring-black/5"
            aria-label="View the poster full screen"
          >
            <img
              src={asset(r.poster)}
              alt={`Conference poster: ${r.title}`}
              loading="lazy"
              className="w-full transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.03]"
            />
            <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/75 px-4 py-2 text-[13px] font-medium whitespace-nowrap text-white backdrop-blur-sm transition-opacity md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100">
              View full poster
            </span>
          </button>
        </div>

        {/* write-up */}
        <div className="flex flex-col">
          <p className="text-[14px] font-medium text-cobalt">{r.status}</p>
          <h3 className="mt-3 text-[clamp(1.4rem,2.3vw,1.9rem)] font-semibold leading-[1.16] tracking-[-0.015em]">{r.title}</h3>
          <p className="mt-4 text-[15px] text-ink/75">{r.authors}</p>
          <p className="mt-1 text-[15px] text-muted">{r.venue}</p>
          <p className="mt-6 max-w-[60ch] text-[16px] leading-relaxed text-ink/85">{r.summary}</p>

          <ul className="mt-8 grid gap-4 border-t border-faint pt-6 sm:grid-cols-3 sm:gap-6" aria-label="Key results">
            {r.highlights.map((h) => (
              <li key={h.value} className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-baseline gap-3 sm:block">
                <p className="display text-[clamp(2rem,3.6vw,3rem)] font-semibold text-ink">{h.value}</p>
                <p className="text-[13px] leading-snug text-muted sm:mt-2">{h.label}</p>
              </li>
            ))}
          </ul>

          <ul className="mt-8 flex flex-wrap gap-2" aria-label="Languages studied">
            {r.languages.map((l) => (
              <li key={l} className="rounded-full bg-white px-3 py-1 text-[13px] text-ink/75 ring-1 ring-black/5">
                {l}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {createPortal(
        <AnimatePresence>
          {open && <PosterViewer src={asset(r.poster)} title={r.title} onClose={() => setOpen(false)} />}
        </AnimatePresence>,
        document.body,
      )}
    </Reveal>
  )
}

function Paper({ r }) {
  return (
    <Reveal className="grid gap-6 rounded-[28px] bg-mist p-8 md:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] md:gap-12 md:p-10">
      <div>
        <p className="text-[14px] font-medium text-cobalt">{r.status}</p>
        <h3 className="mt-3 text-[clamp(1.35rem,2.2vw,1.75rem)] font-semibold leading-[1.18] tracking-[-0.015em]">{r.title}</h3>
        <p className="mt-4 text-[15px] text-ink/75">{r.authors}</p>
        <p className="mt-1 text-[15px] text-muted">{r.venue}</p>
      </div>
      <div className="flex flex-col justify-end">
        {r.summary && <p className="text-[16px] leading-relaxed text-ink/85">{r.summary}</p>}
        {r.related && (
          <a href={r.related.href} className="mt-4 text-[15px] font-medium text-cobalt hover:underline">
            {r.related.label}
          </a>
        )}
      </div>
    </Reveal>
  )
}

export default function Research() {
  return (
    <section id="research" className="px-5 py-28 md:py-40">
      <div className="mx-auto max-w-[1080px]">
        <Reveal as="h2" className="display text-[clamp(3rem,8vw,6.5rem)] font-semibold">
          Research.
        </Reveal>
        <Reveal as="p" delay={0.1} className="mt-6 max-w-[48ch] text-[clamp(1.1rem,1.8vw,1.4rem)] leading-snug text-muted">
          Computational linguistics for Philippine languages: how they relate to each other, and how well language models understand them.
        </Reveal>

        <div className="mt-16 flex flex-col gap-6">
          {research.map((r) => (r.featured ? <FeaturedPaper key={r.title} r={r} /> : <Paper key={r.title} r={r} />))}
        </div>
      </div>
    </section>
  )
}
