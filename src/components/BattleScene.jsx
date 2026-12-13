import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion'
import '@fontsource/bangers'

/*
  A playable slice of Tadhana's combat screen, built from the game's own art.
  The stage is always 16:9 and every position below is a fraction of its width (W) or
  height (H), measured from an in-game screenshot so the layout matches the real game.
*/

const asset = (p) => `${import.meta.env.BASE_URL}projects/tadhana/${p}`

// Sprite frame sequences (ping-pong loops, as exported from the game)
const ENEMY_FRAMES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2]
const PLAYER_FRAMES = [1, 2, 3, 2]

const LAYOUT = {
  topBar: 0.059, // H
  sprite: 0.259, // H, both characters share the game's 256px canvas scale
  spriteBottom: 0.277, // H
  player: { cx: 0.22, bar: { x: 0.156, w: 0.12, y: 0.692 } },
  enemy: { cx: 0.73, bar: { x: 0.674, w: 0.119, y: 0.707 } },
  mana: { x: 0.161, y: 0.756, w: 0.051 },
  endTurn: { x: 0.785, y: 0.789, w: 0.111 },
  discard: { x: 0.099, y: 0.895, w: 0.038 },
  draw: { x: 0.8, y: 0.884, w: 0.037 },
  exhaust: { x: 0.881, y: 0.874, w: 0.037 },
  hand: { cx: 0.493, top: 0.765, cardW: 0.115, spacing: 0.55, tilt: 8, arc: 0.085 },
}

const CARDS = {
  sibat: { name: 'Sibat', cost: 1, kind: 'attack', dmg: 5 },
  gaway: { name: 'Gaway', cost: 1, kind: 'attack', dmg: 5 },
  kalasag: { name: 'Kalasag', cost: 1, kind: 'buff', block: 5 },
  hilot: { name: 'Hilot', cost: 1, kind: 'buff', heal: 5, exhaust: true },
  'hiwa-ng-manananggal': { name: 'Hiwa ng Manananggal', cost: 2, kind: 'attack', dmg: 4, bleed: 3 },
  'kulog-ng-kidlat': { name: 'Kulog ng Kidlat', cost: 2, kind: 'attack', dmg: 8 },
  'suntok-ng-kapre': { name: 'Suntok ng Kapre', cost: 2, kind: 'attack', dmg: 7 },
  'sipa-ng-tikbalang': { name: 'Sipa ng Tikbalang', cost: 2, kind: 'attack', dmg: 4, draw: 2 },
  'kagat-ng-aswang': { name: 'Kagat ng Aswang', cost: 3, kind: 'attack', dmg: 7, lifesteal: true },
}
const DECK = [
  'sibat', 'sibat', 'gaway', 'kalasag', 'kalasag', 'hilot',
  'hiwa-ng-manananggal', 'kulog-ng-kidlat', 'suntok-ng-kapre', 'sipa-ng-tikbalang', 'kagat-ng-aswang',
]
const PLAYER_MAX = 50
const ENEMY_MAX = 40
const MAX_MANA = 3
const HAND_SIZE = 5
const ENEMY_HITS = [7, 9, 6, 11, 8, 12]

const comic = {
  fontFamily: 'Bangers, Impact, sans-serif',
  letterSpacing: '0.03em',
  WebkitTextStroke: '0.06em #3a0b12',
  paintOrder: 'stroke fill',
}

let uidSeq = 0
const shuffle = (a) => {
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[r[i], r[j]] = [r[j], r[i]]
  }
  return r
}

function drawCards(s, n) {
  let draw = [...s.draw]
  let discard = [...s.discard]
  const hand = [...s.hand]
  for (let i = 0; i < n && hand.length < 10; i++) {
    if (!draw.length) {
      if (!discard.length) break
      draw = shuffle(discard)
      discard = []
    }
    hand.push({ ...draw.shift(), drawnAt: Date.now(), order: i })
  }
  return { ...s, draw, discard, hand }
}

