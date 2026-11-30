import { describe, expect, it } from 'vitest'
import { WORD_LENGTH } from './game.ts'
import { WORDS } from './words.ts'

describe('WORDS', () => {
  it('is a unique list of 4-letter lowercase alphabetic words', () => {
    expect(WORDS.length).toBeGreaterThan(100)
    expect(new Set(WORDS).size).toBe(WORDS.length)
    for (const word of WORDS) {
      expect(word).toMatch(/^[a-z]+$/)
      expect(word).toHaveLength(WORD_LENGTH)
    }
  })

  it('includes a few words used in tests and the original game', () => {
    expect(WORDS).toEqual(expect.arrayContaining(['able', 'been', 'book', 'tree']))
  })
})
