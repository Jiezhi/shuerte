import { describe, expect, it } from 'vitest'
import { promptParts } from './prompt'

describe('promptParts', () => {
  it('汉字目标模式拆为提示语与目标', () => {
    expect(promptParts('target', 'zh-CN', '大')).toEqual({ cue: '请找到', answer: '大' })
  })

  it('英文目标模式', () => {
    expect(promptParts('target', 'en-US', 'cat')).toEqual({ cue: 'Find', answer: 'cat' })
  })

  it('数字顺序模式', () => {
    expect(promptParts('sequential', 'zh-CN', '5')).toEqual({ cue: '下一个是', answer: '5' })
  })

  it('字母顺序模式', () => {
    expect(promptParts('sequential', 'en-US', 'A')).toEqual({ cue: 'Next is', answer: 'A' })
  })
})