function newGame() {
  return drawCards(
    {
      draw: shuffle(DECK.map((id) => ({ uid: ++uidSeq, id }))),
      discard: [],
      hand: [],
      mana: MAX_MANA,
      hp: PLAYER_MAX,
      block: 0,
      enemyHp: ENEMY_MAX,
      bleed: 0,
      turn: 1,
      phase: 'player',
    },
    HAND_SIZE,
  )
}

function useSize(ref) {
  const [size, setSize] = useState({ w: 1280, h: 720 })
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
  return size
}

/* ---------- pieces ---------- */

// Plays the original PNG frames. All frames stay mounted so swapping never flickers.
function Sprite({ dir, frames, fps, alt, eager }) {
  const [i, setI] = useState(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => setI((v) => (v + 1) % frames.length), 1000 / fps)
    return () => clearInterval(id)
  }, [frames.length, fps])
  const unique = [...new Set(frames)]
  return (
    <div className="relative h-full w-full" role="img" aria-label={alt}>
      {unique.map((f) => (
        <img
          key={f}
          src={asset(`sprites/${dir}/${f}.png`)}
          alt=""
          draggable="false"
          loading={eager ? 'eager' : 'lazy'}
          className="absolute inset-0 h-full w-full"
          style={{ visibility: f === frames[i] ? 'visible' : 'hidden' }}
        />
      ))}
    </div>
  )
}

function HpBar({ hp, max, block, h }) {
  const barH = Math.max(5, h * 0.011)
  return (
    <div className="relative h-full w-full">
      {block > 0 && (
        <div className="absolute top-1/2 right-full mr-[0.3em] -translate-y-1/2">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="relative flex items-center justify-center">
            <svg viewBox="0 0 24 28" style={{ height: h * 0.045 }} aria-hidden>
              <path d="M12 1 L23 5 V13 C23 20 18 25 12 27 C6 25 1 20 1 13 V5 Z" fill="#2f7fd6" stroke="#0c2a52" strokeWidth="2" />
            </svg>
            <span className="absolute text-white" style={{ ...comic, fontSize: h * 0.026, WebkitTextStroke: '0.06em #0c2a52' }}>
              {block}
            </span>
          </motion.div>
        </div>
      )}
      <div
        className="absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-hidden rounded-full bg-black/45"
        style={{ height: barH, boxShadow: block > 0 ? '0 0 0 2px #4aa3ff' : 'none' }}
      >
        <motion.div
          className="h-full rounded-full bg-[#e3242b]"
          animate={{ width: `${(hp / max) * 100}%` }}
          transition={{ type: 'spring', stiffness: 120, damping: 20 }}
        />
      </div>
      <p
        className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center leading-none text-white"
        style={{ fontFamily: 'Arial, Helvetica, sans-serif', fontSize: h * 0.0165, textShadow: '0 1px 2px rgba(0,0,0,.8)' }}
      >
        {hp} / {max}
      </p>
    </div>
  )
}

