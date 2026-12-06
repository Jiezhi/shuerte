import type { CellPlan, ContentItem, RoundPlan } from '../types/game'

export type GameStatus = 'idle' | 'playing' | 'finished'

export interface CellState {
  readonly id: string
  readonly item: ContentItem
  readonly found: boolean
}

export interface GameState {
  readonly status: GameStatus
  readonly cells: readonly CellState[]
  readonly targetOrder: readonly string[]
  readonly targetIndex: number
  readonly hits: number
  readonly mistakes: number
  readonly startedAt: number | null
  readonly finishedAt: number | null
  /** 最近一次点错的格子，用于触发 wobble 动画 */
  readonly lastError: Readonly<{ cellId: string; at: number }> | null
}

export type GameAction =
  | { type: 'START'; plan: RoundPlan; at: number }
  | { type: 'TAP'; cellId: string; at: number }
  | { type: 'RESET' }

export function createInitialState(): GameState {
  return {
    status: 'idle',
    cells: [],
    targetOrder: [],
    targetIndex: 0,
    hits: 0,
    mistakes: 0,
    startedAt: null,
    finishedAt: null,
    lastError: null,
  }
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'START':
      return {
        status: 'playing',
        cells: action.plan.cells.map((cell: CellPlan) => ({
          id: cell.id,
          item: cell.item,
          found: false,
        })),
        targetOrder: action.plan.targetOrder,
        targetIndex: 0,
        hits: 0,
        mistakes: 0,
        startedAt: action.at,
        finishedAt: null,
        lastError: null,
      }
    case 'TAP': {
      if (state.status !== 'playing') return state
      const cell = state.cells.find((c) => c.id === action.cellId)
      // 已完成的格子重复点击不惩罚（对幼儿宽容）
      if (!cell || cell.found) return state

      const expectedId = state.targetOrder[state.targetIndex]
      if (cell.id !== expectedId) {
        return {
          ...state,
          mistakes: state.mistakes + 1,
          lastError: { cellId: cell.id, at: action.at },
        }
      }

      const cells = state.cells.map((c) =>
        c.id === cell.id ? { ...c, found: true } : c,
      )
      const targetIndex = state.targetIndex + 1
      const finished = targetIndex >= state.targetOrder.length
      return {
        ...state,
        cells,
        targetIndex,
        hits: state.hits + 1,
        status: finished ? 'finished' : 'playing',
        finishedAt: finished ? action.at : null,
      }
    }
    case 'RESET':
      return createInitialState()
    default:
      return state
  }
}

/** 当前应找的目标格；未开始或已结束时为 undefined */
export function currentTarget(state: GameState): CellState | undefined {
  if (state.status !== 'playing') return undefined
  const id = state.targetOrder[state.targetIndex]
  return state.cells.find((c) => c.id === id)
}

/** 一局用时（毫秒）；未开始或未结束时为 null */
export function elapsedOf(state: GameState): number | null {
  if (state.startedAt === null || state.finishedAt === null) return null
  return state.finishedAt - state.startedAt
}
