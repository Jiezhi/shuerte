import type { CellState } from '../../game/stateMachine'
import { GridCell } from './GridCell'
import styles from './grid.module.css'

interface GridBoardProps {
  readonly cells: readonly CellState[]
  readonly grid: 2 | 3 | 4
  readonly wrongCellId: string | null
  readonly colorVar: string
  readonly onTap: (cellId: string) => void
}

export function GridBoard({
  cells,
  grid,
  wrongCellId,
  colorVar,
  onTap,
}: GridBoardProps) {
  return (
    <div
      className={styles.board}
      style={{ gridTemplateColumns: `repeat(${grid}, 1fr)` }}
    >
      {cells.map((cell) => (
        <GridCell
          key={cell.id}
          cell={cell}
          isWrong={wrongCellId === cell.id}
          colorVar={colorVar}
          onTap={onTap}
        />
      ))}
    </div>
  )
}
