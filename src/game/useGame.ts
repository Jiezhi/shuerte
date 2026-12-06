import { useCallback, useEffect, useRef, useReducer } from 'react'
import type { ContentItem, ContentSet, LevelDef } from '../types/game'
import { sfx } from '../services/sfx'
import { tts } from '../services/tts'
import { buildRound } from './grid'
import { promptParts } from './prompt'
import { createInitialState, currentTarget, gameReducer } from './stateMachine'

/** 提示语与目标之间的停顿时长 */
const PROMPT_PAUSE_MS = 400

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export interface GameConfig {
  readonly set: ContentSet
  readonly level: LevelDef
}

export interface GameOptions {
  readonly voiceOn: boolean
  readonly sfxOn: boolean
}

export function useGame(config: GameConfig, options: GameOptions) {
  const { set, level } = config
  const { voiceOn, sfxOn } = options

  const [state, dispatch] = useReducer(
    gameReducer,
    undefined,
    createInitialState,
  )

  useEffect(() => {
    dispatch({ type: 'START', plan: buildRound(set, level), at: Date.now() })
  }, [set, level])

  const target = currentTarget(state)
  const status = state.status

  // 播报代次计数：任何新播报（目标变化或手动重听）都会使旧的延迟链失效
  const speakEpochRef = useRef(0)

  const speakWithPause = useCallback(
    (speech: string) => {
      const epoch = ++speakEpochRef.current
      void (async () => {
        const { cue, answer } = promptParts(set.mode, set.lang, speech)
        await tts.speak(cue, set.lang)
        if (speakEpochRef.current !== epoch) return
        await delay(PROMPT_PAUSE_MS)
        if (speakEpochRef.current !== epoch) return
        await tts.speak(answer, set.lang)
      })()
    },
    [set],
  )

  useEffect(() => {
    if (status !== 'playing' || !target || !voiceOn) return
    if (!tts.hasVoiceFor(set.lang)) return
    speakWithPause(target.item.speech)
    return () => {
      speakEpochRef.current += 1
    }
  }, [target, status, voiceOn, set, speakWithPause])

  useEffect(() => {
    if (state.hits > 0 && sfxOn) sfx.play('correct')
  }, [state.hits, sfxOn])

  useEffect(() => {
    if (state.mistakes > 0 && sfxOn) sfx.play('wrong')
  }, [state.mistakes, sfxOn])

  const tap = useCallback((cellId: string) => {
    dispatch({ type: 'TAP', cellId, at: Date.now() })
  }, [])

  const speakItem = useCallback(
    (item: ContentItem) => {
      if (!voiceOn || !tts.hasVoiceFor(set.lang)) return
      speakWithPause(item.speech)
    },
    [set, voiceOn, speakWithPause],
  )

  return { state, target, tap, speakItem, set, level }
}
