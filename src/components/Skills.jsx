import { education, skills } from '../data.js'
import Reveal from './Reveal.jsx'

export default function Skills() {
  return (
    <section className="bg-mist px-5 py-28 md:py-36">
      <div className="mx-auto grid max-w-[1080px] gap-20 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:gap-16">
        <div>
          <Reveal as="h2" className="display text-[clamp(2.6rem,6vw,4.75rem)] font-semibold">
            Toolkit.
          </Reveal>
          <dl className="mt-12">
            {skills.map((s) => (
              <div key={s.group} className="grid gap-2 border-t border-faint py-5 sm:grid-cols-[9rem_1fr] sm:gap-6">
                <dt className="text-[15px] font-semibold">{s.group}</dt>
                <dd className="text-[17px] leading-relaxed text-ink/75">{s.items.join(', ')}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div>
          <Reveal as="h2" className="display text-[clamp(2.6rem,6vw,4.75rem)] font-semibold">
            Education.
          </Reveal>
          <ol className="mt-12">
            {education.map((e) => (
              <li key={e.school} className="border-t border-faint py-5">
                <p className="text-[14px] text-muted">{e.period}</p>
                <p className="mt-1 text-[19px] font-semibold">{e.school}</p>
                <p className="mt-1 text-[16px] leading-snug text-ink/75">{e.degree}</p>
                <p className="mt-2 text-[14px] text-cobalt">{e.note}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
