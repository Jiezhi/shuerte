import type { CSSProperties } from 'react'
import type { CellState } from '../../game/stateMachine'
import styles from './grid.module.css'

interface GridCellProps {
  readonly cell: CellState
  readonly isWrong: boolean
  readonly colorVar: string
  readonly onTap: (cellId: string) => void
}

export function GridCell({ cell, isWrong, colorVar, onTap }: GridCellProps) {
  const classes = [styles.cell]
  if (cell.found) classes.push(styles.found)
  if (isWrong && !cell.found) classes.push(styles.wrong)

  return (
    <button
      type="button"
      className={classes.join(' ')}
      style={{ '--set-color': `var(${colorVar})` } as CSSProperties}
      disabled={cell.found}
      aria-label={cell.found ? `${cell.item.display} 已找到` : cell.item.display}
      onClick={() => onTap(cell.id)}
    >
      {cell.item.display}
    </button>
  )
}
