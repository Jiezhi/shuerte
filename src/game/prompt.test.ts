import { describe, expect, it } from 'vitest'
import { promptPhrase } from './prompt'

describe('promptPhrase', () => {
  it('汉字目标模式', () => {
    expect(promptPhrase('target', 'zh-CN', '大')).toBe('请找到 大')
  })

  it('英文目标模式', () => {
    expect(promptPhrase('target', 'en-US', 'cat')).toBe('Find cat')
  })

  it('数字顺序模式', () => {
    expect(promptPhrase('sequential', 'zh-CN', '5')).toBe('下一个是 5')
  })

  it('字母顺序模式', () => {
    expect(promptPhrase('sequential', 'en-US', 'A')).toBe('Next is A')
  })
})
