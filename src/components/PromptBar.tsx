import type { CellState } from '../game/stateMachine'
import type { GameMode } from '../types/game'
import styles from './promptbar.module.css'

interface PromptBarProps {
  readonly mode: GameMode
  readonly target: CellState | undefined
  readonly onReplay: () => void
}

export function PromptBar({ mode, target, onReplay }: PromptBarProps) {
  if (!target) return null

  return (
    <div className={styles.bar}>
      <span className={styles.label}>
        {mode === 'sequential' ? '下一个' : '找一找'}
      </span>
      <span className={styles.target} data-testid="prompt-target">
        {target.item.display}
      </span>
      <button
        type="button"
        className={styles.replay}
        onClick={onReplay}
        aria-label="再听一次"
      >
        🔊
      </button>
    </div>
  )
}
