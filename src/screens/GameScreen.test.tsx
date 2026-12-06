import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getSet } from '../content/sets'
import { GameScreen } from './GameScreen'
import gridStyles from '../components/Grid/grid.module.css'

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

const numbers = getSet('numbers')!

const baseProps = {
  set: numbers,
  level: numbers.levels[0],
  voiceOn: false,
  sfxOn: false,
  onExit: vi.fn(),
  onFinish: vi.fn(),
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('GameScreen', () => {
  it('渲染网格、提示条与进度', () => {
    render(<GameScreen {...baseProps} />)
    expect(screen.getByRole('button', { name: '退出游戏' })).toBeInTheDocument()
    expect(screen.getByTestId('prompt-target')).toHaveTextContent('1')
    expect(screen.getByText('0 / 4')).toBeInTheDocument()
  })

  it('按顺序点击推进进度，完成后回调 onFinish', async () => {
    const onFinish = vi.fn()
    render(<GameScreen {...baseProps} onFinish={onFinish} />)
    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: '1' }))
    expect(screen.getByText('1 / 4')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '2' }))
    await user.click(screen.getByRole('button', { name: '3' }))
    await user.click(screen.getByRole('button', { name: '4' }))

    expect(onFinish).toHaveBeenCalledTimes(1)
    const outcome = onFinish.mock.calls[0][0]
    expect(outcome).toMatchObject({
      setId: 'numbers',
      levelId: 'num-4',
      hits: 4,
      mistakes: 0,
    })
    expect(outcome.elapsedMs).toBeGreaterThanOrEqual(0)
  })

  it('点错格子短暂 wobble 后恢复', async () => {
    render(<GameScreen {...baseProps} />)
    await userEvent.click(screen.getByRole('button', { name: '2' }))
    const cell = screen.getByRole('button', { name: '2' })
    expect(cell).toHaveClass(gridStyles.wrong)

    await vi.waitFor(
      () => {
        expect(cell).not.toHaveClass(gridStyles.wrong)
      },
      { timeout: 1500, interval: 100 },
    )
  })

  it('目标模式语音可用时隐藏目标字', () => {
    const characters = getSet('characters')!
    render(
      <GameScreen
        set={characters}
        level={characters.levels[0]}
        voiceOn={true}
        sfxOn={false}
        onExit={() => {}}
        onFinish={() => {}}
      />,
    )
    expect(screen.getByTestId('prompt-target')).toHaveTextContent('?')
  })

  it('目标模式语音关闭时显示目标字兜底', () => {
    const characters = getSet('characters')!
    render(
      <GameScreen
        set={characters}
        level={characters.levels[0]}
        voiceOn={false}
        sfxOn={false}
        onExit={() => {}}
        onFinish={() => {}}
      />,
    )
    const shown = screen.getByTestId('prompt-target').textContent
    expect(shown).toMatch(/^[大小上下]$/)
    expect(shown).not.toBe('?')
  })

  it('退出需二次确认', async () => {
    const onExit = vi.fn()
    render(<GameScreen {...baseProps} onExit={onExit} />)
    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: '退出游戏' }))
    expect(onExit).not.toHaveBeenCalled()
    expect(
      screen.getByRole('button', { name: '再按一次退出游戏' }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '再按一次退出游戏' }))
    expect(onExit).toHaveBeenCalledTimes(1)
  })
})
