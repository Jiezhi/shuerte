import { describe, expect, it } from 'vitest'
import type { RoundPlan } from '../types/game'
import {
  createInitialState,
  currentTarget,
  elapsedOf,
  gameReducer,
} from './stateMachine'

function makePlan(ids: string[]): RoundPlan {
  return {
    cells: ids.map((id) => ({ id, item: { id, display: id, speech: id } })),
    targetOrder: ids,
  }
}

const PLAN = makePlan(['a', 'b', 'c'])
const T0 = 1000

describe('gameReducer', () => {
  it('初始状态为 idle', () => {
    const s = createInitialState()
    expect(s.status).toBe('idle')
    expect(s.cells).toHaveLength(0)
    expect(s.startedAt).toBeNull()
  })

  it('START 进入 playing 并记录开始时间', () => {
    const s = gameReducer(createInitialState(), { type: 'START', plan: PLAN, at: T0 })
    expect(s.status).toBe('playing')
    expect(s.cells.map((c) => c.id)).toEqual(['a', 'b', 'c'])
    expect(s.cells.every((c) => !c.found)).toBe(true)
    expect(s.startedAt).toBe(T0)
    expect(s.finishedAt).toBeNull()
  })

  it('未开始时 TAP 被忽略', () => {
    const initial = createInitialState()
    const s = gameReducer(initial, { type: 'TAP', cellId: 'a', at: T0 })
    expect(s).toBe(initial)
  })

  it('点错增加 mistakes 并记录 lastError', () => {
    let s = gameReducer(createInitialState(), { type: 'START', plan: PLAN, at: T0 })
    s = gameReducer(s, { type: 'TAP', cellId: 'b', at: 1500 })
    expect(s.mistakes).toBe(1)
    expect(s.lastError).toEqual({ cellId: 'b', at: 1500 })
    expect(s.targetIndex).toBe(0)
    expect(s.hits).toBe(0)
    expect(s.status).toBe('playing')
  })

  it('点对推进目标并标记 found', () => {
    let s = gameReducer(createInitialState(), { type: 'START', plan: PLAN, at: T0 })
    s = gameReducer(s, { type: 'TAP', cellId: 'a', at: 1200 })
    expect(s.hits).toBe(1)
    expect(s.targetIndex).toBe(1)
    expect(s.cells[0].found).toBe(true)
    expect(s.status).toBe('playing')
  })

  it('已完成格子重复点击被忽略（不计错误）', () => {
    let s = gameReducer(createInitialState(), { type: 'START', plan: PLAN, at: T0 })
    s = gameReducer(s, { type: 'TAP', cellId: 'a', at: 1200 })
    const after = gameReducer(s, { type: 'TAP', cellId: 'a', at: 1300 })
    expect(after).toBe(s)
    expect(after.mistakes).toBe(0)
  })

  it('最后一个目标点对后进入 finished', () => {
    let s = gameReducer(createInitialState(), { type: 'START', plan: PLAN, at: T0 })
    s = gameReducer(s, { type: 'TAP', cellId: 'a', at: 1200 })
    s = gameReducer(s, { type: 'TAP', cellId: 'b', at: 1400 })
    s = gameReducer(s, { type: 'TAP', cellId: 'c', at: 1800 })
    expect(s.status).toBe('finished')
    expect(s.finishedAt).toBe(1800)
    expect(s.targetIndex).toBe(3)
  })

  it('结束后再点击被忽略', () => {
    let s = gameReducer(createInitialState(), { type: 'START', plan: PLAN, at: T0 })
    PLAN.targetOrder.forEach((id) => {
      s = gameReducer(s, { type: 'TAP', cellId: id, at: T0 + 100 })
    })
    const after = gameReducer(s, { type: 'TAP', cellId: 'a', at: T0 + 200 })
    expect(after).toBe(s)
  })

  it('不存在的格子 id 被忽略', () => {
    let s = gameReducer(createInitialState(), { type: 'START', plan: PLAN, at: T0 })
    const after = gameReducer(s, { type: 'TAP', cellId: 'zzz', at: 1200 })
    expect(after).toBe(s)
  })

  it('RESET 回到初始状态', () => {
    let s = gameReducer(createInitialState(), { type: 'START', plan: PLAN, at: T0 })
    s = gameReducer(s, { type: 'TAP', cellId: 'a', at: 1200 })
    s = gameReducer(s, { type: 'RESET' })
    expect(s).toEqual(createInitialState())
  })
})

describe('currentTarget', () => {
  it('返回当前目标格', () => {
    let s = gameReducer(createInitialState(), { type: 'START', plan: PLAN, at: T0 })
    expect(currentTarget(s)?.id).toBe('a')
    s = gameReducer(s, { type: 'TAP', cellId: 'a', at: 1200 })
    expect(currentTarget(s)?.id).toBe('b')
  })

  it('未开始或已结束时为 undefined', () => {
    expect(currentTarget(createInitialState())).toBeUndefined()
    let s = gameReducer(createInitialState(), { type: 'START', plan: PLAN, at: T0 })
    PLAN.targetOrder.forEach((id) => {
      s = gameReducer(s, { type: 'TAP', cellId: id, at: T0 + 100 })
    })
    expect(currentTarget(s)).toBeUndefined()
  })
})

describe('elapsedOf', () => {
  it('未完成时为 null', () => {
    const idle = createInitialState()
    expect(elapsedOf(idle)).toBeNull()
    let s = gameReducer(idle, { type: 'START', plan: PLAN, at: T0 })
    expect(elapsedOf(s)).toBeNull()
    s = gameReducer(s, { type: 'TAP', cellId: 'a', at: 1200 })
    expect(elapsedOf(s)).toBeNull()
  })

  it('完成时返回用时', () => {
    let s = gameReducer(createInitialState(), { type: 'START', plan: PLAN, at: T0 })
    PLAN.targetOrder.forEach((id) => {
      s = gameReducer(s, { type: 'TAP', cellId: id, at: T0 + 100 })
    })
    expect(elapsedOf(s)).toBe(100)
  })
})
