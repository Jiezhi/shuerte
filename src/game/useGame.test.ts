import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getSet } from '../content/sets'
import { sfx } from '../services/sfx'
import { tts } from '../services/tts'
import { useGame } from './useGame'

vi.mock('../services/tts', () => ({
  tts: {
    speak: vi.fn(),
    hasVoiceFor: vi.fn(() => true),
    init: vi.fn(),
    unlock: vi.fn(async () => undefined),
    isAvailable: vi.fn(() => true),
    onAvailabilityChange: vi.fn(() => () => undefined),
  },
}))

vi.mock('../services/sfx', () => ({
  sfx: { play: vi.fn(), setMuted: vi.fn() },
}))

const characters = getSet('characters')!
const numbers = getSet('numbers')!

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(tts.hasVoiceFor).mockReturnValue(true)
})

describe('useGame', () => {
  it('开局进入 playing，生成网格并分段播报第一个目标', async () => {
    const { result } = renderHook(() =>
      useGame(
        { set: characters, level: characters.levels[0] },
        { voiceOn: true, sfxOn: true },
      ),
    )
    expect(result.current.state.status).toBe('playing')
    expect(result.current.state.cells).toHaveLength(4)
    expect(result.current.target).toBeDefined()
    expect(tts.speak).toHaveBeenNthCalledWith(1, '请找到', 'zh-CN')
    await vi.waitFor(() => {
      expect(tts.speak).toHaveBeenNthCalledWith(
        2,
        expect.stringMatching(/^[大小上下]$/),
        'zh-CN',
      )
    })
  })

  it('顺序模式分段播报：提示语与目标之间有停顿', async () => {
    renderHook(() =>
      useGame(
        { set: numbers, level: numbers.levels[0] },
        { voiceOn: true, sfxOn: true },
      ),
    )
    expect(tts.speak).toHaveBeenNthCalledWith(1, '下一个是', 'zh-CN')
    await vi.waitFor(() => {
      expect(tts.speak).toHaveBeenNthCalledWith(2, '1', 'zh-CN')
    })
  })

  it('点对目标计入命中并播放正确音效', () => {
    const { result } = renderHook(() =>
      useGame(
        { set: characters, level: characters.levels[0] },
        { voiceOn: false, sfxOn: true },
      ),
    )
    const targetId = result.current.target!.id
    act(() => result.current.tap(targetId))
    expect(result.current.state.hits).toBe(1)
    expect(result.current.state.targetIndex).toBe(1)
    expect(sfx.play).toHaveBeenCalledWith('correct')
  })

  it('点错计入 mistakes 并播放错误音效', () => {
    const { result } = renderHook(() =>
      useGame(
        { set: characters, level: characters.levels[0] },
        { voiceOn: false, sfxOn: true },
      ),
    )
    const targetId = result.current.target!.id
    const wrongCell = result.current.state.cells.find((c) => c.id !== targetId)!
    act(() => result.current.tap(wrongCell.id))
    expect(result.current.state.mistakes).toBe(1)
    expect(result.current.state.lastError?.cellId).toBe(wrongCell.id)
    expect(sfx.play).toHaveBeenCalledWith('wrong')
  })

  it('voiceOn=false 时不播报', () => {
    renderHook(() =>
      useGame(
        { set: numbers, level: numbers.levels[0] },
        { voiceOn: false, sfxOn: true },
      ),
    )
    expect(tts.speak).not.toHaveBeenCalled()
  })

  it('无匹配声源时不播报', () => {
    vi.mocked(tts.hasVoiceFor).mockReturnValue(false)
    renderHook(() =>
      useGame(
        { set: numbers, level: numbers.levels[0] },
        { voiceOn: true, sfxOn: true },
      ),
    )
    expect(tts.speak).not.toHaveBeenCalled()
  })

  it('完成全部目标后进入 finished', () => {
    const { result } = renderHook(() =>
      useGame(
        { set: numbers, level: numbers.levels[0] },
        { voiceOn: false, sfxOn: false },
      ),
    )
    const order = result.current.state.targetOrder
    order.forEach((id) => {
      act(() => result.current.tap(id))
    })
    expect(result.current.state.status).toBe('finished')
    expect(result.current.target).toBeUndefined()
    expect(result.current.state.finishedAt).not.toBeNull()
  })

  it('speakItem 分段播报指定内容', async () => {
    const { result } = renderHook(() =>
      useGame(
        { set: numbers, level: numbers.levels[0] },
        { voiceOn: true, sfxOn: true },
      ),
    )
    act(() => result.current.speakItem({ id: '5', display: '5', speech: '5' }))
    await vi.waitFor(() => {
      expect(tts.speak).toHaveBeenCalledWith('5', 'zh-CN')
    })
  })
})
