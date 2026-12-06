import { describe, expect, it } from 'vitest'
import { CONTENT_SETS, getLevel, getSet } from './sets'

describe('内容集注册表', () => {
  it('包含数字、字母、小写字母、汉字四个内容集', () => {
    expect(CONTENT_SETS.map((s) => s.id)).toEqual([
      'numbers',
      'letters',
      'lowercase',
      'characters',
    ])
  })

  it('小写字母集为英文顺序模式，含三档难度', () => {
    const set = getSet('lowercase')
    expect(set?.lang).toBe('en-US')
    expect(set?.mode).toBe('sequential')
    expect(set?.levels).toHaveLength(3)
    expect(getLevel('lowercase', 'lower-9')?.level.pool.map((p) => p.display)).toEqual([
      'a',
      'b',
      'c',
      'd',
      'e',
      'f',
      'g',
      'h',
      'i',
    ])
  })

  it('小写字母与大写字母字形互不相同', () => {
    const upper = getSet('letters')!.levels[0].pool.map((p) => p.display)
    const lower = getSet('lowercase')!.levels[0].pool.map((p) => p.display)
    lower.forEach((c) => {
      expect(upper).not.toContain(c)
    })
  })

  it('getLevel 对未知 id 返回 undefined', () => {
    expect(getLevel('nope', 'x')).toBeUndefined()
    expect(getLevel('numbers', 'nope')).toBeUndefined()
  })
})
