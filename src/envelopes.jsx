import { useEffect, useRef, useState } from 'react'
import { CONFIG, CITIES } from './config.js'
import { HeartIcon } from './icons.jsx'
import { chime, swish, fanfare, unlockAudio } from './audio.js'
import { Confetti } from './ending.jsx'
import { introScene } from './festive.jsx'

const reduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

function shuffled(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/* ─────────────────── The intro: one page at a time, word by word ─────────────────── */

const WORD_MS = 230
const FIRST_WORD_MS = 700 // the bursts glide into place first
const READ_MS = 1900 // time to take a page in before the next one comes

export function Story({ pages, signoff, button, onPage, onDone }) {
  const [page, setPage] = useState(0)
  const [shown, setShown] = useState(0)
  const { kicker, line } = pages[page]
  const words = line.split(' ')
  const all = shown >= words.length
  const last = page === pages.length - 1

  const next = () => {
    setPage((p) => Math.min(p + 1, pages.length - 1))
    setShown(0)
  }
  // a tap shows the rest of the page, or moves on if it's all there
  const advance = () => (all ? !last && next() : setShown(words.length))

  useEffect(() => onPage?.(page), [page])

  // The reveal runs even with reduced motion on: words then simply appear, without sliding in.
  useEffect(() => {
    if (all) return
    const t = setTimeout(() => setShown((s) => s + 1), shown === 0 ? FIRST_WORD_MS : WORD_MS)
    return () => clearTimeout(t)
  }, [page, shown, all])

  useEffect(() => {
    if (!all || last) return
    const t = setTimeout(next, READ_MS)
    return () => clearTimeout(t)
  }, [page, all, last])

  useEffect(() => {
    const onKey = (e) => {
      if (e.target instanceof HTMLButtonElement || !['Enter', ' ', 'ArrowRight'].includes(e.key)) return
      e.preventDefault()
      advance()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <section className="screen story" style={{ '--kicker': introScene(page).kicker }} onClick={advance}>
      <p className="sr-only" aria-live="polite">
        {kicker} {line}
      </p>
      <div className="story-top">
        {kicker && (
          <p key={page} className="kicker line" aria-hidden>
            {kicker}
          </p>
        )}
      </div>
      <p key={`line-${page}`} className="story-line" aria-hidden>
        {words.map((w, i) => (
          <span key={i}>
            <span className={`word ${i < shown ? '' : 'not-yet'}`}>{w}</span>{' '}
          </span>
        ))}
      </p>
      <div className="story-foot">
        {last && (
          <p className={`hand signoff ${all ? 'line' : 'not-yet'}`}>
            {signoff} <HeartIcon size={18} filled />
          </p>
        )}
        {last && all && (
          <button
            className="btn primary line"
            style={{ animationDelay: '500ms' }}
            onClick={(e) => {
              e.stopPropagation()
              unlockAudio()
              onDone()
            }}
          >
            {button}
          </button>
        )}
      </div>
    </section>
  )
}

/* ─────────────── One sentence, word by word (same timing as the intro) ─────────────── */

// Give it a `key` equal to its text, so a new sentence starts again from the first word.
export function Words({ text, delay = 0, onDone }) {
  const words = text.split(' ')
  const [shown, setShown] = useState(0)
  const done = useRef(false)

  useEffect(() => {
    if (shown >= words.length) {
      if (!done.current) {
        done.current = true
        onDone?.()
      }
      return
    }
    const t = setTimeout(() => setShown((s) => s + 1), shown === 0 ? delay : WORD_MS)
    return () => clearTimeout(t)
  }, [shown])

  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((w, i) => (
          <span key={i}>
            <span className={`word ${i < shown ? '' : 'not-yet'}`}>{w}</span>{' '}
          </span>
        ))}
      </span>
    </>
  )
}

/* ───────── First screen: browsers only play sound after a tap, so she taps to open ───────── */

export function Start({ onStart }) {
  return (
    <section className="screen enter start-screen">
      <h1 className="display hello">Hello {CONFIG.herName}</h1>
      <div className="envelope big" aria-hidden>
        <EnvelopeArt letter="" />
      </div>
      <p className="lede">Turn your sound on, then open it.</p>
      <button className="btn primary" onClick={onStart}>
        Open
      </button>
    </section>
  )
}

/* ───────────────────────────── Envelope ───────────────────────────── */

function EnvelopeArt({ letter }) {
  return (
    <>
      <span className="env-back" aria-hidden />
      <span className="env-letter" aria-hidden>
        {letter}
      </span>
      <span className="env-front" aria-hidden />
      <span className="env-flap" aria-hidden />
      <span className="env-seal" aria-hidden>
        <HeartIcon size={14} filled />
      </span>
    </>
  )
}

/* ─────────────────────── The envelope table ─────────────────────── */

const SWAP_MS = 420
const RULE = 'Whichever envelope you pick, that’s where we’re going. No take-backs.'

export function EnvelopeTable({ onPick }) {
  const ids = CITIES.map((c) => c.id)
  const n = ids.length
  const [slots, setSlots] = useState(() => shuffled(ids))
  const [lift, setLift] = useState({})
  const [phase, setPhase] = useState('ready') // ready | shuffling | pick
  const [selected, setSelected] = useState(null)
  const [readyToShuffle, setReadyToShuffle] = useState(false)
  const timers = useRef([])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms))

  const shuffle = () => {
    unlockAudio()
    if (reduced()) {
      setSlots(shuffled(ids))
      setPhase('pick')
      return
    }
    setPhase('shuffling')
    const swaps = 9
    let current = [...slots]
    for (let k = 0; k < swaps; k++) {
      later(() => {
        const a = Math.floor(Math.random() * n)
        let b = Math.floor(Math.random() * (n - 1))
        if (b >= a) b++
        const next = [...current]
        ;[next[a], next[b]] = [next[b], next[a]]
        current = next
        setLift({ [next[a]]: 'up', [next[b]]: 'down' })
        setSlots(next)
        swish()
      }, k * SWAP_MS)
    }
    later(() => {
      setLift({})
      setPhase('pick')
    }, swaps * SWAP_MS + 150)
  }

  const title =
    phase === 'ready'
      ? 'First, let’s mix them up.'
      : phase === 'shuffling'
        ? 'Keep your eyes on them…'
        : selected
          ? 'This one?'
          : 'Now pick one.'

  return (
    <section className="screen enter table-screen">
      <h2 className="title">
        <Words key={title} text={title} delay={250} onDone={() => setReadyToShuffle(true)} />
      </h2>
      <p className="lede">
        {phase === 'pick' ? <Words key="rule" text={RULE} delay={1100} /> : ' '}
      </p>

      <div className="table" style={{ '--n': n }}>
        {ids.map((id) => {
          const slot = slots.indexOf(id)
          const isSel = selected === id
          return (
            <button
              key={id}
              className={`envelope ${lift[id] || ''} ${isSel ? 'selected' : ''} ${selected && !isSel ? 'dim' : ''}`}
              style={{ '--slot': slot }}
              disabled={phase !== 'pick'}
              aria-pressed={isSel}
              aria-label={`Envelope ${slot + 1}`}
              onClick={() => {
                chime()
                setSelected(id)
              }}
            >
              <EnvelopeArt letter="?" />
            </button>
          )
        })}
      </div>

      {/* the slot keeps its height when the button comes and goes, so the envelopes stay put */}
      <div className="table-action">
        {phase === 'ready' && readyToShuffle && (
          <button className="btn primary line" onClick={shuffle}>
            Shuffle the envelopes
          </button>
        )}
        {phase === 'pick' && selected && (
          <button className="btn primary line" onClick={() => onPick(selected)}>
            Open this one
          </button>
        )}
      </div>
    </section>
  )
}

