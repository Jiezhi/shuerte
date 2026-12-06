import styles from './StarRating.module.css'

interface StarRatingProps {
  readonly stars: 1 | 2 | 3
}

export function StarRating({ stars }: StarRatingProps) {
  return (
    <div className={styles.row} role="img" aria-label={`${stars} 颗星`}>
      {[1, 2, 3].map((i) => (
        <span
          key={i}
          className={i <= stars ? styles.lit : styles.dim}
          style={{ animationDelay: `${i * 0.15}s` }}
        >
          ★
        </span>
      ))}
    </div>
  )
}
