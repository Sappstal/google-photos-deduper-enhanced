import type { GpdMediaItem } from "../lib/types"

/**
 * Enhanced tie-breaker for default keep selection: prefer larger file size
 * when quality and pixel resolution are equal.
 */
export function compareEnhancedKeepPriority(
  a: GpdMediaItem,
  b: GpdMediaItem
): number {
  return (b.size ?? 0) - (a.size ?? 0)
}
