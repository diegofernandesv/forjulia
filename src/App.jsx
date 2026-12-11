import { useEffect, useState } from 'react'
import { CONFIG, CITIES } from './config.js'
import { Start, Story, EnvelopeTable, Flight, Plans } from './envelopes.jsx'
import { Weekend, Ticket } from './ending.jsx'
import { Backdrop, SoundToggle, SCENES, introScene } from './festive.jsx'
import { startMusic, setMusicLevel, unlockAudio } from './audio.js'

const KEY = 'our-next-chapter:pick'
const EMPTY = { screen: 'start', cityId: null, weekendId: null }

// How full the lullaby is on each screen: 1 = music box and bells, 2 = bass and harp join, 3 = the flute too
const MUSIC = { start: 0, intro: 1, table: 2, flight: 3, plans: 2, weekend: 2, ticket: 3 }

function load() {
  try {
    // Open the page with ?reset to start over (for you, after testing).
    const url = new URL(window.location.href)
    if (url.searchParams.has('reset')) {
      localStorage.removeItem(KEY)
      url.searchParams.delete('reset')
      window.history.replaceState(null, '', url.pathname + url.search + url.hash)
      return EMPTY
    }
    const saved = { ...EMPTY, ...(JSON.parse(localStorage.getItem(KEY)) || {}) }
    // progress from an older version, or a screen without its city, starts fresh instead of a blank page
    const needsCity = !['start', 'intro', 'table'].includes(saved.screen)
    if (!(saved.screen in MUSIC) || (needsCity && !CITIES.some((c) => c.id === saved.cityId))) return EMPTY
    // the intro needs the tap on the first screen to start its music, so it restarts from there
    return saved.screen === 'intro' ? { ...saved, screen: 'start' } : saved
  } catch {
    return EMPTY
  }
}

export default function App() {
  const [state, setState] = useState(load)
  const { screen, cityId, weekendId } = state
  const set = (patch) => setState((s) => ({ ...s, ...patch }))
  const city = CITIES.find((c) => c.id === cityId)
  const [introPage, setIntroPage] = useState(0)
  const bursts = screen === 'intro' ? introScene(introPage).bursts : SCENES[screen]

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state))
  }, [state])

  useEffect(() => {
    window.scrollTo({ top: 0 })
    setMusicLevel(MUSIC[screen] ?? 2)
  }, [screen])

  // Coming back to a game in progress: the music starts on her first tap anywhere.
  useEffect(() => {
    const go = () => startMusic()
    window.addEventListener('pointerdown', go, { once: true })
    window.addEventListener('keydown', go, { once: true })
    return () => {
      window.removeEventListener('pointerdown', go)
      window.removeEventListener('keydown', go)
    }
  }, [])

  return (
    <>
      <Backdrop bursts={bursts} />
      <SoundToggle />
      <main className="page">
        {screen === 'start' && (
          <Start
            onStart={() => {
              unlockAudio()
              setMusicLevel(1)
              startMusic()
              set({ screen: 'intro' })
            }}
          />
        )}

        {screen === 'intro' && (
          <Story
            pages={CONFIG.intro}
            button="Show me the envelopes"
            signoff={CONFIG.fromName}
            onPage={setIntroPage}
            onDone={() => set({ screen: 'table' })}
          />
        )}

        {/* once she picks, it's final: the choice is saved and the table never comes back */}
        {screen === 'table' && <EnvelopeTable onPick={(id) => set({ cityId: id, screen: 'flight' })} />}

        {screen === 'flight' && city && <Flight city={city} onDone={() => set({ screen: 'plans' })} />}

        {screen === 'plans' && city && <Plans city={city} onNext={() => set({ screen: 'weekend' })} />}

        {screen === 'weekend' && city && (
          <Weekend city={city} onBook={(w) => set({ weekendId: w, screen: 'ticket' })} />
        )}

        {screen === 'ticket' && city && (
          <Ticket
            cityId={cityId}
            weekendId={weekendId}
            onReset={() => {
              setIntroPage(0)
              setState(EMPTY)
            }}
          />
        )}
      </main>
    </>
  )
}
