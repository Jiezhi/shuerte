import { useCallback, useEffect, useReducer } from 'react'
import type { ContentItem, ContentSet, LevelDef } from '../types/game'
import { sfx } from '../services/sfx'
import { tts } from '../services/tts'
import { buildRound } from './grid'
import { promptPhrase } from './prompt'
import { createInitialState, currentTarget, gameReducer } from './stateMachine'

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

  useEffect(() => {
    if (status !== 'playing' || !target || !voiceOn) return
    if (!tts.hasVoiceFor(set.lang)) return
    void tts.speak(promptPhrase(set.mode, set.lang, target.item.speech), set.lang)
  }, [target, status, voiceOn, set])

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
      void tts.speak(promptPhrase(set.mode, set.lang, item.speech), set.lang)
    },
    [set, voiceOn],
  )

  return { state, target, tap, speakItem, set, level }
}
