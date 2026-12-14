import { useEffect, useRef, useState } from 'react'
import '@fontsource-variable/manrope'

/*
  A working copy of SarcasmScope's Annotate page, inside a browser frame.
  Same rubric, Bisaya text, rules and look as the real app, but nothing is sent anywhere:
  there is no Supabase connection, and submitting only resets the form.
*/

const C = {
  primary: '#415e95',
  primaryLight: '#95b1ee',
  bg: '#fbf9f1',
  card: '#ffffff',
  textDark: '#1b1c17',
  textMuted: '#44474f',
  textSubtle: '#6b7280',
  accentGreen: '#dfe9a0',
  border: 'rgba(196,198,209,0.25)',
  borderStrong: 'rgba(196,198,209,0.45)',
  shadow: '0px 10px 20px rgba(54,76,132,0.08)',
}
const ACCENT = '#899923'

const DIMENSIONS = [
  {
    key: 'sarcasm',
    label: 'Perceived sarcasm level',
    question: 'How sarcastic do you perceive this text sample to be, overall?',
    questionBisaya: 'Sa imong pagtanaw, unsa ka-sarcastic ang text?',
    shortLeft: 'Not sarcastic',
    shortRight: 'Very sarcastic',
    descriptions: {
      1: 'Not sarcastic at all. The text reads as sincere, literal, and straightforward.',
      2: 'Mostly sincere, with only a faint hint of irony or exaggeration.',
      3: 'Moderately sarcastic. There is a noticeable ironic or mocking tone alongside sincere elements.',
      4: 'Clearly sarcastic. The ironic or mocking intent is easy to recognize throughout most of the text.',
      5: 'Extremely sarcastic. The entire text is dripping with irony, exaggeration, or mockery.',
    },
    descriptionsBisaya: {
      1: 'Dili jud sarcastic. Mabasa ang text as tinuoray or literal.',
      2: 'Kasagaran tinuoray or literal, nga adunay gamay nga irony o exaggeration.',
      3: 'Moderate ang pagka-sarcastic. Klaro nga naay ironic or mocking nga tono, pero naa gihapoy sincere nga mga parte.',
      4: 'Klaro nga sarcastic. Klaro ra mailhan ang sarcastic or mocking nga intent sa kadaghanan sa text.',
      5: 'Grabe ka-sarcastic. Puno gyud sa irony, exaggeration, or bugalbugal ang tibuok text.',
    },
  },
  {
    key: 'social',
    label: 'Social transaction & cultural practice',
    question:
      'To what extent does this interaction function as a shared social transaction where both the bugalbugalon (teaser) and target occupy the same speech community and psychological space?',
    questionBisaya:
      'Unsa ka-natural ni nga interaction, where ang bugalbugalon ug target pareho og speech community ug nagkasinabtanay ra gyud?',
    shortLeft: 'Disconnected',
    shortRight: 'Natural',
    descriptions: {
      1: 'Completely disconnected or misunderstood. Participants do not share a speech community or psychological space, causing the interaction to fail.',
      2: 'Shows limited shared understanding. The exchange feels unnatural or culturally misaligned between the participants.',
      3: 'Moderately effective transaction. Reflects some shared cultural background, though the mutual understanding is incomplete.',
      4: "Mostly natural and culturally grounded. The participants clearly understand each other's intent and social context with minor awkwardness.",
      5: 'A seamless social transaction. Both participants fully share the same speech community, codes, and psychological space.',
    },
    descriptionsBisaya: {
      1: 'Disconnected kaayo or misunderstanding gyud. Dili pareho og background o context ang mga partisipante, maong napakyas ang interaction.',
      2: 'Gamay ra ang pagkasabtanay. Murag pugos, unnatural, o dili culturally aligned ang bayloay sa mga partisipante.',
      3: 'Sakto-sakto ra nga transaction. Naay gamay nga shared cultural background, pero dili pa kumpleto ang pagkasinabtanay.',
      4: 'Halos natural ug grounded sa kultura. Klarong nakasabot ang duha sa intent ug social context sa usag usa.',
      5: 'Seamless ug natural kaayo. Pareho gyud sila og speech community, kultura, ug pagkasinabtanay.',
    },
  },
  {
    key: 'historical',
    label: 'Rooted in historical & cultural context',
    question: 'How accurately does this exchange reflect real-life, ordinary, everyday experiences in Bisaya society?',
    questionBisaya: 'Unsa ka-tinuod o pamilyar kini nga panag-storya sa ordinaryo ug adlaw-adlaw nga kinabuhi sa mga Bisaya?',
    shortLeft: 'Artificial',
    shortRight: 'Authentic',
    descriptions: {
      1: 'Feels artificial, staged, or completely detached from ordinary Bisaya life.',
      2: 'Contains recognizable references, but the overall scenario feels forced or unnatural for a Bisaya context.',
      3: 'Moderately grounded in real Bisaya experiences, though somewhat generic.',
      4: 'Feels authentic and familiar, reflecting plausible everyday situations in Bisaya society.',
      5: 'Feels pulled directly from a genuine, unscripted, everyday Bisaya social setting.',
    },
    descriptionsBisaya: {
      1: 'Artificial ug staged kaayo. Layo ra gyud sa ordinaryong kinabuhi sa mga Bisaya.',
      2: 'Naay pipila ka pamilyar nga linya, pero ang tibuok scenario murag pugos o unnatural sa Bisaya context.',
      3: 'Medyo nakabase sa tinuod nga kasinatian sa Bisaya, pero medyo generic gihapon.',
      4: 'Murag tinuod ug pamilyar. Nagpakita sa mga ordinaryong sitwasyon nga makita adlaw-adlaw sa Bisaya context.',
      5: 'Murag gikan sa genuine ug unscripted nga adlaw-adlaw nga storya sa mga Bisaya.',
    },
  },
  {
    key: 'norms',
    label: 'Contains norms (sakop & tanghaga)',
    question:
      'How clearly do the participants follow the unwritten rules of the group (sakop) through smooth interpersonal behavior and figurative, enigmatic language (tanghaga)?',
    questionBisaya:
      'Unsa ka kusog nga gisunod sa mga partisipante ang dili-sinulat nga mga lagda sa usa ka sakop, diin ang mamumulong ang nagdumala sa panag-istorya, ang target nagmintinar sa panag-uyon sa grupo, ug ang pinulongan nagsalig sa grabeng irony o dula sa mga pulong (tanghaga)?',
    shortLeft: 'Absent',
    shortRight: 'Strongly Evident',
    descriptions: {
      1: 'Norms are absent: the language is plain/literal (lacks tanghaga), or the target breaks group harmony by reacting defensively.',
      2: "Weak execution of norms. Minimal use of tanghaga or inconsistent alignment with the group's unwritten rules.",
      3: 'Reflects basic group norms, but either the linguistic play (tanghaga) or group harmony dynamics are only partially demonstrated.',
      4: 'Follows most norms well, balancing clever wordplay/irony with expected social behavior within the group.',
      5: 'Exemplifies sakop and tanghaga norms: the speaker skillfully employs metaphorical irony, and the target maintains group harmony.',
    },
    descriptionsBisaya: {
      1: 'Walay norms nga gisunod: literal/plain kaayo ang storya (walay tanghaga), or nagpa-defensive/pikon ang target.',
      2: 'Weak ang pagkasunod sa norms. Gamay ra ang tanghaga o dili consistent ang pag-play along sa unwritten rules.',
      3: 'Naay gamayng norms sa sakop, pero ang tanghaga o ang pag-maintain sa group harmony dili kaayo klaro.',
      4: 'Nakasunod ra sa kadaghanang norms; sakto ang timbang sa wordplay/irony ug sa gi-expect nga social behaviour sa grupo.',
      5: 'Perfect example sa sakop ug tanghaga norms: maayo kaayong pagka-gamit sa metaphorical irony, ug gipreserbar gyud sa target ang group harmony.',
    },
  },
  {
    key: 'confirms',
    label: 'Confirms to norms (playfulness)',
    question:
      'To what degree is the teasing explicitly playful rather than harmful (non ledere, sed ludere), aiming to provoke shared laughter and preserve social bonds?',
    questionBisaya:
      'Unsa ka-klaro nga lingaw-lingaw ug dili makadaot (non ledere, sed ludere) ang pagbugalbugal, nga ang gipangita kay katawa ug pagpaclose sa relasyon sa usag usa?',
    shortLeft: 'Harmful',
    shortRight: 'Playful',
    descriptions: {
      1: 'Feels malicious, offensive, or genuinely hurtful (ledere), disrupting social harmony.',
      2: 'Contains playful intent, but retains an uncomfortably sharp, aggressive, or hostile tone.',
      3: 'Balanced on the line between light teasing and potential personal offense.',
      4: 'Clearly playful (ludere) with minimal hostility; the target easily tolerates or enjoys the exchange.',
      5: 'Purely non-harmful and playful (non ledere, sed ludere); deliberately provokes shared laughter and reinforces camaraderie.',
    },
    descriptionsBisaya: {
      1: 'Malisyoso, offensive, o tinuod nga makasakit (ledere), nga nakaguba sa harmonic status sa grupo.',
      2: 'Naay playful intent, pero naay pabilin nga hait, aggressive, o bastos nga pamatian.',
      3: 'Naa sa tunga sa lingaw nga teasing ug sa posibleng makalapas o makasakit nga linya.',
      4: 'Klarong playful (ludere) ug walay hostility; dali ra gidawat o gilingawan sa target ang bayloay.',
      5: 'Dili makadaot ug purely lingaw-lingaw ra gyud (non ledere, sed ludere); gituyo gyud aron magdungan og katawa ug reinforce sa bond.',
    },
  },
  {
    key: 'ritualistic',
    label: 'Ritualistic qualities (joking relationship)',
    question:
      "How clearly does this exchange demonstrate an ongoing, habitual 'joking relationship' where mutual teasing occurs naturally due to deep familiarity and group acceptance?",
    questionBisaya:
      "Unsa ka-klaro nga gipakita ni nga interaction ang usa ka habitual nga 'joking relationship', where natural ra gyud ang pagbugalbugalay kay suod ug accepted na kaayo sa grupo?",
    shortLeft: 'Strangers',
    shortRight: 'Close Familiarity',
    descriptions: {
      1: 'Sounds like a one-off exchange between strangers or acquaintances with no established teasing boundary.',
      2: 'Implies slight familiarity, but the teasing feels hesitant or unaccustomed.',
      3: 'Shows moderate familiarity, though the exchange does not feel fully habitual.',
      4: 'Participants show clear familiarity, engaging comfortably in habitual back-and-forth teasing.',
      5: "Fully exemplifies an intimate joking relationship where teasing 'just happens' naturally as a sign of deep familiarity and group inclusion.",
    },
    descriptionsBisaya: {
      1: 'Murag usahay ra o first-time interaction sa mga strangers/dili kaayo kaila nga walay naandan nga boundary sa bugalbugal.',
      2: 'Naay gamay nga pagkaila, pero ang pagbugalbugal murag alanganin, kiwa, o dili pa pamilyar.',
      3: 'Naay sakto-sakto nga pagkaila, pero dili pa kaayo routine o habitual pamatian ang bayloay.',
      4: 'Klarong suod ug kaila na kaayo, ug komportable na nga nag-pasa-pasa og bugalbugal kay naandan na.',
      5: "Ehemplo gyud sa intimate nga joking relationship, where ang bugalbugal 'natural' nalang mahitabo kay suod ug completely accepted na sa grupo.",
    },
  },
]