/* ───────── The flight: the plane writes a heart over the tartan, then air-drops the envelope ───────── */

// Sky coordinates match the SVG viewBox (320 × 450).
const HEART = { cx: 160, cy: 128, s: 5.4 }
const FLY_MS = 4600 // fly in, write the heart, swoop out
const DROP_MS = 2200 // the envelope floats down on its parachute
const READY_MS = 1300 // the letter rises, then the button appears

function heartAt(t) {
  const x = 16 * Math.sin(t) ** 3
  const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)
  return [HEART.cx + HEART.s * x, HEART.cy - HEART.s * y]
}

function curve(p0, p1, p2, p3, n) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n
    const u = 1 - t
    return [0, 1].map((k) => u ** 3 * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t ** 3 * p3[k])
  })
}

// One route: in from the bottom left, up into the heart's top dip, around the heart, then
// down through the middle and out to the top right. Smoke is on only while writing the heart.
const ROUTE = (() => {
  const dip = heartAt(0)
  const entry = curve([-40, 490], [70, 450], [dip[0], 300], dip, 40)
  const heart = Array.from({ length: 181 }, (_, i) => heartAt((i / 180) * Math.PI * 2))
  const exit = curve(dip, [dip[0], 230], [300, 300], [420, 0], 40)
  const pts = [...entry, ...heart.slice(1), ...exit.slice(1)]
  const len = [0]
  for (let i = 1; i < pts.length; i++)
    len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  const heartStart = len[entry.length - 1]
  const heartEnd = len[entry.length - 1 + 180]
  return { pts, len, heartStart, heartLen: heartEnd - heartStart, total: len.at(-1) }
})()
const HEART_D = 'M' + Array.from({ length: 181 }, (_, i) => heartAt((i / 180) * Math.PI * 2).map((v) => v.toFixed(1)).join(' ')).join(' L')

