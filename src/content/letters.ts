import type { ContentItem, LevelDef } from '../types/game'

function makeItems(values: readonly string[]): readonly ContentItem[] {
  return values.map((v) => ({ id: v, display: v, speech: v }))
}

function letterChars(offset: number): readonly string[] {
  return Array.from({ length: 16 }, (_, i) => String.fromCharCode(offset + i))
}

const UPPER = makeItems(letterChars(65))
const LOWER = makeItems(letterChars(97))

export const letterLevels: readonly LevelDef[] = [
  { id: 'letter-4', name: '字母 A-D', grid: 2, pool: UPPER.slice(0, 4) },
  { id: 'letter-9', name: '字母 A-I', grid: 3, pool: UPPER.slice(0, 9) },
  { id: 'letter-16', name: '字母 A-P', grid: 4, pool: UPPER },
]

export const lowercaseLetterLevels: readonly LevelDef[] = [
  { id: 'lower-4', name: '小写 a-d', grid: 2, pool: LOWER.slice(0, 4) },
  { id: 'lower-9', name: '小写 a-i', grid: 3, pool: LOWER.slice(0, 9) },
  { id: 'lower-16', name: '小写 a-p', grid: 4, pool: LOWER },
]
