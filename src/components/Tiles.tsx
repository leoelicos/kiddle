import { WORD_LENGTH, tileLabel } from '../lib/game.ts'

type TilesProps = {
  revealed: readonly (string | null)[]
}

export function Tiles({ revealed }: TilesProps) {
  const letters = Array.from({ length: WORD_LENGTH }, (_, i) => revealed[i] ?? null)

  return (
    <div className="tiles" role="group" aria-label="Word to guess">
      {letters.map((letter, index) => (
        <div
          key={index}
          id={`tile${index}`}
          className={letter ? 'tile filled' : 'tile'}
          aria-label={tileLabel(index, letter)}
        >
          {letter ?? '_'}
        </div>
      ))}
    </div>
  )
}
