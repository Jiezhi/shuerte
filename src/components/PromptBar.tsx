import type { CellState } from '../game/stateMachine'
import type { GameMode } from '../types/game'
import styles from './promptbar.module.css'

interface PromptBarProps {
  readonly mode: GameMode
  readonly target: CellState | undefined
  readonly onReplay: () => void
  /** 语音可用时隐藏目标字（孩子需听音辨字）；语音不可用时显示大字兜底 */
  readonly hideTarget: boolean
}

export function PromptBar({ mode, target, onReplay, hideTarget }: PromptBarProps) {
  if (!target) return null

  // 顺序模式目标 = 序列的下一个，展示不破坏玩法；目标模式靠语音辨字
  const showChar = mode === 'sequential' || !hideTarget

  return (
    <div className={styles.bar}>
      <span className={styles.label}>
        {mode === 'sequential' ? '下一个' : '找一找'}
      </span>
      <span
        className={`${styles.target} ${showChar ? '' : styles.masked}`}
        data-testid="prompt-target"
        aria-label={showChar ? undefined : '听语音提示'}
      >
        {showChar ? target.item.display : '?'}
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
