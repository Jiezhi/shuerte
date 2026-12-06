/** 每个格子的时间基线（毫秒）：格子数 × 3 秒 */
const MS_PER_CELL = 3000

export interface ScoreInput {
  readonly hits: number
  readonly mistakes: number
  readonly elapsedMs: number
  readonly cellCount: number
}

export function accuracyOf(hits: number, mistakes: number): number {
  const attempts = hits + mistakes
  if (attempts === 0) return 1
  return hits / attempts
}

export function starsFor(input: ScoreInput): 1 | 2 | 3 {
  const accuracy = accuracyOf(input.hits, input.mistakes)
  const baseline = input.cellCount * MS_PER_CELL
  if (accuracy >= 0.9 && input.elapsedMs <= baseline) return 3
  if (accuracy >= 0.7) return 2
  return 1
}
