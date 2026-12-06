import type { CellPlan, ContentSet, LevelDef, RoundPlan } from '../types/game'

export type Rng = () => number

/** Fisher-Yates 洗牌，返回新数组，不修改原数组 */
export function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const arr = [...items]
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1))
    const tmp = arr[i]
    arr[i] = arr[j]
    arr[j] = tmp
  }
  return arr
}

/**
 * 生成一局游戏的布局。
 * sequential 模式：内容取池的前 grid² 个，目标顺序为自然顺序，仅打乱位置。
 * target 模式：内容从池中随机抽取 grid² 个，目标顺序随机。
 */
export function buildRound(
  set: ContentSet,
  level: LevelDef,
  rng: Rng = Math.random,
): RoundPlan {
  const cellCount = level.grid * level.grid
  if (level.pool.length < cellCount) {
    throw new Error(
      `内容池不足：需要 ${cellCount} 个，池中只有 ${level.pool.length} 个`,
    )
  }

  const chosen =
    set.mode === 'sequential'
      ? level.pool.slice(0, cellCount)
      : shuffle(level.pool, rng).slice(0, cellCount)

  const placed = shuffle(chosen, rng)
  const cells: readonly CellPlan[] = placed.map((item) => ({
    id: item.id,
    item,
  }))

  const targetOrder =
    set.mode === 'sequential'
      ? chosen.map((item) => item.id)
      : shuffle(chosen, rng).map((item) => item.id)

  return { cells, targetOrder }
}
