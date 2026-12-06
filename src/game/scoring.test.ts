import { describe, expect, it } from 'vitest'
import { accuracyOf, starsFor } from './scoring'

describe('accuracyOf', () => {
  it('无尝试时为 1', () => {
    expect(accuracyOf(0, 0)).toBe(1)
  })

  it('按尝试次数计算正确率', () => {
    expect(accuracyOf(9, 1)).toBeCloseTo(0.9)
    expect(accuracyOf(7, 3)).toBeCloseTo(0.7)
    expect(accuracyOf(5, 5)).toBeCloseTo(0.5)
  })
})

describe('starsFor', () => {
  it('正确率 ≥90% 且用时不超过基线得 3 星', () => {
    expect(starsFor({ hits: 9, mistakes: 1, elapsedMs: 27_000, cellCount: 9 })).toBe(3)
    expect(starsFor({ hits: 9, mistakes: 0, elapsedMs: 1, cellCount: 9 })).toBe(3)
  })

  it('正确率达标但超时只得 2 星', () => {
    expect(starsFor({ hits: 9, mistakes: 1, elapsedMs: 27_001, cellCount: 9 })).toBe(2)
  })

  it('正确率 70%-90% 得 2 星', () => {
    expect(starsFor({ hits: 7, mistakes: 3, elapsedMs: 1000, cellCount: 9 })).toBe(2)
  })

  it('正确率不足 70% 得 1 星', () => {
    expect(starsFor({ hits: 5, mistakes: 5, elapsedMs: 1000, cellCount: 9 })).toBe(1)
    expect(starsFor({ hits: 0, mistakes: 9, elapsedMs: 1000, cellCount: 9 })).toBe(1)
  })

  it('4×4 网格基线为 48 秒', () => {
    expect(starsFor({ hits: 16, mistakes: 0, elapsedMs: 48_000, cellCount: 16 })).toBe(3)
    expect(starsFor({ hits: 16, mistakes: 0, elapsedMs: 48_001, cellCount: 16 })).toBe(2)
  })
})
