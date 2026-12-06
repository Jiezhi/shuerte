import { render, screen, fireEvent } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { tts } from '../services/tts'
import { SettingsScreen } from './SettingsScreen'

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

const baseProps = {
  settings: { voiceOn: true, sfxOn: true },
  onUpdate: vi.fn(),
  recordsCount: 3,
  onClearRecords: vi.fn(),
  onBack: vi.fn(),
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(tts.isAvailable).mockReturnValue(true)
})

describe('SettingsScreen', () => {
  it('渲染开关与纪录信息', () => {
    render(<SettingsScreen {...baseProps} />)
    expect(screen.getByRole('switch', { name: '语音提示' })).toHaveAttribute(
      'aria-checked',
      'true',
    )
    expect(screen.getByRole('switch', { name: '音效' })).toHaveAttribute(
      'aria-checked',
      'true',
    )
    expect(screen.getByText('已保存 3 项最佳纪录')).toBeInTheDocument()
  })

  it('切换语音开关回调 onUpdate', () => {
    render(<SettingsScreen {...baseProps} />)
    fireEvent.click(screen.getByRole('switch', { name: '语音提示' }))
    expect(baseProps.onUpdate).toHaveBeenCalledWith({ voiceOn: false })
  })

  it('切换音效开关回调 onUpdate', () => {
    render(<SettingsScreen {...baseProps} />)
    fireEvent.click(screen.getByRole('switch', { name: '音效' }))
    expect(baseProps.onUpdate).toHaveBeenCalledWith({ sfxOn: false })
  })

  it('中文声源不可用时显示降级提示', () => {
    vi.mocked(tts.hasVoiceFor).mockReturnValue(false)
    render(<SettingsScreen {...baseProps} />)
    expect(screen.getByRole('status')).toHaveTextContent('未检测到中文语音')
  })

  it('清除纪录回调 onClearRecords，返回回调 onBack', () => {
    render(<SettingsScreen {...baseProps} />)
    fireEvent.click(screen.getByRole('button', { name: '清除所有纪录' }))
    expect(baseProps.onClearRecords).toHaveBeenCalledTimes(1)
    fireEvent.click(screen.getByRole('button', { name: '返回' }))
    expect(baseProps.onBack).toHaveBeenCalledTimes(1)
  })
})