const GUIDELINES = [
  {
    tag: '1 · Perceived sarcasm & irony',
    desc: 'Rate how sarcastic/ironic the utterance feels overall—ranging from a literal, direct statement to one rich in stylized irony, double-meaning, or mockery.',
    descBisaya:
      'I-rate kung unsa ka-sarcastic o ironic ang utterance overall—gikan sa literal ug direct nga statement hangtod sa puno sa irony, double-meaning, o bugalbugal.',
  },
  {
    tag: '2 · Social transaction',
    desc: 'A two-way exchange between the bugalbugalon (teaser) and target. Both must belong to the same speech community and share the same psychological space so meaning is preserved.',
    descBisaya:
      'Two way nga bayloay sa bugalbugalon ug target. Kinahanglan pareho sila og speech community ug psychological space para dili mawala o ma-misunderstand ang meaning.',
  },
  {
    tag: '3 · Historical & cultural specificity',
    desc: 'Bugalbugal is non-artificial. It is drawn from organic, unscripted everyday Bisaya social life and performed during ordinary occasions.',
    descBisaya:
      'Dili artificial ang bugalbugal. Gikuha ni gikan sa tinuod ug unscripted nga adlaw-adlaw nga kinabuhi sa mga Bisaya sa ordinaryong occasion.',
  },
  {
    tag: '4 · Norms of behavior & language (sakop & tanghaga)',
    desc: 'Participants belong to a social circle (sakop). The bugalbugalon guides the flow while the target preserves smooth interpersonal relationships (SIR). Language uses tanghaga—metaphor, paronomasia, and enigmatic play.',
    descBisaya:
      'Apil sa usa ka sakop (social circle) ang mga partisipante. Ang bugalbugalon ang nag-guide sa flow samtang ang target nag-maintain sa smooth interpersonal relationship (SIR). Ang language naggamit og tanghaga—metaphor, paranomasia, ug enimatic play',
  },
  {
    tag: '5 · Laughter & playful intent (non ledere, sed ludere)',
    desc: "The primary function is playfulness, not harm ('non ledere, sed ludere'). The target yields to the rules of the sakop and joins in the laughter to enhance group solidarity.",
    descBisaya:
      "Kalingawan ug dili ang pagpasakit ang main goal ('non ledere, sed ludere'). Ang target mo-play along sa rules sa sakop ug mo-join sa bugalbugal para mupalig-on sa bond sa grupo.",
  },
  {
    tag: '6 · Ritualistic qualities & joking relationship',
    desc: "A reiterative, habitual practice rooted in intimacy. Teasing 'just happens' naturally among familiar people, being targeted serves as a mark of full group acceptance.",
    descBisaya:
      "Naandan ug habitual nga practice tungod sa pagkasuod. Ang bugalbugal 'basta na lang mahitabo' sa mga suod na, ug ang pagkahimong target serves as a mark nga accepted ka fully sa grupo.",
  },
]

