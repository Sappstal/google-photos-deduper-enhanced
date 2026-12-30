import { describe, it, expect } from "vitest"
import {
  formatBytes,
  formatLocation,
  getStorageQuotaInfo,
} from "../../enhanced/media-format"

describe("formatBytes", () => {
  it("returns null for undefined, non-positive, or non-finite values", () => {
    expect(formatBytes(undefined)).toBeNull()
    expect(formatBytes(0)).toBeNull()
    expect(formatBytes(-100)).toBeNull()
    expect(formatBytes(Number.NaN)).toBeNull()
    expect(formatBytes(Number.POSITIVE_INFINITY)).toBeNull()
  })

  it("formats bytes, KB, MB, and GB", () => {
    expect(formatBytes(512)).toBe("512 B")
    expect(formatBytes(1536)).toBe("1.5 KB")
    expect(formatBytes(2.5 * 1024 * 1024)).toBe("2.50 MB")
    expect(formatBytes(1.25 * 1024 * 1024 * 1024)).toBe("1.25 GB")
  })
})

describe("formatLocation", () => {
  it("prefers locationName over coordinates", () => {
    expect(
      formatLocation({
        locationName: "Madrid, Spain",
        coordinates: [40.4168, -3.7038],
      })
    ).toBe("Madrid, Spain")
  })

  it("formats coordinates when locationName is absent", () => {
    expect(formatLocation({ coordinates: [40.416775, -3.70379] })).toBe(
      "40.4168, -3.7038"
    )
  })

  it("returns null when neither is available", () => {
    expect(formatLocation({})).toBeNull()
  })
})

describe("getStorageQuotaInfo", () => {
  it("returns usesQuota=true with formatted size when takesUpSpace=true and spaceTaken > 0", () => {
    const info = getStorageQuotaInfo({
      takesUpSpace: true,
      spaceTaken: 2.5 * 1024 * 1024,
    })
    expect(info).toEqual({
      usesQuota: true,
      quotaBytes: 2.5 * 1024 * 1024,
      quotaFormatted: "2.50 MB",
      cardLabel: "Quota: 2.50 MB",
      viewerLabel: "Uses quota (2.50 MB)",
      tooltip: "Counts toward Google account storage (2.50 MB)",
    })
  })

  it("returns usesQuota=true without size when takesUpSpace=true and spaceTaken is absent or 0", () => {
    expect(getStorageQuotaInfo({ takesUpSpace: true })).toEqual({
      usesQuota: true,
      quotaBytes: null,
      quotaFormatted: null,
      cardLabel: "Uses quota",
      viewerLabel: "Uses quota",
      tooltip: "Counts toward Google account storage",
    })
    expect(getStorageQuotaInfo({ takesUpSpace: true, spaceTaken: 0 })).toEqual({
      usesQuota: true,
      quotaBytes: null,
      quotaFormatted: null,
      cardLabel: "Uses quota",
      viewerLabel: "Uses quota",
      tooltip: "Counts toward Google account storage",
    })
  })

  it("returns usesQuota=false when takesUpSpace=false", () => {
    expect(getStorageQuotaInfo({ takesUpSpace: false, spaceTaken: 0 })).toEqual({
      usesQuota: false,
      quotaBytes: 0,
      quotaFormatted: null,
      cardLabel: "No quota",
      viewerLabel: "No quota",
      tooltip: "Does not count toward Google account storage",
    })
  })

  it("infers usesQuota from spaceTaken when takesUpSpace is null or undefined", () => {
    expect(getStorageQuotaInfo({ takesUpSpace: null, spaceTaken: 1024 })).toEqual({
      usesQuota: true,
      quotaBytes: 1024,
      quotaFormatted: "1.0 KB",
      cardLabel: "Quota: 1.0 KB",
      viewerLabel: "Uses quota (1.0 KB)",
      tooltip: "Counts toward Google account storage (1.0 KB)",
    })
    expect(getStorageQuotaInfo({ takesUpSpace: undefined, spaceTaken: 0 })).toEqual({
      usesQuota: false,
      quotaBytes: 0,
      quotaFormatted: null,
      cardLabel: "No quota",
      viewerLabel: "No quota",
      tooltip: "Does not count toward Google account storage",
    })
  })

  it("returns null when quota metadata is missing or invalid", () => {
    expect(getStorageQuotaInfo({})).toBeNull()
    expect(getStorageQuotaInfo({ takesUpSpace: null })).toBeNull()
    expect(
      getStorageQuotaInfo({ takesUpSpace: null, spaceTaken: Number.NaN })
    ).toBeNull()
    expect(
      getStorageQuotaInfo({ takesUpSpace: undefined, spaceTaken: -1 })
    ).toBeNull()
  })
})
