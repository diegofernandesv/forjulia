import { useEffect, useState } from 'react'
import { CONFIG, CITIES } from './config.js'
import { fanfare, chime } from './audio.js'
import { PlaneIcon, HeartIcon, CheckIcon } from './icons.jsx'

/* ──────────────────────────── Weekend ───────────────────────────── */

export function Weekend({ city, onBook }) {
  const [weekendId, setWeekendId] = useState(null)
  return (
    <section className="screen enter" style={{ '--accent': city.color }}>
      <h2 className="title">Last question. Which 4 days?</h2>
      <div className="weekends">
        {CONFIG.weekends.map((w) => (
          <button
            key={w.id}
            className={`weekend ${weekendId === w.id ? 'selected' : ''}`}
            aria-pressed={weekendId === w.id}
            onClick={() => {
              chime()
              setWeekendId(w.id)
            }}
          >
            <span className="weekend-label">
              {weekendId === w.id && <CheckIcon size={16} />}
              {w.label}
            </span>
            <span className="muted">{w.sub}</span>
          </button>
        ))}
      </div>
      <button
        className={`btn primary ${weekendId ? 'trailing-icon' : ''}`}
        disabled={!weekendId}
        onClick={() => onBook(weekendId)}
      >
        {weekendId ? (
          <>
            Book it <PlaneIcon size={18} />
          </>
        ) : (
          'Pick the dates'
        )}
      </button>
    </section>
  )
}

/* ──────────────────────────── Ticket ───────────────────────────── */

export function Ticket({ cityId, weekendId, onReset }) {
  const city = CITIES.find((c) => c.id === cityId)
  const weekend = CONFIG.weekends.find((w) => w.id === weekendId)
  useEffect(() => {
    fanfare()
  }, [])
  if (!city || !weekend) return null
  const firstStop = city.plans[0]?.text

  return (
    <section className="screen ticket-screen" style={{ '--accent': city.color }}>
      <Confetti />
      <h2 className="display">We’re going to {city.name}!</h2>

      <div className="pass">
        <div className="pass-main">
          <div className="pass-top">
            <span className="pass-brand">Boarding pass · Our next chapter</span>
          </div>
          <div className="pass-route">
            <div>
              <span className="pass-k">From</span>
              <span className="pass-code">US</span>
              <span className="pass-v">The book</span>
            </div>
            <span className="pass-plane">
              <PlaneIcon size={24} />
            </span>
            <div className="right">
              <span className="pass-k">To</span>
              <span className="pass-code">{city.code}</span>
              <span className="pass-v">{city.name}</span>
            </div>
          </div>
          <div className="pass-grid">
            <Field k="Passenger" v={CONFIG.herName} />
            <Field k="Date" v={weekend.short} />
            <Field k="Seat" v="Next to me" />
            <Field k="Class" v="First, obviously" />
          </div>
          {firstStop && (
            <div className="pass-first">
              <span className="pass-k">First stop</span>
              <span className="pass-v strong">{firstStop}</span>
            </div>
          )}
        </div>
        <div className="pass-stub">
          <span className="pass-k">Gate</span>
          <span className="pass-gate">
            <HeartIcon size={30} filled />
          </span>
          <span className="barcode" aria-hidden />
        </div>
      </div>

      <p className="lede">Screenshot this and send it to me. Then start counting the days.</p>
      <p className="hand signoff">
        {CONFIG.fromName} <HeartIcon size={18} filled />
      </p>
      <button className="btn ghost" onClick={onReset}>
        Start over
      </button>
    </section>
  )
}

function Field({ k, v }) {
  return (
    <div>
      <span className="pass-k">{k}</span>
      <span className="pass-v strong">{v}</span>
    </div>
  )
}

/* ──────────────────────────── Confetti ──────────────────────────── */

export function Confetti({ duration = 7000 }) {
  const [pieces] = useState(() =>
    Array.from({ length: 70 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 1.2,
      dur: 2.6 + Math.random() * 2,
      rot: Math.random() * 360,
      drift: (Math.random() - 0.5) * 120,
      color: ['#A11D2F', '#FFF2D1', '#C9962F', '#FFFFFF', '#F2C4CA'][i % 5],
    }))
  )
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const t = setTimeout(() => setVisible(false), duration)
    return () => clearTimeout(t)
  }, [duration])
  if (!visible) return null
  return (
    <div className="confetti" aria-hidden>
      {pieces.map((p) => (
        <span
          key={p.id}
          style={{
            left: `${p.left}%`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.dur}s`,
            '--rot': `${p.rot}deg`,
            '--drift': `${p.drift}px`,
            background: p.color,
          }}
        />
      ))}
    </div>
  )
}
