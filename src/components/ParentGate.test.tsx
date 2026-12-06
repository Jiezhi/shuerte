import { act, fireEvent, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ParentGate } from './ParentGate'

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('ParentGate', () => {
  it('长按 3 秒解锁', () => {
    const onUnlock = vi.fn()
    const { getByLabelText } = render(<ParentGate onUnlock={onUnlock} />)
    const gate = getByLabelText('家长入口')

    fireEvent.pointerDown(gate)
    expect(onUnlock).not.toHaveBeenCalled()

    act(() => {
      vi.advanceTimersByTime(3000)
    })
    expect(onUnlock).toHaveBeenCalledTimes(1)
  })

  it('提前松手取消', () => {
    const onUnlock = vi.fn()
    const { getByLabelText } = render(<ParentGate onUnlock={onUnlock} />)
    const gate = getByLabelText('家长入口')

    fireEvent.pointerDown(gate)
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    fireEvent.pointerUp(gate)
    act(() => {
      vi.advanceTimersByTime(4000)
    })
    expect(onUnlock).not.toHaveBeenCalled()
  })

  it('移出按钮区域取消', () => {
    const onUnlock = vi.fn()
    const { getByLabelText } = render(<ParentGate onUnlock={onUnlock} />)
    const gate = getByLabelText('家长入口')

    fireEvent.pointerDown(gate)
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    fireEvent.pointerLeave(gate)
    act(() => {
      vi.advanceTimersByTime(4000)
    })
    expect(onUnlock).not.toHaveBeenCalled()
  })

  it('未按时长不足不解锁', () => {
    const onUnlock = vi.fn()
    const { getByLabelText } = render(<ParentGate onUnlock={onUnlock} />)
    fireEvent.pointerDown(getByLabelText('家长入口'))
    act(() => {
      vi.advanceTimersByTime(2900)
    })
    expect(onUnlock).not.toHaveBeenCalled()
    act(() => {
      vi.advanceTimersByTime(200)
    })
    expect(onUnlock).toHaveBeenCalledTimes(1)
  })

  it('键盘按住 Enter 3 秒解锁', () => {
    const onUnlock = vi.fn()
    const { getByLabelText } = render(<ParentGate onUnlock={onUnlock} />)
    const gate = getByLabelText('家长入口')

    fireEvent.keyDown(gate, { key: 'Enter' })
    act(() => {
      vi.advanceTimersByTime(3000)
    })
    fireEvent.keyUp(gate, { key: 'Enter' })
    expect(onUnlock).toHaveBeenCalledTimes(1)
  })
})
