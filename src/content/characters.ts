import type { ContentItem, LevelDef } from '../types/game'

function makeItems(text: string): readonly ContentItem[] {
  return Array.from(text).map((c) => ({ id: c, display: c, speech: c }))
}

const POSITION = makeItems('大小上下')
const SKY = makeItems('日月天云电风雨')
const EARTH = makeItems('山水火木土')
const BODY = makeItems('人口手足')
const CREATURES = makeItems('花鸟虫鱼')

const ALL: readonly ContentItem[] = [
  ...POSITION,
  ...SKY,
  ...EARTH,
  ...BODY,
  ...CREATURES,
]

export const characterLevels: readonly LevelDef[] = [
  { id: 'char-position', name: '大小上下', grid: 2, pool: POSITION },
  { id: 'char-sky', name: '天空气象', grid: 2, pool: SKY },
  { id: 'char-earth', name: '大地山水', grid: 2, pool: EARTH },
  { id: 'char-body', name: '我的身体', grid: 2, pool: BODY },
  { id: 'char-creatures', name: '花鸟虫鱼', grid: 2, pool: CREATURES },
  { id: 'char-mix-9', name: '汉字混合 3×3', grid: 3, pool: ALL },
  { id: 'char-mix-16', name: '汉字混合 4×4', grid: 4, pool: ALL },
]
