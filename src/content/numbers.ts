import type { ContentItem, LevelDef } from '../types/game'

function makeItems(values: readonly string[]): readonly ContentItem[] {
  return values.map((v) => ({ id: v, display: v, speech: v }))
}

const ALL: readonly ContentItem[] = makeItems(
  Array.from({ length: 16 }, (_, i) => String(i + 1)),
)

export const numberLevels: readonly LevelDef[] = [
  { id: 'num-4', name: '数字 1-4', grid: 2, pool: ALL.slice(0, 4) },
  { id: 'num-9', name: '数字 1-9', grid: 3, pool: ALL.slice(0, 9) },
  { id: 'num-16', name: '数字 1-16', grid: 4, pool: ALL },
]
