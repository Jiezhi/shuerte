import styles from './Celebration.module.css'

interface Piece {
  readonly left: number
  readonly delay: number
  readonly emoji: string
}

const EMOJIS = ['🎉', '⭐', '✨'] as const

const PIECES: readonly Piece[] = Array.from({ length: 14 }, (_, i) => ({
  left: (i * 37) % 96,
  delay: (i % 5) * 0.15,
  emoji: EMOJIS[i % EMOJIS.length],
}))

export function Celebration() {
  return (
    <div className={styles.overlay} aria-hidden="true">
      {PIECES.map((piece, i) => (
        <span
          key={i}
          className={styles.piece}
          style={{
            left: `${piece.left}%`,
            animationDelay: `${piece.delay}s`,
          }}
        >
          {piece.emoji}
        </span>
      ))}
    </div>
  )
}
