import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'

vi.mock('./services/tts', () => ({
  tts: {
    speak: vi.fn(async () => undefined),
    hasVoiceFor: vi.fn(() => true),
    unlock: vi.fn(async () => undefined),
    init: vi.fn(),
    isAvailable: vi.fn(() => true),
    onAvailabilityChange: vi.fn(() => () => undefined),
  },
}))

vi.mock('./services/sfx', () => ({
  sfx: { play: vi.fn(), setMuted: vi.fn() },
}))

beforeEach(() => {
  vi.clearAllMocks()
  window.localStorage.clear()
})

describe('App 集成流程', () => {
  it('首页 → 游戏 → 结算 → 回家', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: '数字 1-4' }))
    expect(screen.getByTestId('prompt-target')).toHaveTextContent('1')

    await user.click(screen.getByRole('button', { name: '1' }))
    await user.click(screen.getByRole('button', { name: '2' }))
    await user.click(screen.getByRole('button', { name: '3' }))
    await user.click(screen.getByRole('button', { name: '4' }))

    expect(screen.getByRole('img', { name: '3 颗星' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '回家' }))
    expect(
      screen.getByRole('button', { name: '数字 1-4' }),
    ).toBeInTheDocument()
  })

  it('长按门禁进入设置，开关持久化后返回', () => {
    vi.useFakeTimers()
    render(<App />)

    const gate = screen.getByRole('button', { name: '家长入口' })
    fireEvent.pointerDown(gate)
    act(() => {
      vi.advanceTimersByTime(3100)
    })
    fireEvent.pointerUp(gate)
    vi.useRealTimers()

    expect(screen.getByText('家长设置')).toBeInTheDocument()

    const voiceSwitch = screen.getByRole('switch', { name: '语音提示' })
    fireEvent.click(voiceSwitch)
    expect(screen.getByRole('switch', { name: '语音提示' })).toHaveAttribute(
      'aria-checked',
      'false',
    )

    const saved = JSON.parse(
      window.localStorage.getItem('shuerte:settings') ?? '{}',
    )
    expect(saved.data).toEqual({ voiceOn: false, sfxOn: true })

    fireEvent.click(screen.getByRole('button', { name: '返回' }))
    expect(screen.getByRole('button', { name: '数字 1-4' })).toBeInTheDocument()
  })
})