function Floats({ items, h }) {
  return (
    <AnimatePresence>
      {items.map((f) => (
        <motion.span
          key={f.id}
          initial={{ opacity: 0, y: 10, scale: 0.6 }}
          animate={{ opacity: [0, 1, 1, 0], y: -h * 0.09, scale: [0.6, 1.25, 1, 1] }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
          className="pointer-events-none absolute left-1/2 top-[25%] whitespace-nowrap"
          style={{ ...comic, color: f.color, fontSize: h * 0.06, x: `calc(-50% + ${f.dx}px)` }}
        >
          {f.text}
        </motion.span>
      ))}
    </AnimatePresence>
  )
}

const box = (w, h, { x, y, w: bw }) => ({ left: x * w, top: y * h, width: bw * w })

/* ---------- the scene ---------- */

export default function BattleScene({ hint }) {
  const stage = useRef(null)
  const { w, h } = useSize(stage)
  const [game, setGame] = useState(newGame)
  const g = useRef(game)
  g.current = game

  const [hovered, setHovered] = useState(null)
  const [selected, setSelected] = useState(null)
  const [dragging, setDragging] = useState(null)
  const [denied, setDenied] = useState({ uid: null, n: 0 })
  const [exitTarget, setExitTarget] = useState('enemy')
  const [banner, setBanner] = useState(null)
  const [enemyFloats, setEnemyFloats] = useState([])
  const [playerFloats, setPlayerFloats] = useState([])
  const [showHint, setShowHint] = useState(true)

  const playerFx = useAnimationControls()
  const enemyFx = useAnimationControls()
  const manaFx = useAnimationControls()
  const timers = useRef([])

  const later = useCallback((ms, fn) => {
    timers.current.push(setTimeout(fn, ms))
  }, [])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const float = (who, text, color) => {
    const id = Math.random()
    const set = who === 'enemy' ? setEnemyFloats : setPlayerFloats
    set((f) => [...f, { id, text, color, dx: (Math.random() - 0.5) * w * 0.03 }])
    later(1100, () => set((f) => f.filter((x) => x.id !== id)))
  }

  const commit = (next) => {
    g.current = next
    setGame(next)
  }

  const showBanner = (text) => {
    setBanner({ text, id: Math.random() })
    later(1000, () => setBanner(null))
  }

  const L = LAYOUT
  const S = h * L.sprite
  const cardW = w * L.hand.cardW
  const cardH = cardW * (440 / 340)

  /* ----- actions ----- */

  const play = (uid) => {
    const s = g.current
    if (s.phase !== 'player') return
    const c = s.hand.find((x) => x.uid === uid)
    if (!c) return
    const card = CARDS[c.id]
    if (card.cost > s.mana) {
      setDenied((d) => ({ uid, n: d.n + 1 }))
      manaFx.start({ scale: [1, 1.18, 1], filter: ['hue-rotate(0deg)', 'hue-rotate(150deg)', 'hue-rotate(0deg)'], transition: { duration: 0.45 } })
      return
    }
    setShowHint(false)
    setExitTarget(card.kind === 'attack' ? 'enemy' : 'player')
    setSelected(null)
    setHovered(null)
    commit({
      ...s,
      mana: s.mana - card.cost,
      hand: s.hand.filter((x) => x.uid !== uid),
      discard: card.exhaust ? s.discard : [...s.discard, { uid: c.uid, id: c.id }],
      phase: 'busy',
    })
    later(320, () => resolve(card))
  }

  const resolve = (card) => {
    let s = { ...g.current }
    if (card.kind === 'attack') {
      const dealt = Math.min(s.enemyHp, card.dmg)
      playerFx.start({ x: [0, w * 0.04, 0], transition: { duration: 0.35 } })
      enemyFx.start({ x: [0, 16, -10, 6, 0], filter: ['brightness(1)', 'brightness(2.4)', 'brightness(1)'], transition: { duration: 0.45 } })
      float('enemy', `-${card.dmg}`, '#ffd23f')
      s.enemyHp -= dealt
      if (card.bleed) {
        s.bleed += card.bleed
        later(250, () => float('enemy', `+${card.bleed} bleed`, '#ff5a5f'))
      }
      if (card.lifesteal && dealt > 0) {
        s.hp = Math.min(PLAYER_MAX, s.hp + dealt)
        later(200, () => float('player', `+${dealt}`, '#7dff9a'))
      }
      if (card.draw) s = drawCards(s, card.draw)
    } else {
      playerFx.start({ y: [0, -14, 0], transition: { duration: 0.4 } })
      if (card.block) {
        s.block += card.block
        float('player', `+${card.block} block`, '#7cc4ff')
      }
      if (card.heal) {
        s.hp = Math.min(PLAYER_MAX, s.hp + card.heal)
        float('player', `+${card.heal}`, '#7dff9a')
      }
    }
    s.phase = s.enemyHp <= 0 ? 'won' : 'player'
    if (s.enemyHp <= 0) enemyFx.start({ opacity: 0, y: 30, filter: 'brightness(3)', transition: { duration: 0.8 } })
    commit(s)
  }

  const endTurn = () => {
    const s = g.current
    if (s.phase !== 'player') return
    setExitTarget('discard')
    setSelected(null)
    setHovered(null)
    commit({ ...s, discard: [...s.discard, ...s.hand.map(({ uid, id }) => ({ uid, id }))], hand: [], phase: 'busy' })
    showBanner('Enemy turn')

    later(900, () => {
      const t = { ...g.current }
      if (t.bleed > 0) {
        float('enemy', `-${t.bleed}`, '#ff5a5f')
        enemyFx.start({ filter: ['brightness(1)', 'brightness(1.8) saturate(2)', 'brightness(1)'], transition: { duration: 0.4 } })
        t.enemyHp = Math.max(0, t.enemyHp - t.bleed)
        t.bleed -= 1
        if (t.enemyHp <= 0) {
          enemyFx.start({ opacity: 0, y: 30, transition: { duration: 0.8 } })
          commit({ ...t, phase: 'won' })
          return
        }
        commit(t)
      }

      later(450, () => {
        enemyFx.start({ x: [0, -w * 0.38, 0], transition: { duration: 0.6, times: [0, 0.45, 1], ease: 'easeInOut' } })
        later(280, () => {
          const u = { ...g.current }
          const dmg = ENEMY_HITS[(u.turn - 1) % ENEMY_HITS.length]
          const hit = Math.max(0, dmg - u.block)
          u.block = Math.max(0, u.block - dmg)
          u.hp = Math.max(0, u.hp - hit)
          float('player', hit ? `-${hit}` : 'Blocked', hit ? '#ffd23f' : '#7cc4ff')
          playerFx.start({ x: [0, -14, 8, -4, 0], filter: ['brightness(1)', 'brightness(2)', 'brightness(1)'], transition: { duration: 0.4 } })
          commit({ ...u, phase: u.hp <= 0 ? 'lost' : 'busy' })
          if (u.hp <= 0) return

          later(800, () => {
            const v = g.current
            showBanner('Your turn')
            commit(drawCards({ ...v, block: 0, mana: MAX_MANA, turn: v.turn + 1, phase: 'player' }, HAND_SIZE))
          })
        })
      })
    })
  }

  const restart = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    enemyFx.set({ opacity: 1, y: 0, x: 0, filter: 'brightness(1)' })
    setEnemyFloats([])
    setPlayerFloats([])
    setBanner(null)
    setExitTarget('discard')
    commit(newGame())
  }

  /* ----- card poses, matched to the in-game fan ----- */

  const n = game.hand.length
  const focus = dragging ?? selected ?? hovered
  const focusIdx = game.hand.findIndex((c) => c.uid === focus)

  const pose = (i, uid) => {
    const d = i - (n - 1) / 2
    let x = d * cardW * L.hand.spacing
    if (focusIdx >= 0 && uid !== focus) x += Math.sign(i - focusIdx) * cardW * 0.28
    return uid === focus
      ? { x, y: -cardH * 0.34, rotate: 0, scale: 1.25, zIndex: 40 }
      : { x, y: d * d * cardW * L.hand.arc, rotate: d * L.hand.tilt, scale: 1, zIndex: i + 1 }
  }

  const handLeft = w * L.hand.cx - cardW / 2
  const handTop = h * L.hand.top

  const exitVariants = {
    exit: (t) => {
      if (t === 'discard') {
        return { x: w * (L.discard.x - L.hand.cx), y: h * (L.discard.y - L.hand.top), rotate: -30, scale: 0.3, opacity: 0, transition: { duration: 0.35 } }
      }
      const tx = (t === 'enemy' ? L.enemy.cx : L.player.cx) - L.hand.cx
      return { x: w * tx, y: -h * 0.35, rotate: t === 'enemy' ? 14 : -10, scale: 0.45, opacity: 0, transition: { duration: 0.32, ease: 'easeIn' } }
    },
  }

  const live = game.phase === 'player'

  return (
    <div
      ref={stage}
      className="absolute inset-0 overflow-hidden select-none"
      role="region"
      aria-label="Playable Tadhana combat demo"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) setSelected(null)
      }}
    >
      <img src={asset('forest.webp')} alt="" className="pointer-events-none absolute inset-0 h-full w-full object-cover" draggable="false" />

      {/* top bar */}
      <div className="pointer-events-none absolute inset-x-0 top-0" style={{ height: h * L.topBar }} aria-hidden>
        <img src={asset('ui/nav-forest.png')} alt="" className="absolute inset-0 h-full w-full" />
        <div className="absolute inset-y-0 flex items-center" style={{ left: w * 0.335, gap: w * 0.004 }}>
          <span className="italic text-[#ffe14a]" style={{ ...comic, fontSize: h * 0.03, WebkitTextStroke: '0.04em #6b4a00' }}>
            99
          </span>
          <img src={asset('ui/gold.png')} alt="" style={{ height: h * 0.045 }} />
        </div>
        <img src={asset('ui/map.png')} alt="" className="absolute" style={{ left: w * 0.912, top: h * 0.005, height: h * 0.05 }} />
        <img src={asset('ui/settings.png')} alt="" className="absolute" style={{ left: w * 0.95, top: h * 0.005, height: h * 0.05 }} />
      </div>

      {/* how to play, until the first card */}
      <AnimatePresence>
        {showHint && hint && (
          <motion.p
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute left-1/2 z-30 w-max max-w-[80%] rounded-full bg-black/55 text-center font-sans leading-snug text-white/90 backdrop-blur-sm"
            style={{ top: h * 0.085, x: '-50%', fontSize: Math.max(10, h * 0.022), padding: `${h * 0.01}px ${h * 0.022}px` }}
          >
            {hint}
          </motion.p>
        )}
      </AnimatePresence>

      {/* player */}
      <div className="absolute" style={{ left: w * L.player.cx - S / 2, bottom: h * L.spriteBottom, width: S, height: S }}>
        <div
          aria-hidden
          className="absolute left-1/2 -translate-x-1/2 rounded-[50%]"
          style={{ bottom: -S * 0.04, width: S * 0.95, height: S * 0.14, background: 'radial-gradient(closest-side, rgba(0,0,0,.42), rgba(0,0,0,0))' }}
        />
        <motion.div animate={playerFx} className="h-full w-full">
          <Sprite dir="arbularyo" frames={PLAYER_FRAMES} fps={3} alt="Arbularyo, the player character" eager />
        </motion.div>
        <Floats items={playerFloats} h={h} />
      </div>
      <div className="absolute" style={{ left: w * L.player.bar.x, top: h * L.player.bar.y, width: w * L.player.bar.w, height: h * 0.03 }}>
        <HpBar hp={game.hp} max={PLAYER_MAX} block={game.block} h={h} />
      </div>

      {/* enemy */}
      <div className="absolute" style={{ left: w * L.enemy.cx - S / 2, bottom: h * L.spriteBottom, width: S, height: S }}>
        <div
          aria-hidden
          className="absolute left-1/2 -translate-x-1/2 rounded-[50%]"
          style={{ bottom: -S * 0.04, width: S * 0.95, height: S * 0.14, background: 'radial-gradient(closest-side, rgba(0,0,0,.42), rgba(0,0,0,0))' }}
        />
        <motion.div animate={enemyFx} className="h-full w-full">
          <Sprite dir="manananggal" frames={ENEMY_FRAMES} fps={15} alt="Manananggal, the enemy" eager />
        </motion.div>
        <Floats items={enemyFloats} h={h} />
      </div>
      <div className="absolute" style={{ left: w * L.enemy.bar.x, top: h * L.enemy.bar.y, width: w * L.enemy.bar.w, height: h * 0.03 }}>
        <HpBar hp={game.enemyHp} max={ENEMY_MAX} block={0} h={h} />
        {game.bleed > 0 && (
          <div className="absolute left-0 top-full flex items-center" style={{ gap: h * 0.006 }}>
            <svg viewBox="0 0 12 16" style={{ height: h * 0.03 }} aria-hidden>
              <path d="M6 1 C6 1 1 7 1 10.5 a5 5 0 0 0 10 0 C11 7 6 1 6 1 z" fill="#e3242b" stroke="#3a0b12" strokeWidth="1.2" />
            </svg>
            <span className="text-white" style={{ ...comic, fontSize: h * 0.028 }}>
              {game.bleed}
            </span>
          </div>
        )}
      </div>

      {/* mana */}
      <motion.div
        animate={manaFx}
        className="absolute flex justify-center"
        style={box(w, h, L.mana)}
        role="img"
        aria-label={`Mana ${game.mana} of ${MAX_MANA}`}
      >
        <img src={asset('ui/mana.png')} alt="" className="w-full" draggable="false" />
        <span
          className="absolute top-1/2 -translate-y-[60%] text-white"
          style={{ ...comic, fontSize: h * 0.042, WebkitTextStroke: '0.07em #0b3a78' }}
        >
          {game.mana}/{MAX_MANA}
        </span>
      </motion.div>

      {/* piles */}
      <img src={asset('ui/discard-pile.png')} alt={`Discard pile, ${game.discard.length} cards`} className="absolute" style={box(w, h, L.discard)} draggable="false" />
      <img src={asset('ui/draw-pile.png')} alt={`Draw pile, ${game.draw.length} cards`} className="absolute" style={box(w, h, L.draw)} draggable="false" />
      <img src={asset('ui/exhaust-pile.png')} alt="Exhaust pile" className="absolute" style={box(w, h, L.exhaust)} draggable="false" />

      {/* end turn */}
      <motion.button
        type="button"
        onClick={endTurn}
        disabled={!live}
        whileHover={live ? { scale: 1.06 } : undefined}
        whileTap={live ? { scale: 0.95 } : undefined}
        className="absolute cursor-pointer disabled:cursor-default"
        style={box(w, h, L.endTurn)}
        animate={{
          opacity: live ? 1 : 0.6,
          filter: live && game.mana === 0 ? 'drop-shadow(0 0 10px #ffd23f)' : 'drop-shadow(0 0 0 rgba(0,0,0,0))',
        }}
      >
        <img src={asset('ui/end-turn.png')} alt="End turn" className="w-full" draggable="false" />
      </motion.button>

      {/* hand */}
      <AnimatePresence custom={exitTarget}>
        {game.hand.map((c, i) => {
          const card = CARDS[c.id]
          const { zIndex, ...p } = pose(i, c.uid)
          const fresh = Date.now() - c.drawnAt < 700
          const affordable = card.cost <= game.mana
          return (
            <motion.div
              key={c.uid}
              custom={exitTarget}
              variants={exitVariants}
              exit="exit"
              initial={
                fresh
                  ? { x: w * (L.draw.x - L.hand.cx), y: h * (L.draw.y - L.hand.top), rotate: 20, scale: 0.3, opacity: 0 }
                  : false
              }
              animate={{ ...p, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 26, delay: fresh ? (c.order ?? 0) * 0.08 : 0 }}
              className="absolute"
              style={{ left: handLeft, top: handTop, width: cardW, height: cardH, originY: 1, zIndex }}
              onHoverStart={() => live && setHovered(c.uid)}
              onHoverEnd={() => setHovered((v) => (v === c.uid ? null : v))}
            >
              <motion.button
                key={denied.uid === c.uid ? denied.n : 'still'}
                type="button"
                aria-label={`${card.name}, costs ${card.cost}${affordable ? '' : ', not enough mana'}`}
                disabled={!live}
                drag={live}
                dragSnapToOrigin
                dragMomentum={false}
                onDragStart={() => setDragging(c.uid)}
                onDragEnd={(_, info) => {
                  setDragging(null)
                  if (info.offset.y < -cardH * 0.55) play(c.uid)
                }}
                onTap={(e) => {
                  if (e.pointerType === 'mouse' || selected === c.uid) play(c.uid)
                  else setSelected(c.uid)
                }}
                onFocus={() => live && setHovered(c.uid)}
                onBlur={() => setHovered((v) => (v === c.uid ? null : v))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    play(c.uid)
                  }
                }}
                animate={denied.uid === c.uid ? { rotate: [0, -6, 6, -4, 4, 0] } : { rotate: 0 }}
                transition={{ duration: 0.35 }}
                className="h-full w-full cursor-grab touch-none active:cursor-grabbing"
                style={{ filter: affordable || !live ? 'none' : 'saturate(.55) brightness(.8)' }}
              >
                <img
                  src={asset(`cards/${c.id}.png`)}
                  alt=""
                  draggable="false"
                  className="pointer-events-none h-full w-full drop-shadow-[0_6px_8px_rgba(0,0,0,.45)]"
                />
              </motion.button>
            </motion.div>
          )
        })}
      </AnimatePresence>

      {/* turn banner */}
      <AnimatePresence>
        {banner && (
          <motion.div
            key={banner.id}
            className="pointer-events-none absolute inset-x-0 flex justify-center bg-gradient-to-r from-transparent via-black/60 to-transparent"
            style={{ top: h * 0.36, padding: `${h * 0.015}px 0` }}
            initial={{ opacity: 0, scaleY: 0 }}
            animate={{ opacity: 1, scaleY: 1 }}
            exit={{ opacity: 0, scaleY: 0 }}
            transition={{ duration: 0.25 }}
          >
            <motion.span initial={{ x: -40 }} animate={{ x: 0 }} className="text-white" style={{ ...comic, fontSize: h * 0.075 }}>
              {banner.text}
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* end of fight */}
      <AnimatePresence>
        {(game.phase === 'won' || game.phase === 'lost') && (
          <motion.div
            key={game.phase}
            className="absolute inset-0 z-50 flex items-center justify-center bg-black/45"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ delay: 0.6 }}
          >
            {game.phase === 'won' ? (
              <motion.div
                className="relative"
                style={{ height: h * 0.84, aspectRatio: '650 / 800' }}
                initial={{ y: 40, scale: 0.9 }}
                animate={{ y: 0, scale: 1 }}
                transition={{ delay: 0.6, type: 'spring', stiffness: 200, damping: 20 }}
              >
                <img src={asset('ui/rewards.png')} alt="" className="absolute inset-0 h-full w-full" />
                <div className="absolute inset-x-[12%] top-[50%] text-center font-sans text-[#5a1520]" style={{ fontSize: h * 0.026 }}>
                  <p className="font-semibold leading-snug" style={{ fontSize: h * 0.032 }}>
                    The Manananggal falls.
                  </p>
                  <p className="mt-[0.6em] leading-snug">
                    Cleared in {game.turn} {game.turn === 1 ? 'turn' : 'turns'} with {game.hp} health left.
                  </p>
                </div>
                <button type="button" onClick={restart} className="absolute inset-x-[20%] bottom-[7%] cursor-pointer">
                  <img src={asset('ui/continue.png')} alt="Play again" className="w-full transition-transform hover:scale-105" />
                </button>
              </motion.div>
            ) : (
              <div className="flex flex-col items-center" style={{ gap: h * 0.03 }}>
                <p className="text-[#e3242b]" style={{ ...comic, fontSize: h * 0.1 }}>
                  Defeated
                </p>
                <button type="button" onClick={restart} className="cursor-pointer" style={{ width: w * 0.16 }}>
                  <img src={asset('ui/continue.png')} alt="Try again" className="w-full transition-transform hover:scale-105" />
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
