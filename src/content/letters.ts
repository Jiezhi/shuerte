import type { ContentItem, LevelDef } from '../types/game'

function makeItems(values: readonly string[]): readonly ContentItem[] {
  return values.map((v) => ({ id: v, display: v, speech: v }))
}

const ALL: readonly ContentItem[] = makeItems(
  Array.from({ length: 16 }, (_, i) => String.fromCharCode(65 + i)),
)

export const letterLevels: readonly LevelDef[] = [
  { id: 'letter-4', name: '字母 A-D', grid: 2, pool: ALL.slice(0, 4) },
  { id: 'letter-9', name: '字母 A-I', grid: 3, pool: ALL.slice(0, 9) },
  { id: 'letter-16', name: '字母 A-P', grid: 4, pool: ALL },
]
