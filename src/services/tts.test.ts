import { beforeEach, describe, expect, it, vi } from 'vitest'

class FakeUtterance {
  text: string
  lang = ''
  rate = 1
  volume = 1
  voice: SpeechSynthesisVoice | null = null
  onend: (() => void) | null = null
  onerror: (() => void) | null = null

  constructor(text: string) {
    this.text = text
  }
}

class FakeSynth {
  voices: SpeechSynthesisVoice[] = []
  spoken: FakeUtterance[] = []
  cancelCount = 0
  private listeners: (() => void)[] = []

  getVoices(): SpeechSynthesisVoice[] {
    return this.voices
  }

  speak(u: SpeechSynthesisUtterance): void {
    this.spoken.push(u as unknown as FakeUtterance)
  }

  cancel(): void {
    this.cancelCount += 1
  }

  addEventListener(_type: 'voiceschanged', fn: () => void): void {
    this.listeners.push(fn)
  }

  removeEventListener(_type: 'voiceschanged', fn: () => void): void {
    this.listeners = this.listeners.filter((l) => l !== fn)
  }

  emitVoicesChanged(): void {
    this.listeners.forEach((fn) => fn())
  }
}

function makeVoice(lang: string): SpeechSynthesisVoice {
  return {
    lang,
    name: `voice-${lang}`,
    default: true,
    localService: true,
    voiceURI: `voice-${lang}`,
  } as unknown as SpeechSynthesisVoice
}

async function loadModule() {
  vi.resetModules()
  return import('./tts')
}

describe('tts', () => {
  let fakeSynth: FakeSynth

  beforeEach(() => {
    vi.unstubAllGlobals()
    fakeSynth = new FakeSynth()
    vi.stubGlobal('speechSynthesis', fakeSynth)
    vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance)
  })

  it('无 speechSynthesis 环境下不可用且 speak 直接返回', async () => {
    vi.unstubAllGlobals()
    const { tts } = await loadModule()
    tts.init()
    expect(tts.isAvailable()).toBe(false)
    await expect(tts.speak('你好', 'zh-CN')).resolves.toBeUndefined()
  })

  it('初始化后按语言匹配声源', async () => {
    fakeSynth.voices = [makeVoice('zh-CN'), makeVoice('en-US')]
    const { tts } = await loadModule()
    tts.init()
    expect(tts.isAvailable()).toBe(true)
    expect(tts.hasVoiceFor('zh-CN')).toBe(true)
    expect(tts.hasVoiceFor('en-US')).toBe(true)
    expect(tts.hasVoiceFor('zh-CN')).toBe(true)
  })

  it('缺少目标语言声源时不可用', async () => {
    fakeSynth.voices = [makeVoice('en-US')]
    const { tts } = await loadModule()
    tts.init()
    expect(tts.hasVoiceFor('zh-CN')).toBe(false)
  })

  it('voiceschanged 事件后声源可用并通知监听者', async () => {
    const { tts } = await loadModule()
    tts.init()
    expect(tts.isAvailable()).toBe(false)

    const listener = vi.fn()
    tts.onAvailabilityChange(listener)

    fakeSynth.voices = [makeVoice('zh-CN')]
    fakeSynth.emitVoicesChanged()

    expect(tts.isAvailable()).toBe(true)
    expect(listener).toHaveBeenCalledWith(true)
  })

  it('speak 设置语言、语速并选择声源，结束时 resolve', async () => {
    const zhVoice = makeVoice('zh-CN')
    fakeSynth.voices = [zhVoice]
    const { tts } = await loadModule()
    tts.init()

    const promise = tts.speak('大', 'zh-CN')
    const spoken = fakeSynth.spoken[0]
    expect(spoken.text).toBe('大')
    expect(spoken.lang).toBe('zh-CN')
    expect(spoken.rate).toBeCloseTo(0.8)
    expect(spoken.voice).toBe(zhVoice)

    spoken.onend?.()
    await expect(promise).resolves.toBeUndefined()
  })

  it('speak 前取消旧播报', async () => {
    fakeSynth.voices = [makeVoice('zh-CN')]
    const { tts } = await loadModule()
    tts.init()
    const first = tts.speak('一', 'zh-CN')
    const second = tts.speak('二', 'zh-CN')
    expect(fakeSynth.cancelCount).toBeGreaterThanOrEqual(1)
    fakeSynth.spoken[0].onend?.()
    fakeSynth.spoken[1].onend?.()
    await Promise.all([first, second])
  })

  it('无匹配声源时 speak 静默返回且不调用合成器', async () => {
    const { tts } = await loadModule()
    tts.init()
    await expect(tts.speak('hello', 'en-US')).resolves.toBeUndefined()
    expect(fakeSynth.spoken).toHaveLength(0)
    expect(fakeSynth.cancelCount).toBe(0)
  })

  it('onerror 也 resolve 不悬挂', async () => {
    fakeSynth.voices = [makeVoice('zh-CN')]
    const { tts } = await loadModule()
    tts.init()
    const promise = tts.speak('大', 'zh-CN')
    fakeSynth.spoken[0].onerror?.()
    await expect(promise).resolves.toBeUndefined()
  })

  it('unlock 播放静音占位语音', async () => {
    fakeSynth.voices = [makeVoice('zh-CN')]
    const { tts } = await loadModule()
    const promise = tts.unlock()
    const spoken = fakeSynth.spoken[0]
    expect(spoken.volume).toBe(0)
    spoken.onend?.()
    await promise
  })
})
