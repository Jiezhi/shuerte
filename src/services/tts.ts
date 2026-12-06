import type { SpeechLang } from '../types/game'

/** 儿童语速 */
const CHILD_RATE = 0.8

export type AvailabilityListener = (available: boolean) => void

interface TtsService {
  /** 惰性初始化，应在首次用户手势时调用 */
  init(): void
  /** iOS 需要一次真实手势触发合成器解锁；播放一个静音占位语音 */
  unlock(): Promise<void>
  speak(text: string, lang: SpeechLang): Promise<void>
  isAvailable(): boolean
  hasVoiceFor(lang: SpeechLang): boolean
  onAvailabilityChange(listener: AvailabilityListener): () => void
}

let synth: SpeechSynthesis | null = null
let voices: SpeechSynthesisVoice[] = []
let available = false
let voicesHookAttached = false
const listeners = new Set<AvailabilityListener>()

function getSynth(): SpeechSynthesis | null {
  if (typeof window === 'undefined') return null
  return window.speechSynthesis ?? null
}

function normalizeLang(lang: string): string {
  return lang.replace('_', '-').toLowerCase()
}

function pickVoice(lang: SpeechLang): SpeechSynthesisVoice | undefined {
  const target = normalizeLang(lang)
  return (
    voices.find((v) => normalizeLang(v.lang) === target) ??
    voices.find((v) => normalizeLang(v.lang).startsWith(target.split('-')[0]))
  )
}

function refreshVoices(): void {
  if (!synth) return
  try {
    voices = synth.getVoices() ?? []
  } catch {
    voices = []
  }
  const now = voices.length > 0
  if (now !== available) {
    available = now
    listeners.forEach((fn) => fn(now))
  }
}

function attachVoicesChanged(): void {
  if (!synth || voicesHookAttached) return
  // Chrome 等浏览器语音列表异步加载，需监听 voiceschanged 刷新
  try {
    synth.addEventListener('voiceschanged', refreshVoices)
    voicesHookAttached = true
  } catch {
    // 部分实现不支持事件，忽略；speak 前会再次刷新
  }
}

function init(): void {
  if (synth) return
  synth = getSynth()
  if (!synth) {
    available = false
    return
  }
  refreshVoices()
  attachVoicesChanged()
}

function isAvailable(): boolean {
  return available
}

function hasVoiceFor(lang: SpeechLang): boolean {
  return synth !== null && pickVoice(lang) !== undefined
}

function speak(text: string, lang: SpeechLang): Promise<void> {
  const s = synth
  if (!s) return Promise.resolve()
  refreshVoices()
  if (!hasVoiceFor(lang)) return Promise.resolve()

  // 新播报优先：取消未完成的旧播报，避免提示堆积
  try {
    s.cancel()
  } catch {
    // 忽略取消失败
  }

  return new Promise((resolve) => {
    let settled = false
    const done = () => {
      if (!settled) {
        settled = true
        resolve()
      }
    }
    try {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = lang
      utterance.rate = CHILD_RATE
      const voice = pickVoice(lang)
      if (voice) utterance.voice = voice
      utterance.onend = done
      utterance.onerror = done
      s.speak(utterance)
    } catch {
      done()
    }
  })
}

/** iOS Safari 需在真实手势中先播放一次语音才能解锁合成器 */
function unlock(): Promise<void> {
  init()
  const s = synth
  if (!s) return Promise.resolve()
  return new Promise((resolve) => {
    let settled = false
    const done = () => {
      if (!settled) {
        settled = true
        resolve()
      }
    }
    try {
      const utterance = new SpeechSynthesisUtterance(' ')
      utterance.volume = 0
      utterance.onend = done
      utterance.onerror = done
      s.speak(utterance)
    } catch {
      done()
    }
  })
}

function onAvailabilityChange(listener: AvailabilityListener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const tts: TtsService = {
  init,
  unlock,
  speak,
  isAvailable,
  hasVoiceFor,
  onAvailabilityChange,
}
