import type { CSSProperties } from 'react'
import { ParentGate } from '../components/ParentGate'
import { CONTENT_SETS } from '../content/sets'
import styles from './home.module.css'

interface HomeScreenProps {
  readonly onStart: (setId: string, levelId: string) => void
  readonly onOpenSettings: () => void
}

export function HomeScreen({ onStart, onOpenSettings }: HomeScreenProps) {
  return (
    <div className={styles.screen}>
      <div className={styles.gateWrap}>
        <ParentGate onUnlock={onOpenSettings} />
      </div>
      <h1 className={styles.title}>舒尔特方格</h1>
      <div className={styles.cards}>
        {CONTENT_SETS.map((set) => (
          <section
            key={set.id}
            className={styles.card}
            style={{ '--set-color': `var(${set.colorVar})` } as CSSProperties}
          >
            <h2 className={styles.cardHead}>
              <span className={styles.cardIcon}>{set.icon}</span>
              {set.name}
            </h2>
            <div className={styles.levels}>
              {set.levels.map((level) => (
                <button
                  key={level.id}
                  type="button"
                  className={styles.levelBtn}
                  onClick={() => onStart(set.id, level.id)}
                >
                  {level.name}
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
