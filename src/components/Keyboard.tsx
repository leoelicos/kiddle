import { KEYBOARD_ROWS, type KeyMark } from '../lib/game.ts'

type KeyboardProps = {
  marks: Readonly<Record<string, KeyMark>>
  onLetter: (letter: string) => void
}

function keyLabel(letter: string, mark: KeyMark | undefined): string {
  const upper = letter.toUpperCase()
  if (mark === 'correct') return `${upper}, in the word`
  if (mark === 'used') return `${upper}, not in the word`
  return upper
}

export function Keyboard({ marks, onLetter }: KeyboardProps) {
  return (
    <div className="keyboard" role="group" aria-label="On-screen keyboard">
      {KEYBOARD_ROWS.map((row) => (
        <div className="key-row" key={row}>
          {row.split('').map((letter) => {
            const mark = marks[letter]
            return (
              <button
                key={letter}
                type="button"
                className={mark ? `key ${mark}` : 'key'}
                data-letter={letter}
                aria-label={keyLabel(letter, mark)}
                aria-disabled={mark ? true : undefined}
                onClick={() => onLetter(letter)}
              >
                {letter}
              </button>
            )
          })}
        </div>
      ))}
    </div>
  )
}
