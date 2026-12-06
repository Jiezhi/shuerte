import type { ContentSet, LevelDef } from '../types/game'
import { numberLevels } from './numbers'
import { letterLevels, lowercaseLetterLevels } from './letters'
import { characterLevels } from './characters'

export const CONTENT_SETS: readonly ContentSet[] = [
  {
    id: 'numbers',
    name: '数字',
    icon: '🔢',
    colorVar: '--color-info',
    lang: 'zh-CN',
    mode: 'sequential',
    levels: numberLevels,
  },
  {
    id: 'letters',
    name: '字母',
    icon: '🔤',
    colorVar: '--color-success',
    lang: 'en-US',
    mode: 'sequential',
    levels: letterLevels,
  },
  {
    id: 'lowercase',
    name: '小写字母',
    icon: '🔡',
    colorVar: '--color-purple',
    lang: 'en-US',
    mode: 'sequential',
    levels: lowercaseLetterLevels,
  },
  {
    id: 'characters',
    name: '汉字',
    icon: '🈶',
    colorVar: '--color-primary',
    lang: 'zh-CN',
    mode: 'target',
    levels: characterLevels,
  },
]

export function getSet(setId: string): ContentSet | undefined {
  return CONTENT_SETS.find((s) => s.id === setId)
}

export interface SetLevelPair {
  readonly set: ContentSet
  readonly level: LevelDef
}

export function getLevel(setId: string, levelId: string): SetLevelPair | undefined {
  const set = getSet(setId)
  const level = set?.levels.find((l) => l.id === levelId)
  return set && level ? { set, level } : undefined
}
