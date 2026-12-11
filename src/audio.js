// Tiny Web Audio helpers, so the game needs no sound files.
let ctx

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    ctx = new AC()
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

function tone(freq, dur = 0.12, type = 'sine', gain = 0.15, when = 0) {
  const a = ac()
  if (!a) return
  const t = a.currentTime + when
  const o = a.createOscillator()
  const g = a.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(gain, t + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(a.destination)
  o.start(t)
  o.stop(t + dur + 0.02)
}

export const unlockAudio = () => ac()

export function chime() {
  tone(1318.5, 0.35, 'sine', 0.07)
  tone(1568, 0.45, 'sine', 0.045, 0.06)
}

export function fanfare() {
  duck(1.8)
  // a slow C major arpeggio, in the song's key
  ;[523.3, 659.3, 784, 1046.5].forEach((f, i) => tone(f, 0.8, 'triangle', 0.1, i * 0.16))
}

// soft paper "swish" for envelope swaps
export function swish() {
  tone(520, 0.07, 'triangle', 0.04)
  tone(390, 0.09, 'triangle', 0.03, 0.05)
}


/* ───────────────────────── Background music ─────────────────────────
   "Silent Night" (Franz Xaver Gruber, 1818, public domain), a slow lullaby arranged from
   oscillators and noise so the game needs no audio files.
   Level 1: music box, a soft pad and a hush of sleigh bells. Level 2: a warm bass and a harp
   rocking under it. Level 3: a flute joins the tune, with a little celesta sparkle.
   0 is silent. Levels change on the next bar. */

const DOTTED_QUARTER_BPM = 48
const SIXTEENTH = 60 / DOTTED_QUARTER_BPM / 6
const BAR = 12 // 6/8: twelve sixteenths a bar
const VOLUME = 0.34
const MUTE_KEY = 'our-next-chapter:muted'
const hz = (note) => 440 * 2 ** ((note - 69) / 12)

// The melody in C major. Each bar lists [MIDI note, length in sixteenths].
const SILENT_NIGHT = [
  [[67, 3], [69, 1], [67, 2], [64, 6]], // Si-lent night
  [[67, 3], [69, 1], [67, 2], [64, 6]], // ho-ly night
  [[74, 4], [74, 2], [71, 6]], // all is calm
  [[72, 4], [72, 2], [67, 6]], // all is bright
  [[69, 4], [69, 2], [72, 3], [71, 1], [69, 2]], // round yon vir-gin
  [[67, 3], [69, 1], [67, 2], [64, 6]], // mo-ther and child
  [[69, 4], [69, 2], [72, 3], [71, 1], [69, 2]], // ho-ly in-fant so
  [[67, 3], [69, 1], [67, 2], [64, 6]], // ten-der and mild
  [[74, 4], [74, 2], [77, 3], [74, 1], [71, 2]], // sleep in hea-ven-ly
  [[72, 6], [76, 6]], // peace, sleep
  [[72, 2], [67, 2], [64, 2], [67, 3], [65, 1], [62, 2]], // in hea-ven-ly
  [[60, 12]], // peace
]
// one chord per half bar (a dotted quarter)
const CHORDS = 'C C C C G G7 C C F F C C F F C C G G7 C C C G7 C C'.split(' ')
const HARMONY = {
  C: { root: 36, notes: [60, 64, 67] },
  F: { root: 41, notes: [60, 65, 69] },
  G: { root: 43, notes: [59, 62, 67] },
  G7: { root: 43, notes: [59, 62, 65] },
}
const LOOP = SILENT_NIGHT.length * BAR
// sixteenth -> [note, length] for every note that starts there
const MELODY = new Map()
SILENT_NIGHT.forEach((bar, b) => {
  let at = b * BAR
  for (const [note, len] of bar) {
    MELODY.set(at, [note, len])
    at += len
  }
})

let bus
let noise
let timer = null
let nextAt = 0
let step = 0
let level = 0
let wanted = 0
let muted = (() => {
  try {
    return localStorage.getItem(MUTE_KEY) === '1'
  } catch {
    return false
  }
})()

function ensureBus(a) {
  if (bus) return
  const comp = a.createDynamicsCompressor()
  bus = a.createGain()
  bus.gain.value = VOLUME
  bus.connect(comp).connect(a.destination)
}

function envelope(a, t, peak, attack, decay) {
  const g = a.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(peak, t + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay)
  return g
}

// a held note: quick attack, hold, short release
function sustain(a, t, peak, dur) {
  const g = a.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(peak, t + 0.01)
  g.gain.setValueAtTime(peak, t + Math.max(0.02, dur * 0.75))
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  return g
}

function osc(a, type, freq, t, dur, dest, detune = 0) {
  const o = a.createOscillator()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  o.detune.value = detune
  o.connect(dest)
  o.start(t)
  o.stop(t + dur + 0.05)
  return o
}

function lowpass(a, freq) {
  const f = a.createBiquadFilter()
  f.type = 'lowpass'
  f.frequency.value = freq
  return f
}

function noiseHit(a, t, type, freq, q, peak, decay) {
  if (!noise) {
    noise = a.createBuffer(1, a.sampleRate, a.sampleRate)
    const d = noise.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  const src = a.createBufferSource()
  src.buffer = noise
  const f = a.createBiquadFilter()
  f.type = type
  f.frequency.value = freq
  f.Q.value = q
  src.connect(f).connect(envelope(a, t, peak, 0.002, decay)).connect(bus)
  src.start(t, Math.random() * 0.5)
  src.stop(t + decay + 0.05)
}

function sleighBell(a, t, peak) {
  noiseHit(a, t, 'bandpass', 7000 + Math.random() * 1500, 3, peak, 0.06)
  for (const f of [3520, 4400 + Math.random() * 400]) {
    const g = envelope(a, t, peak * 0.25, 0.001, 0.07)
    osc(a, 'sine', f, t, 0.1, g)
    g.connect(bus)
  }
}

// music box / celesta: a pure tone with two bright overtones that fade first
function musicBox(a, t, note, peak) {
  const f = hz(note)
  ;[
    [1, peak, 0.9],
    [2, peak * 0.35, 0.45],
    [4, peak * 0.12, 0.18],
  ].forEach(([mult, p, decay]) => {
    const g = envelope(a, t, p, 0.002, decay)
    osc(a, 'sine', f * mult, t, decay, g)
    g.connect(bus)
  })
}

function pad(a, t, notes, dur) {
  const g = a.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.03, t + 0.4)
  g.gain.setValueAtTime(0.03, t + dur - 0.3)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  g.connect(bus)
  for (const n of notes) osc(a, 'triangle', hz(n), t, dur, g)
}

// a warm, round bass note
function bass(a, t, note, dur, peak) {
  const f = lowpass(a, 300)
  osc(a, 'triangle', hz(note), t, dur, f)
  f.connect(sustain(a, t, peak, dur)).connect(bus)
}

// harp: a soft pluck that rings out
function harp(a, t, note, peak) {
  const f = lowpass(a, 2400)
  osc(a, 'triangle', hz(note), t, 1.4, f)
  f.connect(envelope(a, t, peak, 0.004, 1.3)).connect(bus)
}

// flute: breathes in slowly, with a gentle vibrato
function flute(a, t, note, dur, peak) {
  const g = a.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(peak, t + Math.min(0.18, dur * 0.4))
  g.gain.setValueAtTime(peak, t + dur * 0.8)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.15)
  g.connect(bus)
  const o = osc(a, 'sine', hz(note), t, dur + 0.15, g)
  const lfo = a.createOscillator()
  const depth = a.createGain()
  lfo.frequency.value = 5
  depth.gain.value = hz(note) * 0.004
  lfo.connect(depth).connect(o.frequency)
  lfo.start(t)
  lfo.stop(t + dur + 0.2)
}