const NAV = ['Home', 'Annotate', 'Translate', 'React', 'Crowdsource']
const emptyRatings = () => Object.fromEntries(DIMENSIONS.map((d) => [d.key, null]))

export default function SarcasmScopeDemo({ posts = [], live, liveLabel = 'bugalbugalab.pages.dev' }) {
  const [index, setIndex] = useState(0)
  const [ratings, setRatings] = useState(emptyRatings)
  const [guess, setGuess] = useState(null)
  const [confidence, setConfidence] = useState(null)
  const [shareText, setShareText] = useState('')
  const [reported, setReported] = useState(false)
  const [guidelinesOpen, setGuidelinesOpen] = useState(true)
  const [lang, setLang] = useState('en')
  const [fading, setFading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [toast, setToast] = useState(null)
  const [done, setDone] = useState(0) // annotations "submitted" in this demo

  // Scroll capture. The page scrolls over the demo until the visitor clicks into it. From then on
  // every wheel scroll moves the demo, wherever the cursor is, and the page stays put until they
  // click outside the demo, press Esc or tab out of it.
  const rootRef = useRef(null)
  const appRef = useRef(null)
  const [active, setActive] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [exitHint, setExitHint] = useState(false)
  const hintTimer = useRef(0)
  const flashExitHint = () => {
    setExitHint(true)
    clearTimeout(hintTimer.current)
    hintTimer.current = setTimeout(() => setExitHint(false), 2600)
  }
  const activate = (on) => {
    setActive(on)
    if (on) flashExitHint()
    else setExitHint(false)
  }

  // Eased scrolling for the demo, so wheel input feels like the rest of the site
  const smooth = useRef({ target: 0, raf: 0 })
  const scrollDemo = (dy) => {
    const app = appRef.current
    if (!app) return
    const max = app.scrollHeight - app.clientHeight
    const st = smooth.current
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      app.scrollTop = Math.max(0, Math.min(max, app.scrollTop + dy))
      return
    }
    if (!st.raf) st.target = app.scrollTop
    st.target = Math.max(0, Math.min(max, st.target + dy))
    if (st.raf) return
    const step = () => {
      const d = st.target - app.scrollTop
      if (Math.abs(d) < 2) {
        app.scrollTop = st.target
        st.raf = 0
        return
      }
      app.scrollTop += d * 0.2
      st.raf = requestAnimationFrame(step)
    }
    st.raf = requestAnimationFrame(step)
  }

  useEffect(() => {
    if (!active) return
    const root = rootRef.current
    // Capture phase on window runs before the page's smooth-scroll listener, so the page never sees these
    const onWheel = (e) => {
      if (e.ctrlKey) return // leave pinch-zoom alone
      e.preventDefault()
      e.stopPropagation()
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? appRef.current.clientHeight : 1
      scrollDemo(e.deltaY * unit)
      if (!root.contains(e.target)) flashExitHint()
    }
    const onPointerDown = (e) => !root.contains(e.target) && activate(false)
    const onFocusIn = (e) => !root.contains(e.target) && activate(false)
    const onKey = (e) => e.key === 'Escape' && activate(false)
    window.addEventListener('wheel', onWheel, { passive: false, capture: true })
    document.addEventListener('pointerdown', onPointerDown, true)
    document.addEventListener('focusin', onFocusIn)
    document.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('wheel', onWheel, { capture: true })
      document.removeEventListener('pointerdown', onPointerDown, true)
      document.removeEventListener('focusin', onFocusIn)
      document.removeEventListener('keydown', onKey)
    }
  }, [active])

  useEffect(
    () => () => {
      clearTimeout(hintTimer.current)
      cancelAnimationFrame(smooth.current.raf)
    },
    [],
  )

  const post = posts[index] ?? null
  const ceb = lang === 'ceb'
  const ratedCount = Object.values(ratings).filter((v) => v !== null).length
  const total = DIMENSIONS.length
  const quickDone = guess !== null && confidence !== null
  const canSubmit = !!post && ratedCount === total && quickDone && !submitting

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type, id: Math.random() })
    setTimeout(() => setToast(null), 2600)
  }

  const resetForm = () => {
    setRatings(emptyRatings())
    setGuess(null)
    setConfidence(null)
    setShareText('')
    setReported(false)
  }

  const changeLang = (l) => {
    if (l === lang) return
    setFading(true)
    setTimeout(() => {
      setLang(l)
      setFading(false)
    }, 180)
  }

  const next = () => {
    resetForm()
    setIndex((i) => i + 1)
  }

  const submit = () => {
    if (!canSubmit) return
    setSubmitting(true)
    setTimeout(() => {
      setSubmitting(false)
      setDone((n) => n + 1)
      showToast('Annotation submitted')
      next()
    }, 650)
  }

  const skip = () => {
    if (!post || submitting) return
    showToast('Skipped')
    next()
  }

  const restart = () => {
    resetForm()
    setIndex(0)
  }

  const navClick = (link) => {
    if (link !== 'Annotate') showToast(`${link} isn't part of this demo. Open the live app to try it.`, 'info')
  }

  return (
    <div
      ref={rootRef}
      className="ss-root absolute inset-0 flex flex-col overflow-hidden"
      style={{ fontFamily: "'Manrope Variable', 'Manrope', sans-serif" }}
      onPointerDown={() => !active && activate(true)}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => !active && activate(true)}
    >
      {/* browser frame */}
      <div className="ss-chrome">
        <span className="ss-dots" aria-hidden>
          <i style={{ background: '#ff5f57' }} />
          <i style={{ background: '#febc2e' }} />
          <i style={{ background: '#28c840' }} />
        </span>
        <span className="ss-url">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden>
            <rect x="5" y="11" width="14" height="9" rx="2" stroke="currentColor" strokeWidth="2" />
            <path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{liveLabel}/annotate</span>
        </span>
        {live && (
          <a className="ss-open" href={live} target="_blank" rel="noreferrer">
            Open live app
          </a>
        )}
      </div>

      {/* app */}
      <div className="ss-app" ref={appRef}>
        <header className="ss-nav">
          <span className="ss-logo">SarcasmScope</span>
          <nav className="ss-links" aria-label="SarcasmScope pages">
            {NAV.map((l) => (
              <button key={l} type="button" onClick={() => navClick(l)} className={l === 'Annotate' ? 'is-active' : ''} aria-current={l === 'Annotate' ? 'page' : undefined}>
                {l}
              </button>
            ))}
          </nav>
          <span className="ss-user" aria-hidden>
            <span className="ss-logout">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H3" stroke="#e5484d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span className="ss-avatar">AJ</span>
          </span>
        </header>

        <main className={`ss-page ${fading ? 'is-fading' : ''}`}>
          <header className="ss-hero">
            <h1>Annotation Workspace</h1>
            <p>Rate each dimension of bugalbugal for the post below.</p>
          </header>

          <div className="ss-lang-bar">
            <div className="ss-lang" role="group" aria-label="Language">
              {[
                ['en', 'EN'],
                ['ceb', 'Bisaya'],
              ].map(([k, t]) => (
                <button key={k} type="button" className={lang === k ? 'is-active' : ''} aria-pressed={lang === k} onClick={() => changeLang(k)}>
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="ss-layout">
            {/* left: post and guidelines */}
            <div className="ss-post-col">
              <div className="ss-card ss-post-card">
                {post ? (
                  <div className="ss-post-content">
                    <div className="ss-post-meta">
                      <div className="ss-avatar-sm">CU</div>
                      <div>
                        <div className="ss-username">Cebuano User</div>
                        <div className="ss-post-id">Post ID: #{post.id}</div>
                      </div>
                      <span className="ss-badge">Bisaya</span>
                    </div>
                    <div className="ss-post-box">
                      <p>{post.text}</p>
                    </div>
                  </div>
                ) : (
                  <div className="ss-empty">
                    <div className="ss-empty-icon" aria-hidden>
                      ◎
                    </div>
                    <p className="ss-empty-title">No posts require annotation right now.</p>
                    <p className="ss-empty-note">
                      That's the end of the demo{done ? `: you annotated ${done} ${done === 1 ? 'post' : 'posts'}` : ''}. Nothing was saved. In the real app, the next post from the dataset
                      loads here.
                    </p>
                    <div className="ss-empty-actions">
                      <button type="button" className="ss-btn-primary" onClick={restart}>
                        Annotate again
                      </button>
                      {live && (
                        <a className="ss-btn-ghost" href={live} target="_blank" rel="noreferrer">
                          Open SarcasmScope
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="ss-card ss-guidelines">
                <button type="button" className="ss-gl-toggle" onClick={() => setGuidelinesOpen((o) => !o)} aria-expanded={guidelinesOpen}>
                  <span className="ss-gl-left">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                      <circle cx="12" cy="12" r="10" stroke={C.primary} strokeWidth="1.5" />
                      <path d="M12 16v-4M12 8h.01" stroke={C.primary} strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                    Annotation guidelines
                  </span>
                  <span className="ss-gl-state">{guidelinesOpen ? 'Close' : 'Open'}</span>
                </button>
                {guidelinesOpen && (
                  <div className="ss-gl-body">
                    {GUIDELINES.map((g) => (
                      <div key={g.tag} className="ss-gl-item">
                        <span className="ss-gl-tag">{g.tag}</span>
                        <p className="ss-i18n" lang={ceb ? 'ceb' : 'en'}>
                          {ceb ? g.descBisaya : g.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* right: rating panel */}
            <div className="ss-controls-col">
              <div className="ss-card ss-pad">
                <div className="ss-dim-label">Sarcastic or not?</div>
                <p className="ss-dim-q ss-i18n">
                  {ceb ? 'Indicate kung sarcastic ba o dili ang imong pagtan-aw ani nga post.' : 'Indicate whether you perceive this post as sarcastic or not.'}
                </p>
                <div className="ss-toggle" role="group" aria-label="Sarcastic or not">
                  {[
                    ['yes', 'Sarcastic', 'M8 15s1.5 2 4 2 4-2 4-2'],
                    ['no', 'Not Sarcastic', 'M8 16s1.5-2 4-2 4 2 4 2'],
                  ].map(([v, t, mouth]) => (
                    <button key={v} type="button" className={guess === v ? 'is-active' : ''} aria-pressed={guess === v} onClick={() => setGuess(v)}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                        <path d={mouth} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                        <path d="M9 9h.01M15 9h.01" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                      </svg>
                      {t}
                    </button>
                  ))}
                </div>
                <div className="ss-divider" />
                <div className="ss-dim-label">Confidence level</div>
                <p className="ss-dim-q ss-i18n">{ceb ? 'Unsa ka sigurado sa imong tubag?' : 'How confident are you in that call?'}</p>
                <Scale value={confidence} onChange={setConfidence} label="Confidence rating 1 to 5" />
                <div className="ss-scale-labels" aria-hidden>
                  <span>Not confident</span>
                  <span>Very confident</span>
                </div>
              </div>

              <div className="ss-card ss-pad">
                <div className="ss-counter">
                  <span style={{ color: ratedCount === total ? ACCENT : C.textSubtle }}>
                    {ratedCount}/{total} dimensions rated
                  </span>
                  {!quickDone && <span className="ss-counter-note">Also choose Sarcastic or Not Sarcastic and a confidence level.</span>}
                </div>
                <div className="ss-divider" />

                {DIMENSIONS.map((d, i) => (
                  <div key={d.key}>
                    <div className="ss-dim">
                      <div className="ss-dim-head">
                        <span className="ss-dim-label">{d.label}</span>
                        <span className="ss-dim-num">{i + 1}</span>
                      </div>
                      <p className="ss-dim-q ss-i18n">{ceb ? d.questionBisaya : d.question}</p>
                      <Scale value={ratings[d.key]} onChange={(n) => setRatings((r) => ({ ...r, [d.key]: n }))} label={`${d.label} rating 1 to 5`} />
                      <div className="ss-scale-labels" aria-hidden>
                        <span>{d.shortLeft}</span>
                        <span>{d.shortRight}</span>
                      </div>
                      {ratings[d.key] && (
                        <div className="ss-desc" key={`${d.key}-${ratings[d.key]}`}>
                          <div className="ss-desc-score">Selected: {ratings[d.key]}</div>
                          <div className="ss-i18n">{(ceb ? d.descriptionsBisaya : d.descriptions)[ratings[d.key]]}</div>
                        </div>
                      )}
                    </div>
                    <div className="ss-divider" />
                  </div>
                ))}

                <div className="ss-share">
                  <label htmlFor="ss-share">
                    Anything You'd Like to Share? <span>(optional)</span>
                  </label>
                  <textarea id="ss-share" placeholder="Type what's on your mind here..." value={shareText} onChange={(e) => setShareText(e.target.value)} />
                </div>

                <button type="button" className="ss-submit" disabled={!canSubmit} onClick={submit}>
                  {submitting ? (
                    'Submitting…'
                  ) : (
                    <>
                      Submit Annotation
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                        <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </>
                  )}
                </button>
                <div className="ss-secondary">
                  <button type="button" className="ss-skip" onClick={skip} disabled={!post}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                      <path d="M5 4l10 8-10 8V4z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                      <path d="M19 5v14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                    Skip Item
                  </button>
                  <button
                    type="button"
                    className={`ss-report ${reported ? 'is-active' : ''}`}
                    onClick={() => setReported((r) => !r)}
                    aria-pressed={reported}
                    aria-label="Report this post"
                    title="Report this post"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                      <path d="M4 21V4h12l1 5h4v10H4z" stroke={reported ? '#c17a6e' : C.textSubtle} strokeWidth="1.5" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      <div className={`ss-ring ${active ? 'is-on' : ''}`} aria-hidden />
      <div className={`ss-hint ${exitHint || (hovered && !active) ? 'is-on' : ''}`} aria-hidden>
        {active ? 'Click outside the demo or press Esc to scroll the page' : 'Click inside to scroll the demo'}
      </div>

      {toast && (
        <div key={toast.id} role="status" aria-live="polite" className={`ss-toast is-${toast.type}`}>
          {toast.msg}
        </div>
      )}

      <style>{CSS}</style>
    </div>
  )
}

function Scale({ value, onChange, label }) {
  return (
    <div className="ss-scale" role="group" aria-label={label}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" className={value === n ? 'is-active' : ''} aria-pressed={value === n} onClick={() => onChange(n)}>
          {n}
        </button>
      ))}
    </div>
  )
}

// Ported from AnnotatePage.tsx. Breakpoints follow the demo's own width, not the screen's.
const CSS = `
.ss-root { container-type: inline-size; background: ${C.bg}; color: ${C.textDark}; }
.ss-root button { font-family: inherit; }

.ss-chrome { flex: none; height: 38px; display: flex; align-items: center; gap: 12px; padding: 0 14px; background: #ecebe6; border-bottom: 1px solid rgba(0,0,0,.06); }
.ss-dots { display: flex; gap: 6px; }
.ss-dots i { width: 11px; height: 11px; border-radius: 50%; display: block; }
.ss-url { flex: 1; min-width: 0; max-width: 420px; margin: 0 auto; display: flex; align-items: center; justify-content: center; gap: 6px; height: 24px; padding: 0 8px; border-radius: 7px; background: #fff; color: ${C.textSubtle}; font-size: 12px; font-weight: 500; white-space: nowrap; overflow: hidden; }
.ss-url svg { flex: none; }
.ss-open { font-size: 12px; font-weight: 700; color: ${C.primary}; text-decoration: none; white-space: nowrap; }
.ss-open:hover { text-decoration: underline; }

.ss-app { flex: 1; min-height: 0; overflow-y: auto; }
.ss-ring { position: absolute; inset: 0; z-index: 30; pointer-events: none; border-radius: inherit; box-shadow: inset 0 0 0 0 transparent; transition: box-shadow .25s ease; }
.ss-ring.is-on { box-shadow: inset 0 0 0 3px ${C.accentGreen}; }
.ss-hint { position: absolute; left: 50%; bottom: 18px; z-index: 25; pointer-events: none; transform: translate(-50%, 6px); opacity: 0; padding: 8px 14px; border-radius: 999px; background: rgba(27,28,23,.82); color: #fff; font-size: 12.5px; font-weight: 600; white-space: nowrap; transition: opacity .25s ease .5s, transform .25s ease .5s; }
.ss-hint.is-on { opacity: 1; transform: translate(-50%, 0); }
.ss-ring.is-on ~ .ss-hint { transition-delay: 0s; }

.ss-nav { position: sticky; top: 0; z-index: 5; display: flex; align-items: center; gap: 16px; height: 58px; padding: 0 22px; background: #fff; box-shadow: 0 4px 14px rgba(54,76,132,.06); }
.ss-logo { font-size: 20px; font-weight: 800; color: ${C.primary}; letter-spacing: -0.01em; }
.ss-links { display: none; margin: 0 auto; gap: 4px; }
.ss-links button { border: 0; background: none; padding: 8px 14px; border-radius: 10px; font-size: 14px; font-weight: 500; color: ${C.textDark}; cursor: pointer; }
.ss-links button:hover:not(.is-active) { background: rgba(65,94,149,.06); }
.ss-links button.is-active { background: ${C.accentGreen}; font-weight: 600; }
.ss-user { margin-left: auto; display: flex; align-items: center; gap: 10px; }
.ss-logout { width: 34px; height: 34px; border-radius: 50%; border: 1px solid ${C.borderStrong}; display: flex; align-items: center; justify-content: center; }
.ss-avatar { width: 36px; height: 36px; border-radius: 50%; background: ${C.primaryLight}; color: #fff; font-size: 13px; font-weight: 700; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 0 2px #fff, 0 0 0 3px ${C.primaryLight}; }

.ss-page { max-width: 1200px; margin: 0 auto; padding: 22px 16px 40px; }
.ss-hero { margin-bottom: 18px; }
.ss-hero h1 { margin: 0; font-size: 22px; font-weight: 800; line-height: 1.25; }
.ss-hero p { margin: 4px 0 0; font-size: 13px; color: ${C.textMuted}; }

.ss-lang-bar { display: flex; justify-content: flex-end; margin-bottom: 12px; }
.ss-lang { display: flex; padding: 2px; border-radius: 999px; background: rgba(65,94,149,.08); }
.ss-lang button { border: 0; background: none; cursor: pointer; font-size: 11px; font-weight: 700; color: ${C.textSubtle}; padding: 4px 10px; border-radius: 999px; transition: background .2s, color .2s; }
.ss-lang button.is-active { background: ${C.primary}; color: #fff; }
.ss-i18n { transition: opacity .18s ease, transform .18s ease; }
.ss-page.is-fading .ss-i18n { opacity: 0; transform: translateY(3px); }

.ss-layout { display: flex; flex-direction: column; gap: 18px; }
.ss-post-col, .ss-controls-col { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
.ss-card { background: ${C.card}; border-radius: 20px; border: 1px solid ${C.border}; box-shadow: ${C.shadow}; }
.ss-pad { padding: 20px 20px 18px; }

.ss-post-card { padding: 24px 22px; min-height: 180px; display: flex; align-items: center; }
.ss-post-content { width: 100%; display: flex; flex-direction: column; gap: 16px; }
.ss-post-meta { display: flex; align-items: center; gap: 12px; }
.ss-avatar-sm { width: 36px; height: 36px; border-radius: 50%; background: ${C.primaryLight}; color: ${C.primary}; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 800; flex: none; }
.ss-username { font-size: 14px; font-weight: 700; line-height: 1.3; }
.ss-post-id { font-size: 11px; color: ${C.textSubtle}; line-height: 1.3; word-break: break-all; }
.ss-badge { margin-left: auto; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: .06em; background: ${C.accentGreen}; color: #4a6c1e; padding: 4px 10px; border-radius: 999px; flex: none; }
.ss-post-box { background: ${C.bg}; border-radius: 14px; padding: 18px 20px; }
.ss-post-box p { margin: 0; font-size: 15px; line-height: 1.6; font-style: italic; }

.ss-empty { width: 100%; text-align: center; padding: 12px 0; color: ${C.textSubtle}; }
.ss-empty-icon { font-size: 34px; opacity: .4; margin-bottom: 8px; }
.ss-empty-title { margin: 0; font-size: 14px; font-weight: 600; color: ${C.textMuted}; }
.ss-empty-note { margin: 8px auto 0; max-width: 40ch; font-size: 12.5px; line-height: 1.55; }
.ss-empty-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 16px; }
.ss-btn-primary, .ss-btn-ghost { height: 40px; padding: 0 16px; border-radius: 12px; font-size: 13px; font-weight: 700; display: inline-flex; align-items: center; cursor: pointer; text-decoration: none; }
.ss-btn-primary { border: 0; background: ${C.primary}; color: #fff; }
.ss-btn-ghost { border: 1px solid ${C.borderStrong}; background: #fff; color: ${C.primary}; }

.ss-guidelines { overflow: hidden; }
.ss-gl-toggle { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 15px 20px; background: none; border: 0; cursor: pointer; font-size: 14px; font-weight: 700; color: ${C.textDark}; text-align: left; }
.ss-gl-toggle:hover { background: rgba(65,94,149,.03); }
.ss-gl-left { display: flex; align-items: center; gap: 8px; }
.ss-gl-state { font-size: 13px; font-weight: 500; color: ${C.textSubtle}; }
.ss-gl-body { border-top: 1px solid ${C.border}; padding: 16px 20px 20px; display: flex; flex-direction: column; gap: 14px; }
.ss-gl-item { display: flex; flex-direction: column; gap: 4px; }
.ss-gl-tag { width: fit-content; font-size: 10px; font-weight: 700; letter-spacing: .05em; text-transform: uppercase; background: rgba(65,94,149,.08); color: ${C.primary}; padding: 2px 8px; border-radius: 4px; }
.ss-gl-item p { margin: 0; font-size: 12px; line-height: 1.55; color: ${C.textMuted}; }

.ss-dim-label { font-size: 13px; font-weight: 800; line-height: 1.3; }
.ss-dim-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; margin-bottom: 6px; }
.ss-dim-num { font-size: 11px; font-weight: 700; color: ${C.primary}; background: rgba(65,94,149,.08); border-radius: 4px; padding: 1px 6px; flex: none; }
.ss-dim-q { margin: 6px 0 10px; font-size: 12px; line-height: 1.5; color: ${C.textMuted}; }
.ss-dim-head + .ss-dim-q { margin-top: 0; }
.ss-dim { padding-bottom: 16px; }
.ss-divider { height: 1px; background: ${C.border}; margin: 16px 0; }

.ss-toggle { display: flex; gap: 10px; margin-top: 2px; }
.ss-toggle button { flex: 1; display: flex; align-items: center; justify-content: center; gap: 8px; height: 44px; border-radius: 12px; border: 1px solid ${C.borderStrong}; background: #fff; color: ${C.textMuted}; font-size: 14px; font-weight: 700; cursor: pointer; transition: background .15s, color .15s, border-color .15s; }
.ss-toggle button:hover:not(.is-active) { background: rgba(65,94,149,.06); color: ${C.primary}; border-color: ${C.primaryLight}; }
.ss-toggle button.is-active { background: ${C.primary}; color: #fff; border-color: ${C.primary}; }

.ss-scale { display: flex; gap: 6px; }
.ss-scale button { flex: 1; height: 38px; border-radius: 999px; border: 1px solid ${C.borderStrong}; background: #fff; color: ${C.textSubtle}; font-size: 15px; font-weight: 700; cursor: pointer; padding: 0; transition: background .15s, color .15s, border-color .15s; }
.ss-scale button:hover:not(.is-active) { background: rgba(65,94,149,.06); color: ${C.primary}; border-color: ${C.primaryLight}; }
.ss-scale button.is-active { background: ${C.primary}; color: #fff; border-color: ${C.primary}; }
.ss-scale-labels { display: flex; justify-content: space-between; padding: 0 4px; margin-top: 6px; font-size: 11px; font-weight: 700; color: ${C.textSubtle}; }

.ss-desc { margin-top: 10px; padding: 12px 14px; background: #f8fafc; border-left: 4px solid ${ACCENT}; border-radius: 10px; font-size: 12px; line-height: 1.6; color: ${C.textMuted}; animation: ssFade .2s ease; }
.ss-desc-score { font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: .05em; color: ${ACCENT}; margin-bottom: 6px; }
@keyframes ssFade { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }

.ss-counter { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; text-align: right; font-size: 11px; font-weight: 600; padding: 2px 4px 0; }
.ss-counter-note { font-size: 12px; font-weight: 500; color: ${C.textMuted}; }

.ss-share { display: flex; flex-direction: column; gap: 10px; margin-bottom: 16px; }
.ss-share label { font-size: 14px; font-weight: 700; }
.ss-share label span { font-weight: 500; color: ${C.textSubtle}; }
.ss-share textarea { width: 100%; min-height: 80px; resize: vertical; border-radius: 14px; border: 1px solid ${C.borderStrong}; background: ${C.bg}; padding: 12px 14px; font: inherit; font-size: 13px; color: ${C.textDark}; box-sizing: border-box; outline: none; }
.ss-share textarea:focus { border-color: ${C.primaryLight}; }

.ss-submit { width: 100%; height: 48px; display: flex; align-items: center; justify-content: center; gap: 8px; border: 0; border-radius: 12px; background: ${C.primary}; color: #fff; font-size: 15px; font-weight: 700; cursor: pointer; box-shadow: 0 4px 14px rgba(65,94,149,.22); margin-bottom: 10px; transition: background .15s, opacity .15s; }
.ss-submit:hover:not(:disabled) { background: #354e7c; }
.ss-submit:disabled { background: ${C.primaryLight}; box-shadow: none; cursor: not-allowed; opacity: .7; }
.ss-secondary { display: flex; gap: 10px; }
.ss-skip { flex: 1; height: 44px; display: flex; align-items: center; justify-content: center; gap: 8px; border-radius: 12px; border: 1px solid ${C.borderStrong}; background: #fff; color: ${C.textMuted}; font-size: 14px; font-weight: 600; cursor: pointer; }
.ss-skip:hover:not(:disabled) { background: ${C.bg}; color: ${C.textDark}; border-color: ${C.textSubtle}; }
.ss-skip:disabled { opacity: .5; cursor: not-allowed; }
.ss-report { width: 44px; height: 44px; flex: none; border-radius: 12px; border: 1px solid ${C.borderStrong}; background: #fff; display: flex; align-items: center; justify-content: center; cursor: pointer; }
.ss-report.is-active { background: rgba(193,122,110,.12); border-color: #c17a6e; }

.ss-toast { position: absolute; right: 16px; bottom: 16px; z-index: 20; max-width: min(360px, calc(100% - 32px)); padding: 10px 14px; border-radius: 10px; color: #fff; font-size: 13px; font-weight: 700; box-shadow: 0 6px 18px rgba(0,0,0,.12); animation: ssFade .2s ease; }
.ss-toast.is-success { background: #16a34a; }
.ss-toast.is-info { background: ${C.primary}; }

.ss-root :focus-visible { outline: 2px solid ${C.primary}; outline-offset: 2px; }

@container (min-width: 760px) {
  .ss-links { display: flex; }
  .ss-page { padding: 28px 28px 52px; }
  .ss-hero { text-align: center; }
  .ss-hero h1 { font-size: 26px; }
  .ss-layout { flex-direction: row; align-items: flex-start; gap: 22px; }
  .ss-post-col { flex: 1; position: sticky; top: 76px; }
  .ss-controls-col { flex: 1; }
  .ss-post-card { min-height: 230px; padding: 28px 26px; }
}
@container (min-width: 1040px) {
  .ss-post-col { flex: 0 0 47%; }
}
@media (prefers-reduced-motion: reduce) {
  .ss-i18n, .ss-desc, .ss-toast, .ss-hint, .ss-ring { transition: none; animation: none; }
}
`
