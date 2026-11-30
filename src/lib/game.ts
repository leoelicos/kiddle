export const WORD_LENGTH = 4
export const START_TIME = 10
export const LOW_TIME = 3

export const KEYBOARD_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'] as const

export const STATS_WINS_KEY = 'kiddle-wins'
export const STATS_LOSSES_KEY = 'kiddle-losses'

export type GameStatus = 'idle' | 'playing' | 'won' | 'lost'
export type KeyMark = 'used' | 'correct'

export type GameState = {
  solution: string
  revealed: readonly (string | null)[]
  marks: Readonly<Record<string, KeyMark>>
  timeLeft: number
  status: GameStatus
  wins: number
  losses: number
}

export type StatsStore = Pick<Storage, 'getItem' | 'setItem'>

function emptyRevealed(): (string | null)[] {
  return Array.from({ length: WORD_LENGTH }, () => null)
}

function parseCount(value: string | null): number {
  const n = Number(value ?? 0)
  if (!Number.isFinite(n) || n < 0) return 0
  return Math.floor(n)
}

export function loadStats(storage: Pick<Storage, 'getItem'>): { wins: number; losses: number } {
  return {
    wins: parseCount(storage.getItem(STATS_WINS_KEY)),
    losses: parseCount(storage.getItem(STATS_LOSSES_KEY)),
  }
}

export function saveStats(
  stats: { wins: number; losses: number },
  storage: Pick<Storage, 'setItem'>,
): void {
  storage.setItem(STATS_WINS_KEY, String(stats.wins))
  storage.setItem(STATS_LOSSES_KEY, String(stats.losses))
}

export function createIdleState(stats: { wins: number; losses: number } = { wins: 0, losses: 0 }): GameState {
  return {
    solution: '',
    revealed: emptyRevealed(),
    marks: {},
    timeLeft: START_TIME,
    status: 'idle',
    wins: stats.wins,
    losses: stats.losses,
  }
}

export function pickWord(words: readonly string[], random: () => number = Math.random): string {
  if (words.length === 0) throw new Error('Word list is empty')
  const index = Math.floor(random() * words.length)
  const word = words[index]
  if (!word) throw new Error('Failed to pick a word')
  return word
}

export function isValidSolution(word: string, words: readonly string[]): boolean {
  return words.includes(word.toLowerCase())
}

export function startGame(state: GameState, solution: string, timeLeft: number = START_TIME): GameState {
  if (state.status === 'playing') return state
  const word = solution.toLowerCase()
  if (word.length !== WORD_LENGTH || !/^[a-z]+$/.test(word)) {
    throw new Error('Solution must be a 4-letter word')
  }
  if (!Number.isInteger(timeLeft) || timeLeft < 1) {
    throw new Error('Timer must be a positive integer')
  }
  return {
    ...state,
    solution: word,
    revealed: emptyRevealed(),
    marks: {},
    timeLeft,
    status: 'playing',
  }
}

export function guessLetter(state: GameState, rawLetter: string): GameState {
  if (state.status !== 'playing') return state
  const letter = rawLetter.toLowerCase()
  if (!/^[a-z]$/.test(letter)) return state
  if (state.marks[letter]) return state

  let hit = false
  const revealed = state.revealed.map((ch, i) => {
    if (state.solution[i] === letter) {
      hit = true
      return letter
    }
    return ch
  })

  const marks = { ...state.marks, [letter]: hit ? 'correct' : 'used' } as const satisfies GameState['marks']

  if (revealed.every((ch) => ch !== null)) {
    return {
      ...state,
      revealed,
      marks,
      status: 'won',
      wins: state.wins + 1,
    }
  }

  return { ...state, revealed, marks }
}

export function tick(state: GameState): GameState {
  if (state.status !== 'playing') return state
  const timeLeft = state.timeLeft - 1
  if (timeLeft <= 0) {
    return {
      ...state,
      timeLeft: 0,
      status: 'lost',
      losses: state.losses + 1,
    }
  }
  return { ...state, timeLeft }
}

export function isLowTime(state: GameState): boolean {
  return state.status === 'playing' && state.timeLeft <= LOW_TIME
}

export function resetStats(state: GameState): GameState {
  return { ...state, wins: 0, losses: 0 }
}

export type PlayOptions = {
  word?: string
  time?: number
}

export function parsePlayOptions(search: string, words: readonly string[]): PlayOptions {
  const params = new URLSearchParams(search)
  const wordParam = params.get('word')?.trim().toLowerCase()
  const options: PlayOptions = {}
  if (wordParam && isValidSolution(wordParam, words)) options.word = wordParam
  const timeParam = params.get('time')
  if (timeParam !== null && timeParam !== '') {
    const time = Number(timeParam)
    if (Number.isInteger(time) && time >= 1 && time <= START_TIME) options.time = time
  }
  return options
}

export function statusMessage(state: GameState): string {
  switch (state.status) {
    case 'idle':
      return 'Tap Start to play'
    case 'playing':
      return 'Guess the letters!'
    case 'won':
      return 'You win!'
    case 'lost':
      return `Time up! It was "${state.solution}"`
  }
}

export function startButtonLabel(status: GameStatus): string {
  switch (status) {
    case 'idle':
      return 'Start'
    case 'playing':
      return 'Playing...'
    case 'won':
      return 'Play again'
    case 'lost':
      return 'Try again'
  }
}

export function tileLabel(index: number, letter: string | null): string {
  const place = `Letter ${index + 1} of ${WORD_LENGTH}`
  return letter ? `${place}, ${letter.toUpperCase()}` : `${place}, blank`
}