function playStep(a, s, t) {
  if (level === 0) return
  const i = s % BAR
  const { root, notes } = HARMONY[CHORDS[Math.floor(s / 6)]]
  const mel = MELODY.get(s)

  // each dotted quarter: a new pad chord and a hush of sleigh bells
  if (s % 6 === 0) {
    pad(a, t, notes, SIXTEENTH * 6 + 0.25)
    sleighBell(a, t, i === 0 ? 0.06 : 0.035)
  }
  // the tune on a music box, an octave up
  if (mel) musicBox(a, t, mel[0] + 12, level === 1 ? 0.12 : 0.09)

  if (level >= 2) {
    if (s % 6 === 0) bass(a, t, root, SIXTEENTH * 6, 0.16)
    // the harp rocks up through the chord on every eighth note
    if (s % 2 === 0) harp(a, t, notes[(s % 6) / 2] + (s % 12 < 6 ? 0 : 12), 0.035)
  }
  if (level >= 3) {
    if (mel) flute(a, t, mel[0], mel[1] * SIXTEENTH, 0.035)
    if (i === 0) musicBox(a, t + SIXTEENTH * 3, notes[2] + 24, 0.03)
  }
}

function tick() {
  const a = ac()
  if (!a) return
  if (nextAt < a.currentTime) nextAt = a.currentTime + 0.05
  while (nextAt < a.currentTime + 0.15) {
    if (step % BAR === 0) level = wanted
    playStep(a, step, nextAt)
    nextAt += SIXTEENTH
    step = (step + 1) % LOOP
  }
}

export function startMusic() {
  const a = ac()
  if (!a || muted || timer) return
  ensureBus(a)
  bus.gain.cancelScheduledValues(a.currentTime)
  bus.gain.setValueAtTime(VOLUME, a.currentTime)
  nextAt = a.currentTime + 0.08
  step = 0
  level = wanted
  timer = setInterval(tick, 25)
}

function stopMusic() {
  clearInterval(timer)
  timer = null
}

export function setMusicLevel(n) {
  wanted = n
}

export const isMuted = () => muted

export function setMuted(m) {
  muted = m
  try {
    localStorage.setItem(MUTE_KEY, m ? '1' : '0')
  } catch {}
  if (!m) return startMusic()
  const a = ac()
  if (a && bus) bus.gain.setTargetAtTime(0.0001, a.currentTime, 0.05)
  setTimeout(stopMusic, 250)
}

// quieter for a moment so a sound effect can be heard over the music
function duck(seconds) {
  const a = ac()
  if (!a || !bus || !timer) return
  const t = a.currentTime
  bus.gain.cancelScheduledValues(t)
  bus.gain.setTargetAtTime(VOLUME * 0.35, t, 0.05)
  bus.gain.setTargetAtTime(VOLUME, t + seconds, 0.3)
}

// Pause while the tab is hidden: background tabs slow timers down, which would make the loop stutter.
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return
    if (document.hidden) {
      stopMusic()
      ctx.suspend()
    } else {
      ctx.resume()
      startMusic()
    }
  })
}
