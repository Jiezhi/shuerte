import { beforeEach, describe, expect, it, vi } from 'vitest'

class FakeAudioParam {
  value = 0
  setValueAtTime = vi.fn()
  exponentialRampToValueAtTime = vi.fn()
  linearRampToValueAtTime = vi.fn()
}

class FakeOscillator {
  type = 'sine'
  frequency = new FakeAudioParam()
  connect = vi.fn()
  start = vi.fn()
  stop = vi.fn()
}

class FakeGain {
  gain = new FakeAudioParam()
  connect = vi.fn()
}

class FakeAudioContext {
  state = 'running'
  currentTime = 0
  destination = { fake: true }
  resume = vi.fn(async () => undefined)
  createOscillator = vi.fn(() => new FakeOscillator())
  createGain = vi.fn(() => new FakeGain())
}

async function loadModule() {
  vi.resetModules()
  return import('./sfx')
}

type FakeAudioCtor = ReturnType<typeof vi.fn<() => FakeAudioContext>>

describe('sfx', () => {
  let audioCtor: FakeAudioCtor

  beforeEach(() => {
    vi.unstubAllGlobals()
    audioCtor = vi.fn((): FakeAudioContext => new FakeAudioContext())
    vi.stubGlobal('AudioContext', audioCtor)
  })

  it('静音时不创建 AudioContext', async () => {
    const { sfx } = await loadModule()
    sfx.setMuted(true)
    sfx.play('correct')
    expect(audioCtor).not.toHaveBeenCalled()
  })

  it('播放 correct 时创建振荡器并连接输出', async () => {
    const { sfx } = await loadModule()
    sfx.play('correct')
    expect(audioCtor).toHaveBeenCalledTimes(1)
    const ctx = audioCtor.mock.results[0].value as FakeAudioContext
    expect(ctx.createOscillator).toHaveBeenCalledTimes(2)
    expect(ctx.createGain).toHaveBeenCalledTimes(2)
    const osc = ctx.createOscillator.mock.results[0].value as FakeOscillator
    const gain = ctx.createGain.mock.results[0].value as FakeGain
    expect(osc.frequency.value).toBe(660)
    expect(osc.connect).toHaveBeenCalledWith(gain)
    expect(gain.connect).toHaveBeenCalledWith(ctx.destination)
    expect(osc.start).toHaveBeenCalled()
    expect(osc.stop).toHaveBeenCalled()
  })

  it('重复播放复用同一个 AudioContext', async () => {
    const { sfx } = await loadModule()
    sfx.play('correct')
    sfx.play('win')
    expect(audioCtor).toHaveBeenCalledTimes(1)
  })

  it('win 是四音琶音', async () => {
    const { sfx } = await loadModule()
    sfx.play('win')
    const ctx = audioCtor.mock.results[0].value as FakeAudioContext
    expect(ctx.createOscillator).toHaveBeenCalledTimes(4)
  })

  it('无 AudioContext 时不抛错', async () => {
    vi.unstubAllGlobals()
    const { sfx } = await loadModule()
    expect(() => sfx.play('correct')).not.toThrow()
  })

  it('AudioContext 处于 suspended 时先 resume', async () => {
    class SuspendedCtx extends FakeAudioContext {
      state = 'suspended'
    }
    audioCtor = vi.fn((): FakeAudioContext => new SuspendedCtx())
    vi.stubGlobal('AudioContext', audioCtor)
    const { sfx } = await loadModule()
    sfx.play('wrong')
    const ctx = audioCtor.mock.results[0].value as SuspendedCtx
    expect(ctx.resume).toHaveBeenCalled()
  })

  it('仅存在 webkitAudioContext 时可用（旧 Safari）', async () => {
    vi.unstubAllGlobals()
    vi.stubGlobal('AudioContext', undefined)
    vi.stubGlobal('webkitAudioContext', audioCtor)
    const { sfx } = await loadModule()
    sfx.play('correct')
    expect(audioCtor).toHaveBeenCalledTimes(1)
  })
})
