import type { GpdMediaItem } from "../lib/types"

export type EnhancedAppAction = {
  type: "MERGE_EXTENDED_MEDIA_INFO"
  infoMap: Record<string, Partial<GpdMediaItem>>
}

export function mergeExtendedMediaItems(
  mediaItems: Record<string, GpdMediaItem>,
  infoMap: Record<string, Partial<GpdMediaItem>>
): Record<string, GpdMediaItem> | null {
  let changed = false
  const nextMediaItems = { ...mediaItems }

  for (const [key, patch] of Object.entries(infoMap)) {
    const existing = nextMediaItems[key]
    if (!existing) continue
    changed = true
    nextMediaItems[key] = {
      ...existing,
      ...patch,
      fileName: patch.fileName || existing.fileName,
      locationName: patch.locationName || existing.locationName,
      coordinates: patch.coordinates || existing.coordinates,
      albums: patch.albums ?? existing.albums,
      extLoaded: true,
    }
  }

  return changed ? nextMediaItems : null
}
