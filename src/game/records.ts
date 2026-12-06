import type { RoundRecord } from '../types/game'

/** 新纪录判定：星数更高，或同星数下用时更短 */
export function isBetterRecord(
  existing: RoundRecord | undefined,
  next: RoundRecord,
): boolean {
  if (!existing) return true
  return (
    next.stars > existing.stars ||
    (next.stars === existing.stars && next.elapsedMs < existing.elapsedMs)
  )
}
