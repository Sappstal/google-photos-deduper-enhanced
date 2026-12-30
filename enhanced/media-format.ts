import type { GpdMediaItem } from "../lib/types"

export function formatBytes(bytes?: number): string | null {
  if (bytes === undefined || bytes === null || !Number.isFinite(bytes) || bytes <= 0) return null
  if (bytes < 1024) return `${bytes} B`
  const kb = bytes / 1024
  if (kb < 1024) return `${kb.toFixed(1)} KB`
  const mb = kb / 1024
  if (mb < 1024) return `${mb.toFixed(2)} MB`
  return `${(mb / 1024).toFixed(2)} GB`
}

export function formatLocation(
  item: Pick<GpdMediaItem, "locationName" | "coordinates">
): string | null {
  if (item.locationName) return item.locationName
  if (item.coordinates && item.coordinates.length === 2) {
    return `${item.coordinates[0].toFixed(4)}, ${item.coordinates[1].toFixed(4)}`
  }
  return null
}

export interface StorageQuotaInfo {
  usesQuota: boolean
  quotaBytes: number | null
  quotaFormatted: string | null
  cardLabel: string
  viewerLabel: string
  tooltip: string
}

export function getStorageQuotaInfo(
  item: Pick<GpdMediaItem, "takesUpSpace" | "spaceTaken">
): StorageQuotaInfo | null {
  const hasFiniteSpace =
    typeof item.spaceTaken === "number" &&
    Number.isFinite(item.spaceTaken) &&
    item.spaceTaken >= 0

  let usesQuota: boolean
  if (item.takesUpSpace === true) {
    usesQuota = true
  } else if (item.takesUpSpace === false) {
    usesQuota = false
  } else if (item.takesUpSpace == null && hasFiniteSpace) {
    usesQuota = item.spaceTaken! > 0
  } else {
    return null
  }

  if (usesQuota) {
    const quotaBytes =
      hasFiniteSpace && item.spaceTaken! > 0 ? item.spaceTaken! : null
    const quotaFormatted = quotaBytes !== null ? formatBytes(quotaBytes) : null
    return {
      usesQuota: true,
      quotaBytes,
      quotaFormatted,
      cardLabel: quotaFormatted ? `Quota: ${quotaFormatted}` : "Uses quota",
      viewerLabel: quotaFormatted ? `Uses quota (${quotaFormatted})` : "Uses quota",
      tooltip: quotaFormatted
        ? `Counts toward Google account storage (${quotaFormatted})`
        : "Counts toward Google account storage",
    }
  }

  return {
    usesQuota: false,
    quotaBytes: 0,
    quotaFormatted: null,
    cardLabel: "No quota",
    viewerLabel: "No quota",
    tooltip: "Does not count toward Google account storage",
  }
}
