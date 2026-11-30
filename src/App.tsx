import { useCallback, useEffect, useRef, useState } from 'react'
import { HelpModal } from './components/HelpModal.tsx'
import { Keyboard } from './components/Keyboard.tsx'
import { Tiles } from './components/Tiles.tsx'
import {
  START_TIME,
  createIdleState,
  guessLetter,
  isLowTime,
  loadStats,
  parsePlayOptions,
  pickWord,
  resetStats,
  saveStats,
  startButtonLabel,
  startGame,
  statusMessage,
  tick,
  type GameState,
} from './lib/game.ts'
import { WORDS } from './lib/words.ts'

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReduced(media.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  return reduced
}

function vibrate(pattern: number | number[], reducedMotion: boolean) {
  if (reducedMotion) return
  navigator.vibrate?.(pattern)
}

function playOptions(): { word: string; time?: number } {
  const options = parsePlayOptions(window.location.search, WORDS)
  if (options.time === undefined) return { word: options.word ?? pickWord(WORDS) }
  return { word: options.word ?? pickWord(WORDS), time: options.time }
}

export function App() {
  const [state, setState] = useState<GameState>(() => createIdleState(loadStats(window.localStorage)))
  const [helpOpen, setHelpOpen] = useState(false)
  const reducedMotion = usePrefersReducedMotion()
  const stateRef = useRef(state)

  useEffect(() => {
    stateRef.current = state
  }, [state])

  useEffect(() => {
    saveStats({ wins: state.wins, losses: state.losses }, window.localStorage)
  }, [state.wins, state.losses])

  useEffect(() => {
    if (state.status !== 'playing') return
    const id = window.setInterval(() => {
      setState((current) => tick(current))
    }, 1000)
    return () => window.clearInterval(id)
  }, [state.status])

  useEffect(() => {
    if (state.status === 'won') vibrate([50, 30, 50], reducedMotion)
    if (state.status === 'lost') vibrate(100, reducedMotion)
  }, [state.status, reducedMotion])

  const onLetter = useCallback(
    (letter: string) => {
      const current = stateRef.current
      if (current.status !== 'playing') return
      const next = guessLetter(current, letter)
      if (next === current) return
      const mark = next.marks[letter.toLowerCase()]
      vibrate(mark === 'correct' ? 30 : 10, reducedMotion)
      setState(next)
    },
    [reducedMotion],
  )

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (event.key.length === 1) onLetter(event.key)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onLetter])

  const closeHelp = useCallback(() => setHelpOpen(false), [])

  const onStart = () => {
    const options = playOptions()
    setState((current) => startGame(current, options.word, options.time ?? START_TIME))
  }

  const onReset = () => {
    setState((current) => resetStats(current))
  }

  const low = isLowTime(state)
  const startLabel = startButtonLabel(state.status)

  return (
    <div className="app">
      <header className="header">
        <div className="logo">
          <img src="./elephantOrange.png" alt="" width={42} height={42} />
        </div>
        <h1>Kiddle</h1>
        <div
          className={low ? 'timer low' : 'timer'}
          role="timer"
          aria-label={`Time remaining: ${state.timeLeft} seconds`}
        >
          {state.timeLeft}
        </div>
      </header>

      <main className="main">
        <Tiles revealed={state.revealed} />
        <div className="status" role="status" aria-live="polite">
          {statusMessage(state)}
        </div>
        <button
          type="button"
          className="btn primary"
          onClick={onStart}
          disabled={state.status === 'playing'}
        >
          {startLabel}
        </button>
      </main>

      <Keyboard marks={state.marks} onLetter={onLetter} />

      <footer className="footer">
        <div className="stats">
          <div className="stat">
            <span>{state.wins}</span> wins
          </div>
          <div className="stat">
            <span>{state.losses}</span> losses
          </div>
        </div>
        <div className="actions">
          <button type="button" className="btn" onClick={onReset} aria-label="Reset wins and losses">
            Reset
          </button>
          <button type="button" className="btn" onClick={() => setHelpOpen(true)} aria-label="How to play">
            ?
          </button>
        </div>
      </footer>

      <HelpModal open={helpOpen} onClose={closeHelp} />
    </div>
  )
}
