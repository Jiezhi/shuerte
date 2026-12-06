import type { GameMode, SpeechLang } from '../types/game'

/** 语音播报文本 */
export function promptPhrase(
  mode: GameMode,
  lang: SpeechLang,
  speech: string,
): string {
  if (mode === 'target') {
    return lang === 'zh-CN' ? `请找到 ${speech}` : `Find ${speech}`
  }
  return lang === 'zh-CN' ? `下一个是 ${speech}` : `Next is ${speech}`
}
