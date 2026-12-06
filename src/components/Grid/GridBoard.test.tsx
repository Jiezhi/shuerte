import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { CellState } from '../../game/stateMachine'
import { GridBoard } from './GridBoard'
import styles from './grid.module.css'

function makeCell(id: string, found = false): CellState {
  return { id, item: { id, display: id, speech: id }, found }
}

const cells = [makeCell('a'), makeCell('b', true), makeCell('c'), makeCell('d')]

function renderBoard(overrides: Partial<Parameters<typeof GridBoard>[0]> = {}) {
  const onTap = vi.fn()
  render(
    <GridBoard
      cells={cells}
      grid={2}
      wrongCellId={null}
      colorVar="--color-info"
      onTap={onTap}
      {...overrides}
    />,
  )
  return { onTap }
}

describe('GridBoard', () => {
  it('渲染 grid² 个格子并显示内容', () => {
    renderBoard()
    expect(screen.getAllByRole('button')).toHaveLength(4)
    expect(screen.getByText('a')).toBeInTheDocument()
    expect(screen.getByText('d')).toBeInTheDocument()
  })

  it('点击未完成格子回调其 id', async () => {
    const { onTap } = renderBoard()
    await userEvent.click(screen.getByRole('button', { name: 'a' }))
    expect(onTap).toHaveBeenCalledWith('a')
  })

  it('已找到格子被禁用且不响应点击', async () => {
    const { onTap } = renderBoard()
    const found = screen.getByRole('button', { name: 'b 已找到' })
    expect(found).toBeDisabled()
    await userEvent.click(found)
    expect(onTap).not.toHaveBeenCalled()
  })

  it('错误格子带有动画类', () => {
    renderBoard({ wrongCellId: 'c' })
    expect(screen.getByRole('button', { name: 'c' })).toHaveClass(styles.wrong)
  })

  it('按网格边长设置列数', () => {
    renderBoard({ grid: 3 })
    const board = screen.getAllByRole('button')[0].parentElement as HTMLElement
    expect(board.style.gridTemplateColumns).toBe('repeat(3, 1fr)')
  })
})
