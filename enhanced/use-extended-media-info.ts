import { useEffect, useRef } from "react"
import type { DuplicateGroup, GpdMediaItem } from "../lib/types"

/**
 * Lazily requests extended metadata (real fileName, file size, storage quota,
 * quality, GPS location, albums) for visible duplicate groups.
 */
export function useExtendedMediaInfo(
  groups: DuplicateGroup[],
  visibleCount: number,
  mediaItems: Record<string, GpdMediaItem>,
  onRequestExtendedInfo?: (mediaKeys: string[]) => void
): void {
  const requestedExtKeysRef = useRef<Set<string>>(new Set())

  useEffect(() => {
    if (!onRequestExtendedInfo || groups.length === 0) return
    const visibleGroups = groups.slice(0, visibleCount + 15)
    const keysToFetch: string[] = []
    for (const g of visibleGroups) {
      for (const k of g.mediaKeys) {
        const item = mediaItems[k]
        if (item && !item.extLoaded && !requestedExtKeysRef.current.has(k)) {
          requestedExtKeysRef.current.add(k)
          keysToFetch.push(k)
        }
      }
    }
    if (keysToFetch.length > 0) {
      onRequestExtendedInfo(keysToFetch)
    }
  }, [groups, visibleCount, mediaItems, onRequestExtendedInfo])
}
