import { useEffect, useRef, useState } from 'react'
import { isMuted, setMuted } from './audio.js'
import { SpeakerIcon, SpeakerOffIcon } from './icons.jsx'

// Music on/off, always in the top-right corner. Remembers her choice.
export function SoundToggle() {
  const [off, setOff] = useState(isMuted)
  return (
    <button
      className="sound"
      aria-label={off ? 'Play music' : 'Mute music'}
      onClick={() => {
        setMuted(!off)
        setOff(!off)
      }}
    >
      {off ? <SpeakerOffIcon /> : <SpeakerIcon />}
    </button>
  )
}

/* ─────────────── The tartan wrapping paper and its starbursts ───────────────
   Positions come from the Figma design, in px on its 402 × 874 phone frame, and scale
   with the screen. Each screen has up to three bursts; the same three glide to their new
   spots when the screen changes. Later slots sit on top. */

const RED = '#a11d2f'
const WINE = '#962530'
const BERRY = '#c4313f'
const CREAM = '#fff2d1'

export const SCENES = {
  start: [
    { x: -330, y: 44, c: WINE },
    { x: 66, y: 553, c: WINE },
    { x: -89, y: 335, c: CREAM },
  ],
  table: [null, { x: 90, y: -300, c: RED }, { x: -150, y: 700, c: CREAM }],
  // red only: the heart is drawn in white smoke, which would vanish on cream
  flight: [null, { x: -330, y: -360, c: WINE }, { x: 100, y: 760, c: RED }],
  plans: [null, { x: 180, y: -330, c: BERRY }, { x: 250, y: 720, c: WINE }],
  weekend: [null, { x: -300, y: -260, c: RED }, { x: 150, y: 640, c: CREAM }],
  ticket: [
    { x: -420, y: 640, c: BERRY },
    { x: -330, y: -330, c: RED },
    { x: 200, y: 700, c: WINE },
  ],
}

// One per intro page. `kicker` is the colour of the big "Well", which sits on the top burst.
export const INTRO_SCENES = [
  { kicker: WINE, bursts: [null, { x: -214, y: 590, c: BERRY }, { x: -102, y: -118, c: CREAM }] },
  { kicker: CREAM, bursts: [null, { x: -148, y: -44, c: RED }, { x: -64, y: 655, c: CREAM }] },
  { kicker: CREAM, bursts: [null, { x: 87, y: 45, c: RED }, { x: -208, y: 793, c: CREAM }] },
  { kicker: CREAM, bursts: [null, { x: -148, y: 609, c: RED }, { x: -64, y: 655, c: CREAM }] },
  { kicker: CREAM, bursts: [null, { x: -94, y: 547, c: RED }, { x: -94, y: -75, c: CREAM }] },
]
export const introScene = (page) => INTRO_SCENES[page % INTRO_SCENES.length]

// The starburst from the design (482.6 × 470 before its -15.29° turn)
const BURST =
  'M115.744 30.6073V100.567L34.9417 107.126L68.7914 186.923L0 230.648L68.7914 279.839L26.2062 361.822H108.101L125.572 437.248L193.271 404.454L241.316 470.041L293.728 404.454L359.244 437.248L365.796 361.822L449.874 350.891L413.84 279.839L482.632 230.648L413.84 186.923L449.874 115.871L365.796 107.126L359.244 30.6073L293.728 65.5872L241.316 0L193.271 65.5872L115.744 30.6073Z'

export function Backdrop({ bursts }) {
  // a burst that leaves shrinks away where it was, instead of flying to the corner
  const prev = useRef(bursts)
  const placed = bursts.map((b, i) => b ?? prev.current[i] ?? { x: 0, y: 300, c: CREAM })
  useEffect(() => {
    prev.current = placed
  })
  return (
    <div className="backdrop" aria-hidden>
      <div className="bursts">
        {placed.map((b, i) => (
          <span
            key={i}
            className={`burst ${bursts[i] ? '' : 'gone'}`}
            style={{ '--x': b.x, '--y': b.y, color: b.c }}
          >
            <svg viewBox="0 0 482.632 470.041">
              <path d={BURST} />
            </svg>
          </span>
        ))}
      </div>
    </div>
  )
}
