import { describe, it, expect } from "vitest"
import { mergeExtendedMediaItems } from "../../enhanced/extended-media-reducer"
import { compareEnhancedKeepPriority } from "../../enhanced/keep-priority"
import type { GpdMediaItem } from "../../lib/types"

function makeItem(
  mediaKey: string,
  overrides: Partial<GpdMediaItem> = {}
): GpdMediaItem {
  return {
    mediaKey,
    dedupKey: `dk-${mediaKey}`,
    thumb: `https://example.com/${mediaKey}`,
    timestamp: 0,
    creationTimestamp: 0,
    isOwned: true,
    fileName: `${mediaKey}.jpg`,
    ...overrides,
  }
}

describe("mergeExtendedMediaItems", () => {
  it("merges extended metadata and sets extLoaded=true", () => {
    const items = {
      a: makeItem("a", { fileName: "old.jpg", locationName: "Madrid" }),
    }
    const next = mergeExtendedMediaItems(items, {
      a: {
        size: 2048,
        spaceTaken: 2048,
        takesUpSpace: true,
        albums: ["Trips"],
      },
    })
    expect(next).not.toBeNull()
    expect(next?.a).toMatchObject({
      fileName: "old.jpg",
      locationName: "Madrid",
      size: 2048,
      spaceTaken: 2048,
      takesUpSpace: true,
      albums: ["Trips"],
      extLoaded: true,
    })
  })

  it("returns null when no known mediaKey matches", () => {
    const items = { a: makeItem("a") }
    expect(mergeExtendedMediaItems(items, { missing: { size: 100 } })).toBeNull()
  })
})

describe("compareEnhancedKeepPriority", () => {
  it("ranks larger files first", () => {
    const small = makeItem("s", { size: 100 })
    const large = makeItem("l", { size: 500 })
    expect(compareEnhancedKeepPriority(large, small)).toBeLessThan(0)
    expect(compareEnhancedKeepPriority(small, large)).toBeGreaterThan(0)
    expect(compareEnhancedKeepPriority(small, makeItem("s2", { size: 100 }))).toBe(0)
  })
})
