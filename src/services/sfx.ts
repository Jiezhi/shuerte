export type SfxName = 'correct' | 'wrong' | 'win'

interface SfxService {
  play(name: SfxName): void
  setMuted(muted: boolean): void
}

interface AudioCtor {
  new (): AudioContext
}

let ctx: AudioContext | null = null
let muted = false

function getAudioCtor(): AudioCtor | null {
  if (typeof window === 'undefined') return null
  const standard = window.AudioContext
  if (standard) return standard
  const legacy = (
    window as unknown as { webkitAudioContext?: AudioCtor }
  ).webkitAudioContext
  return legacy ?? null
}

function getCtx(): AudioContext | null {
  if (ctx) return ctx
  const Ctor = getAudioCtor()
  if (!Ctor) return null
  try {
    ctx = new Ctor()
  } catch {
    ctx = null
  }
  return ctx
}

interface NoteSpec {
  readonly freq: number
  readonly offset: number
  readonly duration: number
  readonly gain: number
}

const SFX_PATTERNS: Readonly<Record<SfxName, readonly NoteSpec[]>> = {
  correct: [
    { freq: 660, offset: 0, duration: 0.09, gain: 0.18 },
    { freq: 880, offset: 0.09, duration: 0.12, gain: 0.18 },
  ],
  wrong: [{ freq: 200, offset: 0, duration: 0.18, gain: 0.12 }],
  win: [
    { freq: 523, offset: 0, duration: 0.12, gain: 0.16 },
    { freq: 659, offset: 0.1, duration: 0.12, gain: 0.16 },
    { freq: 784, offset: 0.2, duration: 0.12, gain: 0.16 },
    { freq: 1047, offset: 0.3, duration: 0.22, gain: 0.18 },
  ],
}

function playNote(audio: AudioContext, spec: NoteSpec, startAt: number): void {
  const osc = audio.createOscillator()
  const gain = audio.createGain()
  osc.type = 'sine'
  osc.frequency.value = spec.freq
  const noteStart = startAt + spec.offset
  gain.gain.setValueAtTime(spec.gain, noteStart)
  gain.gain.exponentialRampToValueAtTime(0.001, noteStart + spec.duration)
  osc.connect(gain)
  gain.connect(audio.destination)
  osc.start(noteStart)
  osc.stop(noteStart + spec.duration)
}

function play(name: SfxName): void {
  if (muted) return
  const audio = getCtx()
  if (!audio) return
  if (audio.state === 'suspended') {
    void audio.resume().catch(() => undefined)
  }
  const startAt = audio.currentTime
  try {
    SFX_PATTERNS[name].forEach((spec) => playNote(audio, spec, startAt))
  } catch {
    // 音频播放失败不影响游戏
  }
}

function setMuted(value: boolean): void {
  muted = value
}

export const sfx: SfxService = { play, setMuted }
