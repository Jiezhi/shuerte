import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { RoundOutcome } from './GameScreen'
import { sfx } from '../services/sfx'
import { tts } from '../services/tts'
import { ResultsScreen } from './ResultsScreen'

vi.mock('../services/tts', () => ({
  tts: {
    speak: vi.fn(async () => undefined),
    hasVoiceFor: vi.fn(() => true),
    unlock: vi.fn(async () => undefined),
    init: vi.fn(),
    isAvailable: vi.fn(() => true),
    onAvailabilityChange: vi.fn(() => () => undefined),
  },
}))

vi.mock('../services/sfx', () => ({
  sfx: { play: vi.fn(), setMuted: vi.fn() },
}))

const outcome: RoundOutcome = {
  setId: 'numbers',
  levelId: 'num-4',
  hits: 4,
  mistakes: 0,
  elapsedMs: 8000,
}

const baseProps = {
  outcome,
  isBest: false,
  lang: 'zh-CN' as const,
  voiceOn: false,
  onReplay: vi.fn(),
  onHome: vi.fn(),
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('ResultsScreen', () => {
  it('渲染星级、用时与正确率，播放胜利音效', () => {
    render(<ResultsScreen {...baseProps} stars={3} />)
    expect(screen.getByRole('img', { name: '3 颗星' })).toBeInTheDocument()
    expect(screen.getByText('8.0 秒')).toBeInTheDocument()
    expect(screen.getByText('100%')).toBeInTheDocument()
    expect(screen.queryByText('🏆 新纪录！')).not.toBeInTheDocument()
    expect(sfx.play).toHaveBeenCalledWith('win')
  })

  it('开启语音时播报赞美', () => {
    render(<ResultsScreen {...baseProps} stars={3} voiceOn={true} />)
    expect(tts.speak).toHaveBeenCalledWith('太棒了！', 'zh-CN')
  })

  it('显示新纪录徽标，按钮触发回调', async () => {
    const onReplay = vi.fn()
    const onHome = vi.fn()
    render(
      <ResultsScreen {...baseProps} stars={1} isBest={true} onReplay={onReplay} onHome={onHome} />,
    )
    expect(screen.getByText('🏆 新纪录！')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: '再玩一次' }))
    await userEvent.click(screen.getByRole('button', { name: '回家' }))
    expect(onReplay).toHaveBeenCalledTimes(1)
    expect(onHome).toHaveBeenCalledTimes(1)
  })
})
