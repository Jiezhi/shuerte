import { describe, expect, it } from 'vitest'
import type { RoundRecord } from '../types/game'
import { isBetterRecord } from './records'

function makeRecord(stars: 1 | 2 | 3, elapsedMs: number): RoundRecord {
  return {
    setId: 'numbers',
    levelId: 'num-4',
    stars,
    elapsedMs,
    mistakes: 0,
    playedAt: 1,
  }
}

describe('isBetterRecord', () => {
  it('无旧纪录时为新纪录', () => {
    expect(isBetterRecord(undefined, makeRecord(1, 9999))).toBe(true)
  })

  it('星数更高为新纪录', () => {
    expect(isBetterRecord(makeRecord(2, 100), makeRecord(3, 5000))).toBe(true)
  })

  it('同星数更快为新纪录', () => {
    expect(isBetterRecord(makeRecord(3, 5000), makeRecord(3, 4000))).toBe(true)
  })

  it('同星数更慢不是新纪录', () => {
    expect(isBetterRecord(makeRecord(3, 3000), makeRecord(3, 4000))).toBe(false)
  })

  it('星数更低不是新纪录', () => {
    expect(isBetterRecord(makeRecord(3, 5000), makeRecord(2, 100))).toBe(false)
  })
})
