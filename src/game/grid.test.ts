import { describe, expect, it } from 'vitest'
import { CONTENT_SETS, getSet } from '../content/sets'
import { buildRound, shuffle } from './grid'

/** mulberry32 确定性随机源 */
function seededRng(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

describe('shuffle', () => {
  it('返回新数组且不修改原数组', () => {
    const original = [1, 2, 3, 4, 5]
    const snapshot = [...original]
    const result = shuffle(original, seededRng(1))
    expect(original).toEqual(snapshot)
    expect(result).not.toBe(original)
    expect([...result].sort((a, b) => a - b)).toEqual(snapshot)
  })

  it('相同种子产生相同结果', () => {
    const items = ['a', 'b', 'c', 'd']
    expect(shuffle(items, seededRng(42))).toEqual(shuffle(items, seededRng(42)))
  })

  it('不同种子产生不同排列（弱断言）', () => {
    const items = Array.from({ length: 20 }, (_, i) => i)
    const runs = new Set(
      Array.from({ length: 10 }, (_, s) => shuffle(items, seededRng(s)).join(',')),
    )
    expect(runs.size).toBeGreaterThan(1)
  })
})

describe('buildRound', () => {
  const numbers = getSet('numbers')!
  const characters = getSet('characters')!

  it('顺序模式：内容为池前 N 个，目标顺序为自然顺序', () => {
    const level = numbers.levels[0] // grid 2, pool 1-4
    const plan = buildRound(numbers, level, seededRng(7))
    expect(plan.cells).toHaveLength(4)
    expect(plan.targetOrder).toEqual(['1', '2', '3', '4'])
    expect(plan.cells.map((c) => c.id).sort()).toEqual(['1', '2', '3', '4'])
  })

  it('顺序模式：打乱位置', () => {
    const level = numbers.levels[0]
    const plan = buildRound(numbers, level, seededRng(7))
    expect(plan.cells.map((c) => c.id)).not.toEqual(plan.targetOrder)
  })

  it('目标模式：随机抽取不重复内容，目标顺序为随机排列', () => {
    const level = characters.levels[1] // 天空气象 grid 2, pool 7
    const plan = buildRound(characters, level, seededRng(11))
    const ids = plan.cells.map((c) => c.id)
    expect(ids).toHaveLength(4)
    expect(new Set(ids).size).toBe(4)
    ids.forEach((id) => expect(level.pool.some((p) => p.id === id)).toBe(true))
    expect([...plan.targetOrder].sort()).toEqual([...ids].sort())
    expect(plan.targetOrder).not.toEqual(ids)
  })

  it('内容池不足时抛错', () => {
    const tiny = { ...characters.levels[0], grid: 4 as const }
    expect(() => buildRound(characters, tiny, seededRng(1))).toThrow(/内容池不足/)
  })

  it('默认使用 Math.random 时可正常运行', () => {
    const plan = buildRound(characters, characters.levels[5])
    expect(plan.cells).toHaveLength(9)
  })
})

describe('内容数据完整性', () => {
  it.each(CONTENT_SETS.map((s) => [s.id, s] as const))(
    '内容集 %s 的关卡与内容池合法',
    (_id, set) => {
      const levelIds = new Set<string>()
      set.levels.forEach((level) => {
        expect(levelIds.has(level.id)).toBe(false)
        levelIds.add(level.id)
        expect(level.pool.length).toBeGreaterThanOrEqual(level.grid * level.grid)
        const poolIds = new Set(level.pool.map((p) => p.id))
        expect(poolIds.size).toBe(level.pool.length)
        level.pool.forEach((item) => {
          expect(item.display.length).toBeGreaterThan(0)
          expect(item.speech.length).toBeGreaterThan(0)
        })
      })
    },
  )
})
