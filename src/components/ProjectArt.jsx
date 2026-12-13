import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

const spring = { type: 'spring', stiffness: 260, damping: 24 }

/* ---------- Deckbuilder: a hand of cards that fans out ---------- */

const hand = [
  { name: 'Strike', cost: 1, glyph: 'M14 34 L34 14 M28 14 h6 v6 M18 26 l4 4' },
  { name: 'Guard', cost: 1, glyph: 'M24 12 l10 4 v8 c0 7 -5 11 -10 13 c-5 -2 -10 -6 -10 -13 v-8 z' },
  { name: 'Focus', cost: 0, glyph: 'M10 24 c6 -9 22 -9 28 0 c-6 9 -22 9 -28 0 z M24 20 a4 4 0 1 0 0.01 0' },
  { name: 'Ember', cost: 2, glyph: 'M24 10 c4 7 10 10 10 18 a10 10 0 0 1 -20 0 c0 -5 3 -7 5 -10 c1 4 3 5 5 5 c-2 -5 -2 -9 0 -13 z' },
  { name: 'Draw', cost: 1, glyph: 'M14 16 h16 v20 h-16 z M18 12 h16 v20' },
]

function Cards({ accent }) {
  const [open, setOpen] = useState(false)
  const [lifted, setLifted] = useState(null)
  const mid = (hand.length - 1) / 2

  return (
    <div
      className="absolute inset-0 flex items-end justify-center pb-[22%]"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(true)}
      onPointerLeave={(e) => {
        if (e.pointerType !== 'mouse') return
        setOpen(false)
        setLifted(null)
      }}
      onPointerUp={(e) => e.pointerType !== 'mouse' && setOpen((o) => !o)}
    >
      <div className="relative h-[150px] w-[106px]">
        {hand.map((c, i) => {
          const d = i - mid
          const isLifted = lifted === i
          return (
            <motion.button
              key={c.name}
              type="button"
              aria-label={`${c.name} card, costs ${c.cost}`}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setLifted(i)}
              onFocus={() => {
                setOpen(true)
                setLifted(i)
              }}
              className="absolute inset-0 origin-bottom cursor-pointer rounded-[14px] border bg-[#1c1b22] p-2.5 text-left shadow-2xl"
              style={{ borderColor: isLifted ? accent : 'rgba(255,255,255,0.12)', zIndex: isLifted ? 10 : i }}
              animate={{
                rotate: isLifted ? 0 : d * (open ? 11 : 5),
                x: d * (open ? 74 : 14),
                y: isLifted ? -46 : Math.abs(d) * (open ? 14 : 4),
                scale: isLifted ? 1.1 : 1,
              }}
              transition={spring}
            >
              <span
                className="flex h-6 w-6 items-center justify-center rounded-full text-[12px] font-semibold text-black"
                style={{ background: accent }}
              >
                {c.cost}
              </span>
              <svg viewBox="0 0 48 48" className="mx-auto mt-3 h-12 w-12" fill="none" stroke={accent} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d={c.glyph} />
              </svg>
              <span className="absolute bottom-3 left-0 right-0 text-center text-[12px] font-semibold text-white/90">{c.name}</span>
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}

/* ---------- Distributed DB: three nodes, crash one and it recovers from its log ---------- */

const nodePos = [
  { x: 200, y: 70 },
  { x: 82, y: 245 },
  { x: 318, y: 245 },
]
const links = [
  [0, 1], [1, 0], [1, 2], [2, 1], [2, 0], [0, 2],
]

function Nodes({ accent }) {
  const [nodes, setNodes] = useState(() => nodePos.map(() => ({ status: 'up', ticks: 0, queued: 0 })))

  useEffect(() => {
    const id = setInterval(() => {
      setNodes((ns) =>
        ns.map((n) => {
          if (n.status === 'down') {
            const ticks = n.ticks + 1
            const queued = ticks % 4 === 0 ? n.queued + 1 : n.queued
            return ticks >= 22 ? { status: 'recovering', ticks: 0, queued } : { ...n, ticks, queued }
          }
          if (n.status === 'recovering') {
            return n.queued <= 0 ? { status: 'up', ticks: 0, queued: 0 } : { ...n, queued: n.queued - 1 }
          }
          return n
        }),
      )
    }, 160)
    return () => clearInterval(id)
  }, [])

  const crash = (i) =>
    setNodes((ns) => ns.map((n, j) => (j === i && n.status === 'up' ? { status: 'down', ticks: 0, queued: 0 } : n)))

  const label = { up: 'online', down: 'offline', recovering: 'replaying log' }

  return (
    <svg viewBox="0 0 400 330" className="absolute inset-0 m-auto h-[82%] w-[92%]" role="img" aria-label="Three replicated database nodes">
      {[[0, 1], [1, 2], [2, 0]].map(([a, b]) => (
        <line
          key={`${a}${b}`}
          x1={nodePos[a].x} y1={nodePos[a].y} x2={nodePos[b].x} y2={nodePos[b].y}
          stroke="white" strokeOpacity={nodes[a].status === 'up' && nodes[b].status === 'up' ? 0.18 : 0.06}
          strokeDasharray="4 6"
        />
      ))}

      {links.map(([a, b], k) => {
        if (nodes[a].status === 'down' || nodes[b].status === 'down') return null
        return (
          <motion.circle
            key={`${a}-${b}-${nodes[a].status}-${nodes[b].status}`}
            r="4"
            fill={accent}
            initial={{ cx: nodePos[a].x, cy: nodePos[a].y, opacity: 0 }}
            animate={{ cx: [nodePos[a].x, nodePos[b].x], cy: [nodePos[a].y, nodePos[b].y], opacity: [0, 1, 1, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: k * 0.4, ease: 'easeInOut', repeatDelay: 0.9 }}
          />
        )
      })}

      {nodePos.map((p, i) => {
        const n = nodes[i]
        const color = n.status === 'down' ? '#55555a' : accent
        return (
          <g
            key={i}
            role="button"
            tabIndex={0}
            aria-label={`Node ${i + 1}, ${label[n.status]}. Press to crash.`}
            onClick={() => crash(i)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && crash(i)}
            className="cursor-pointer outline-none"
          >
            {n.status === 'recovering' && (
              <motion.circle
                cx={p.x} cy={p.y} r="34" fill="none" stroke={accent}
                initial={{ scale: 0.8, opacity: 0.8 }}
                animate={{ scale: 1.6, opacity: 0 }}
                transition={{ duration: 0.9, repeat: Infinity }}
                style={{ transformOrigin: `${p.x}px ${p.y}px` }}
              />
            )}
            <motion.circle
              cx={p.x} cy={p.y} r="32"
              fill="#111113" stroke={color} strokeWidth="2"
              animate={{ scale: n.status === 'down' ? 0.88 : 1 }}
              transition={spring}
              style={{ transformOrigin: `${p.x}px ${p.y}px` }}
            />
            {/* cylinder glyph */}
            <g stroke={color} strokeWidth="1.8" fill="none">
              <ellipse cx={p.x} cy={p.y - 9} rx="12" ry="4" />
              <path d={`M${p.x - 12} ${p.y - 9} v18 a12 4 0 0 0 24 0 v-18`} />
              <path d={`M${p.x - 12} ${p.y} a12 4 0 0 0 24 0`} />
            </g>
            <text x={p.x} y={p.y + 54} textAnchor="middle" fill="white" fontSize="13" fontWeight="600">
              Node {i + 1}
            </text>
            <text x={p.x} y={p.y + 71} textAnchor="middle" fill={n.status === 'down' ? '#8e8e93' : accent} fontSize="11.5">
              {label[n.status]}
              {n.queued > 0 ? `, ${n.queued} queued` : ''}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

/* ---------- Data warehouse: a snowflake schema with hoverable joins ---------- */

const tables = {
  fact: { x: 200, y: 165, w: 116, label: 'fact_ratings', fact: true },
  title: { x: 200, y: 62, w: 90, label: 'dim_title' },
  person: { x: 330, y: 165, w: 96, label: 'dim_person' },
  genre: { x: 200, y: 268, w: 92, label: 'dim_genre' },
  time: { x: 70, y: 165, w: 86, label: 'dim_time' },
  ttype: { x: 70, y: 62, w: 90, label: 'title_type' },
  prof: { x: 330, y: 268, w: 96, label: 'profession' },
}
const joins = [
  ['fact', 'title'], ['fact', 'person'], ['fact', 'genre'], ['fact', 'time'],
  ['title', 'ttype'], ['person', 'prof'],
]

function Schema({ accent }) {
  const [hover, setHover] = useState(null)
  const active = (a, b) => hover && (hover === a || hover === b)

  return (
    <svg viewBox="0 0 400 330" className="absolute inset-0 m-auto h-[82%] w-[94%]" role="img" aria-label="Snowflake schema diagram">
      {joins.map(([a, b], i) => (
        <motion.line
          key={a + b}
          x1={tables[a].x} y1={tables[a].y} x2={tables[b].x} y2={tables[b].y}
          stroke={active(a, b) ? accent : 'white'}
          strokeOpacity={active(a, b) ? 1 : hover ? 0.08 : 0.25}
          strokeWidth={active(a, b) ? 2 : 1.2}
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 + i * 0.12, ease: 'easeOut' }}
        />
      ))}
      {Object.entries(tables).map(([id, t]) => {
        const on = hover === id || (hover && joins.some(([a, b]) => (a === hover && b === id) || (b === hover && a === id)))
        return (
          <g
            key={id}
            onMouseEnter={() => setHover(id)}
            onMouseLeave={() => setHover(null)}
            onFocus={() => setHover(id)}
            onBlur={() => setHover(null)}
            tabIndex={0}
            className="cursor-default outline-none"
            opacity={hover && !on ? 0.35 : 1}
            style={{ transition: 'opacity .3s' }}
          >
            <rect
              x={t.x - t.w / 2} y={t.y - 17} width={t.w} height="34" rx="9"
              fill={t.fact ? accent : '#141416'}
              stroke={t.fact ? 'none' : on ? accent : 'rgba(255,255,255,.22)'}
            />
            <text x={t.x} y={t.y + 4.5} textAnchor="middle" fontSize="12.5" fontWeight="600" fill={t.fact ? '#03140c' : 'white'}>
              {t.label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

/* ---------- Critic scores: a simulated histogram you can resample ---------- */

function sample(n = 220) {
  const out = []
  for (let i = 0; i < n; i++) {
    // Box–Muller, centred near 74
    const u = 1 - Math.random()
    const v = Math.random()
    const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
    out.push(Math.min(99, Math.max(40, 74 + z * 9)))
  }
  return out
}

function Chart({ accent }) {
  const [data, setData] = useState(sample)
  const bins = useMemo(() => {
    const b = Array(15).fill(0)
    data.forEach((s) => b[Math.min(14, Math.floor((s - 40) / 4))]++)
    return b
  }, [data])
  const mean = data.reduce((a, b) => a + b, 0) / data.length
  const max = Math.max(...bins)
  const W = 340
  const H = 190
  const bw = W / bins.length
  const meanX = 30 + ((mean - 40) / 60) * W

  return (
    <button
      type="button"
      onClick={() => setData(sample())}
      aria-label="Resample the simulated scores"
      className="absolute inset-0 flex cursor-pointer items-center justify-center"
    >
      <svg viewBox="0 0 400 300" className="h-[78%] w-[92%]" aria-hidden>
        {bins.map((v, i) => {
          const h = (v / max) * H
          return (
            <motion.rect
              key={i}
              x={30 + i * bw + 2}
              width={bw - 4}
              rx="3"
              fill={accent}
              fillOpacity={0.35 + (v / max) * 0.65}
              initial={{ height: 0, y: 240 }}
              animate={{ height: h, y: 240 - h }}
              transition={{ ...spring, delay: i * 0.02 }}
            />
          )
        })}
        <line x1="30" x2={30 + W} y1="240.5" y2="240.5" stroke="white" strokeOpacity=".25" />
        {[40, 55, 70, 85, 100].map((t) => (
          <text key={t} x={30 + ((t - 40) / 60) * W} y="260" textAnchor="middle" fontSize="11" fill="white" fillOpacity=".45">
            {t}
          </text>
        ))}
        <motion.g animate={{ x: meanX }} initial={false} transition={spring}>
          <line x1="0" x2="0" y1="30" y2="240" stroke="white" strokeDasharray="3 4" />
          <text x="6" y="40" fontSize="12" fill="white">
            mean {mean.toFixed(1)}
          </text>
        </motion.g>
        <text x="30" y="285" fontSize="11" fill="white" fillOpacity=".4">
          Simulated scores, for illustration
        </text>
      </svg>
    </button>
  )
}

/* ---------- Explorer: a tiny overworld with encounters in tall grass ---------- */

const MAP = [
  'TTT.GGGWWW',
  'TTT.GGGGWW',
  'GG..GRGGGW',
  'G...GGG..G',
  'G.GGTTTG.G',
  '..GGTTTG..',
  'RGGGTTTGGR',
]
const tileColor = { '.': '#2a2a2d', G: '#1d3326', T: '#2c6141', R: '#3a3a3e' }

function Grid({ accent }) {
  const [pos, setPos] = useState({ x: 3, y: 3 })
  const [found, setFound] = useState(null)
  const [blocked, setBlocked] = useState(null)
  const rows = MAP.length
  const cols = MAP[0].length

  const walk = (x, y) => {
    const t = MAP[y][x]
    if (t === 'W' || t === 'R') {
      setBlocked(`${x},${y}`)
      setTimeout(() => setBlocked(null), 400)
      return
    }
    setPos({ x, y })
    if (t === 'T' && Math.random() < 0.4) {
      setFound(Date.now())
      setTimeout(() => setFound(null), 1500)
    }
  }

  return (
    <div className="absolute inset-0 flex items-center justify-center p-8 pb-12">
      <div className="relative w-full max-w-[400px]" style={{ aspectRatio: `${cols} / ${rows}` }}>
        <div className="grid h-full w-full gap-[3px]" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
          {MAP.flatMap((row, y) =>
            [...row].map((t, x) => (
              <motion.button
                key={`${x},${y}`}
                type="button"
                aria-label={`Walk to column ${x + 1}, row ${y + 1}`}
                onClick={() => walk(x, y)}
                animate={blocked === `${x},${y}` ? { x: [0, -3, 3, -2, 0] } : { x: 0 }}
                transition={{ duration: 0.3 }}
                className="relative rounded-[5px] transition-[filter] hover:brightness-125"
                style={{ background: t === 'W' ? `${accent}40` : tileColor[t] }}
              >
                {t === 'T' && (
                  <svg viewBox="0 0 10 10" className="absolute inset-[22%]" aria-hidden>
                    <path d="M2 8 L3 4 L4 8 M5 8 L6 3 L7 8" stroke="#5fae7c" strokeWidth="1" fill="none" />
                  </svg>
                )}
              </motion.button>
            )),
          )}
        </div>
        <motion.div
          aria-hidden
          className="pointer-events-none absolute rounded-full border-2 border-white"
          style={{ width: `${70 / cols}%`, aspectRatio: '1', background: accent }}
          animate={{
            left: `${(pos.x + 0.15) * (100 / cols)}%`,
            top: `${(pos.y + 0.15) * (100 / rows)}%`,
          }}
          transition={{ type: 'spring', stiffness: 200, damping: 22 }}
        />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center" role="status">
          <AnimatePresence>
            {found && (
              <motion.div
                key={found}
                initial={{ opacity: 0, scale: 0.9, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="whitespace-nowrap rounded-full bg-white px-4 py-2 text-[13px] font-semibold text-black shadow-xl"
              >
                A wild creature appeared!
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

const kinds = { cards: Cards, nodes: Nodes, schema: Schema, chart: Chart, grid: Grid }

export default function ProjectArt({ kind, accent }) {
  const Art = kinds[kind]
  return Art ? <Art accent={accent} /> : null
}