function routeAt(L) {
  const { pts, len } = ROUTE
  let i = 1
  while (i < len.length - 1 && len[i] < L) i++
  const f = (L - len[i - 1]) / (len[i] - len[i - 1] || 1)
  const [x0, y0] = pts[i - 1]
  const [x1, y1] = pts[i]
  return [x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI]
}

// Fast in, slow while writing the heart, fast out.
const pace = (t) => t + (0.5 * Math.sin(2 * Math.PI * t)) / (2 * Math.PI)

export function Flight({ city, onDone }) {
  const still = reduced()
  const [stage, setStage] = useState(still ? 'open' : 'flying') // flying | writing | drop | open
  const [ready, setReady] = useState(still)
  const planeRef = useRef(null)
  const smokeRef = useRef(null)

  useEffect(() => {
    if (still) {
      smokeRef.current.style.strokeDashoffset = 0
      return
    }
    let raf
    let start
    let ang = routeAt(1)[2]
    const step = (now) => {
      start ??= now
      const p = Math.min(1, (now - start) / FLY_MS)
      const L = pace(p) * ROUTE.total
      const [x, y, target] = routeAt(L)
      // turn at most 14° a frame, so the heart's sharp corners become swoops
      const diff = ((((target - ang) % 360) + 540) % 360) - 180
      ang += Math.max(-14, Math.min(14, diff))
      planeRef.current.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${ang.toFixed(1)})`)
      const written = Math.min(ROUTE.heartLen, Math.max(0, L - ROUTE.heartStart))
      smokeRef.current.style.strokeDashoffset = ROUTE.heartLen - written
      if (L > ROUTE.heartStart) setStage((s) => (s === 'flying' ? 'writing' : s))
      if (p < 1) raf = requestAnimationFrame(step)
      else {
        setStage('drop')
        swish()
      }
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [])

  useEffect(() => {
    if (stage === 'drop') {
      const t = setTimeout(() => {
        setStage('open')
        fanfare()
      }, DROP_MS)
      return () => clearTimeout(t)
    }
    if (stage === 'open' && !ready) {
      const t = setTimeout(() => setReady(true), READY_MS)
      return () => clearTimeout(t)
    }
  }, [stage, ready])

  const dropped = stage === 'drop' || stage === 'open'
  const open = stage === 'open'

  return (
    <section className="screen enter flight" style={{ '--accent': city.color }}>
      <div className={`sky stage-${stage}`} aria-hidden>
        <svg viewBox="0 0 320 450" className="sky-art">
          <defs>
            <filter id="smoke-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <path d={HEART_D} className="heart-fill" />
          <path
            ref={smokeRef}
            d={HEART_D}
            className="smoke"
            filter="url(#smoke-glow)"
            style={{ strokeDasharray: ROUTE.heartLen, strokeDashoffset: ROUTE.heartLen }}
          />
          <g ref={planeRef} transform="translate(-100 -100)">
            <g className="plane" transform="scale(1.7)">
              <path d="M2 -3 L -7 -19 L -2 -19 L 11 -3 Z" className="wing" />
              <path d="M2 3 L -7 19 L -2 19 L 11 3 Z" className="wing" />
              <path d="M-13 -2 L -19 -9 L -15.5 -9 L -9 -2 Z" className="wing" />
              <path d="M-13 2 L -19 9 L -15.5 9 L -9 2 Z" className="wing" />
              <path
                d="M-17 0 C -17 -3 -13 -4 0 -4 L 12 -3.5 C 18 -3 21 -1 21 0 C 21 1 18 3 12 3.5 L 0 4 C -13 4 -17 3 -17 0 Z"
                className="body"
              />
              <circle cx="15" cy="0" r="1.6" className="window" />
              <circle cx="-5.5" cy="-18" r="1.5" className="nav-light port" />
              <circle cx="-5.5" cy="18" r="1.5" className="nav-light starboard" />
            </g>
          </g>
        </svg>

        {dropped && (
          <div className={`airdrop ${open ? 'landed' : ''}`}>
            <svg className="chute" viewBox="0 0 100 50">
              <defs>
                <linearGradient id="gores" x1="0" x2="1">
                  <stop offset="0.2" stopColor="#c4313f" />
                  <stop offset="0.2" stopColor="#fff" />
                  <stop offset="0.4" stopColor="#fff" />
                  <stop offset="0.4" stopColor="#c4313f" />
                  <stop offset="0.6" stopColor="#c4313f" />
                  <stop offset="0.6" stopColor="#fff" />
                  <stop offset="0.8" stopColor="#fff" />
                  <stop offset="0.8" stopColor="#c4313f" />
                </linearGradient>
              </defs>
              <path d="M8 27 L2 50 M30 28 L2 50 M70 28 L98 50 M92 27 L98 50" className="lines" />
              <path
                d="M8 27 C 8 -6, 92 -6, 92 27 Q 81 20 70 27 Q 60 20 50 27 Q 40 20 30 27 Q 19 20 8 27 Z"
                fill="url(#gores)"
                className="canopy"
              />
            </svg>
            <div className={`envelope big ${open ? 'opening' : ''}`}>
              <EnvelopeArt
                letter={
                  <>
                    <span className="letter-city">{city.name}</span>
                    <span className="letter-country">{city.country}</span>
                  </>
                }
              />
            </div>
          </div>
        )}
      </div>

      <p className="caption" aria-live="polite">
        {stage === 'flying' && 'Fasten your seatbelt…'}
        {stage === 'writing' && 'Taking the scenic route…'}
        {stage === 'drop' && 'Special delivery…'}
        {open && 'We’re going to…'}
      </p>
      {/* the button's slot is reserved so nothing jumps when it appears */}
      <div className="reveal-action">
        {ready && (
          <button className="btn primary line" onClick={onDone}>
            See what we’ll do there
          </button>
        )}
      </div>
      {open && <h2 className="sr-only">{city.name}, {city.country}</h2>}
      {open && <Confetti duration={5000} />}
    </section>
  )
}

/* ─────────────────────────────── Plans ─────────────────────────────── */

export function Plans({ city, onNext }) {
  const days = [...new Set(city.plans.map((p) => p.day))]
  const step = reduced() ? 0 : 350
  const delay = (i) => ({ animationDelay: `${i * step}ms` })

  return (
    <section className="screen enter" style={{ '--accent': city.color }}>
      <div className="plans-head">
        <h2 className="title">Here’s what I’m thinking for {city.name}…</h2>
        <span className="stamp" aria-hidden>
          <span>{city.stamp}</span>
          <small>2027</small>
        </span>
      </div>

      {days.map((day, i) => (
        <div key={day} className="day line" style={delay(i)}>
          <h3 className="day-name">{day}</h3>
          <ol className="itinerary">
            {city.plans
              .filter((p) => p.day === day)
              .map((p) => (
                <li key={p.text} className="stop">
                  <span className="when">{p.time}</span>
                  <span className="what">{p.text}</span>
                </li>
              ))}
          </ol>
        </div>
      ))}

      <p className="hand line" style={delay(days.length)}>
        …or anything you want. It’s our trip.
      </p>
      <button className="btn primary line" style={delay(days.length + 1)} onClick={onNext}>
        Now, which dates?
      </button>
    </section>
  )
}
