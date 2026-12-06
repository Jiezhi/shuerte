import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  DEFAULT_SETTINGS,
  loadRecords,
  loadSettings,
  recordKey,
  saveRecords,
  saveSettings,
} from './storage'

beforeEach(() => {
  window.localStorage.clear()
})

describe('storage（localStorage 可用）', () => {
  it('设置保存后可读回', () => {
    saveSettings({ voiceOn: false, sfxOn: true })
    expect(loadSettings()).toEqual({ voiceOn: false, sfxOn: true })
  })

  it('无数据时返回默认设置', () => {
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS)
  })

  it('纪录保存后可读回', () => {
    saveRecords({
      'numbers:num-4': {
        setId: 'numbers',
        levelId: 'num-4',
        stars: 3,
        elapsedMs: 8000,
        mistakes: 0,
        playedAt: 123,
      },
    })
    expect(loadRecords()['numbers:num-4']?.stars).toBe(3)
  })

  it('损坏的 JSON 返回默认值', () => {
    window.localStorage.setItem('shuerte:settings', '{broken json')
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS)
  })

  it('版本不匹配返回默认值', () => {
    window.localStorage.setItem(
      'shuerte:settings',
      JSON.stringify({ version: 99, data: { voiceOn: false, sfxOn: false } }),
    )
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS)
  })

  it('非版本化结构返回默认值', () => {
    window.localStorage.setItem('shuerte:settings', '{"voiceOn": false}')
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS)
  })

  it('版本匹配但设置形状非法时返回默认值', () => {
    window.localStorage.setItem(
      'shuerte:settings',
      JSON.stringify({ version: 1, data: { voiceOn: 'yes', sfxOn: true } }),
    )
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS)
  })

  it('版本匹配但纪录形状非法时返回空纪录', () => {
    window.localStorage.setItem(
      'shuerte:records',
      JSON.stringify({
        version: 1,
        data: { 'a:b': { stars: 'three', elapsedMs: 'fast' } },
      }),
    )
    expect(loadRecords()).toEqual({})
  })

  it('recordKey 用冒号连接', () => {
    expect(recordKey('letters', 'letter-9')).toBe('letters:letter-9')
  })
})

describe('storage（localStorage 不可用时内存降级）', () => {
  it('抛错的 localStorage 降级为内存存储且读写一致', async () => {
    const throwing = {
      setItem: vi.fn(() => {
        throw new Error('quota')
      }),
      getItem: vi.fn(() => {
        throw new Error('quota')
      }),
      removeItem: vi.fn(),
      clear: vi.fn(),
    }
    vi.stubGlobal('localStorage', throwing)
    try {
      vi.resetModules()
      const mod = await import('./storage')
      mod.saveSettings({ voiceOn: false, sfxOn: false })
      expect(mod.loadSettings()).toEqual({ voiceOn: false, sfxOn: false })

      mod.saveRecords({
        'a:b': {
          setId: 'a',
          levelId: 'b',
          stars: 2,
          elapsedMs: 1000,
          mistakes: 1,
          playedAt: 1,
        },
      })
      expect(mod.loadRecords()['a:b']?.stars).toBe(2)
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
