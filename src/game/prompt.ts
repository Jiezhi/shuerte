import type { GameMode, SpeechLang } from '../types/game'

export interface PromptParts {
  /** 提示语，如"下一个是" */
  readonly cue: string
  /** 目标内容，与提示语之间留出停顿 */
  readonly answer: string
}

/** 语音提示拆成两段播报，中间留停顿，便于孩子听清目标 */
export function promptParts(
  mode: GameMode,
  lang: SpeechLang,
  speech: string,
): PromptParts {
  if (mode === 'target') {
    return lang === 'zh-CN'
      ? { cue: '请找到', answer: speech }
      : { cue: 'Find', answer: speech }
  }
  return lang === 'zh-CN'
    ? { cue: '下一个是', answer: speech }
    : { cue: 'Next is', answer: speech }
}
