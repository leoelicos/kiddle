import { describe, expect, it } from 'vitest'
import {
  START_TIME,
  WORD_LENGTH,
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
  tileLabel,
} from './game.ts'
import { WORDS } from './words.ts'

function play(solution: string, wins = 0, losses = 0) {
  return startGame(createIdleState({ wins, losses }), solution)
}

describe('pickWord', () => {
  it('picks a word from the list using the given random function', () => {
    expect(pickWord(['able', 'book', 'tree'], () => 0)).toBe('able')
    expect(pickWord(['able', 'book', 'tree'], () => 0.5)).toBe('book')
    expect(pickWord(['able', 'book', 'tree'], () => 0.999)).toBe('tree')
  })

  it('throws when the list is empty', () => {
    expect(() => pickWord([])).toThrow(/empty/i)
  })
})

describe('startGame', () => {
  it('starts a new game with a fresh board and a full timer', () => {
    const next = startGame(createIdleState({ wins: 2, losses: 1 }), 'Book')
    expect(next.status).toBe('playing')
    expect(next.solution).toBe('book')
    expect(next.timeLeft).toBe(START_TIME)
    expect(next.revealed).toEqual([null, null, null, null])
    expect(next.marks).toEqual({})
    expect(next.wins).toBe(2)
    expect(next.losses).toBe(1)
  })

  it('is a no-op if a game is already in progress', () => {
    const playing = play('book')
    const next = startGame(playing, 'tree')
    expect(next).toBe(playing)
  })

  it('resets the timer when starting after a win or loss', () => {
    const lost = tick(tick(play('book')))
    // still playing, force a loss
    let state = play('book')
    for (let i = 0; i < START_TIME; i++) state = tick(state)
    expect(state.status).toBe('lost')
    const again = startGame(state, 'tree')
    expect(again.status).toBe('playing')
    expect(again.solution).toBe('tree')
    expect(again.timeLeft).toBe(START_TIME)
    expect(again.marks).toEqual({})
    expect(lost.status).toBe('playing')
  })

  it('can start with a custom timer length', () => {
    const next = startGame(createIdleState(), 'book', 1)
    expect(next.timeLeft).toBe(1)
  })

  it('rejects a solution that is not 4 letters', () => {
    expect(() => startGame(createIdleState(), 'cat')).toThrow(/4-letter/i)
  })
})

describe('guessLetter', () => {
  it('fills every matching tile, including repeats', () => {
    const next = guessLetter(play('been'), 'E')
    expect(next.revealed).toEqual([null, 'e', 'e', null])
    expect(next.marks.e).toBe('correct')
    expect(next.status).toBe('playing')
  })

  it('marks a miss as used and leaves tiles blank', () => {
    const next = guessLetter(play('book'), 'a')
    expect(next.revealed).toEqual([null, null, null, null])
    expect(next.marks.a).toBe('used')
  })

  it('ignores a letter that was already guessed', () => {
    const first = guessLetter(play('book'), 'b')
    const second = guessLetter(first, 'b')
    expect(second).toBe(first)
  })

  it('ignores non-letters and guesses made when not playing', () => {
    expect(guessLetter(createIdleState(), 'a')).toEqual(createIdleState())
    const playing = play('book')
    expect(guessLetter(playing, '1')).toBe(playing)
    expect(guessLetter(playing, 'ab')).toBe(playing)
  })

  it('wins when every letter is revealed and increments wins', () => {
    let state = play('book', 3, 1)
    state = guessLetter(state, 'b')
    state = guessLetter(state, 'o')
    state = guessLetter(state, 'k')
    expect(state.revealed).toEqual(['b', 'o', 'o', 'k'])
    expect(state.status).toBe('won')
    expect(state.wins).toBe(4)
    expect(state.losses).toBe(1)
    expect(statusMessage(state)).toBe('You win!')
    // further guesses do nothing
    expect(guessLetter(state, 'x')).toBe(state)
  })
})

describe('tick', () => {
  it('counts down while playing and does nothing otherwise', () => {
    const playing = tick(play('book'))
    expect(playing.timeLeft).toBe(START_TIME - 1)
    expect(playing.status).toBe('playing')
    expect(tick(createIdleState())).toEqual(createIdleState())
  })

  it('flags low time at 3 seconds and below', () => {
    let state = play('book')
    while (state.timeLeft > 3) state = tick(state)
    expect(state.timeLeft).toBe(3)
    expect(isLowTime(state)).toBe(true)
    expect(isLowTime(play('book'))).toBe(false)
  })

  it('loses when the timer hits zero, reveals the word, and increments losses', () => {
    let state = play('book', 1, 2)
    for (let i = 0; i < START_TIME; i++) state = tick(state)
    expect(state.status).toBe('lost')
    expect(state.timeLeft).toBe(0)
    expect(state.losses).toBe(3)
    expect(state.wins).toBe(1)
    expect(statusMessage(state)).toBe('Time up! It was "book"')
    expect(tick(state)).toBe(state)
  })
})

describe('stats', () => {
  it('loads, saves and resets wins and losses', () => {
    const storage = new Map<string, string>()
    const store: Pick<Storage, 'getItem' | 'setItem'> = {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => {
        storage.set(key, value)
      },
    }
    expect(loadStats(store)).toEqual({ wins: 0, losses: 0 })
    saveStats({ wins: 4, losses: 2 }, store)
    expect(loadStats(store)).toEqual({ wins: 4, losses: 2 })

    store.setItem('kiddle-wins', 'nope')
    expect(loadStats(store).wins).toBe(0)

    const reset = resetStats(play('book'))
    expect(reset.wins).toBe(0)
    expect(reset.losses).toBe(0)
  })
})

describe('helpers', () => {
  it('parses a valid ?word= override and ignores unknown words', () => {
    expect(parsePlayOptions('?word=BOOK', WORDS)).toEqual({ word: 'book' })
    expect(parsePlayOptions('?word=zzzz', WORDS)).toEqual({})
    expect(parsePlayOptions('', WORDS)).toEqual({})
    expect(parsePlayOptions('?word=book&time=1', WORDS)).toEqual({ word: 'book', time: 1 })
    expect(parsePlayOptions('?time=99', WORDS)).toEqual({})
  })

  it('returns the expected button and tile labels', () => {
    expect(startButtonLabel('idle')).toBe('Start')
    expect(startButtonLabel('playing')).toBe('Playing...')
    expect(startButtonLabel('won')).toBe('Play again')
    expect(startButtonLabel('lost')).toBe('Try again')
    expect(statusMessage(createIdleState())).toBe('Tap Start to play')
    expect(tileLabel(0, null)).toBe('Letter 1 of 4, blank')
    expect(tileLabel(2, 'k')).toBe('Letter 3 of 4, K')
    expect(WORD_LENGTH).toBe(4)
  })
})
