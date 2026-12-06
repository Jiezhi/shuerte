import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { loadRecords } from '../services/storage'
import { useRecords } from './useRecords'

function makeRecord(
  stars: 1 | 2 | 3,
  elapsedMs: number,
): Parameters<ReturnType<typeof useRecords>['addRecord']>[0] {
  return {
    setId: 'numbers',
    levelId: 'num-4',
    stars,
    elapsedMs,
    mistakes: 0,
    playedAt: 1,
  }
}

beforeEach(() => {
  window.localStorage.clear()
})

describe('useRecords', () => {
  it('添加新纪录并持久化', () => {
    const { result } = renderHook(() => useRecords())
    act(() => result.current.addRecord(makeRecord(2, 10_000)))
    expect(result.current.records['numbers:num-4']?.stars).toBe(2)
    expect(loadRecords()['numbers:num-4']?.stars).toBe(2)
  })

  it('更好的纪录会替换旧纪录（星数更高）', () => {
    const { result } = renderHook(() => useRecords())
    act(() => result.current.addRecord(makeRecord(2, 5_000)))
    act(() => result.current.addRecord(makeRecord(3, 20_000)))
    expect(result.current.records['numbers:num-4']?.stars).toBe(3)
    expect(result.current.records['numbers:num-4']?.elapsedMs).toBe(20_000)
  })

  it('同星数更快用时替换', () => {
    const { result } = renderHook(() => useRecords())
    act(() => result.current.addRecord(makeRecord(3, 20_000)))
    act(() => result.current.addRecord(makeRecord(3, 10_000)))
    expect(result.current.records['numbers:num-4']?.elapsedMs).toBe(10_000)
  })

  it('更差的纪录不覆盖', () => {
    const { result } = renderHook(() => useRecords())
    act(() => result.current.addRecord(makeRecord(3, 10_000)))
    act(() => result.current.addRecord(makeRecord(1, 999)))
    expect(result.current.records['numbers:num-4']?.stars).toBe(3)
    expect(result.current.records['numbers:num-4']?.elapsedMs).toBe(10_000)
  })

  it('clearAll 清空纪录', () => {
    const { result } = renderHook(() => useRecords())
    act(() => result.current.addRecord(makeRecord(1, 1)))
    act(() => result.current.clearAll())
    expect(result.current.records).toEqual({})
    expect(loadRecords()).toEqual({})
  })
})
