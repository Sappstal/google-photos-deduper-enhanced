/**
 * Tests for scripts/enhanced-commands.js integrated with
 * scripts/google-photos-commands.js.
 *
 * @vitest-environment happy-dom
 */
import { describe, it, expect, vi, beforeAll, afterEach } from "vitest"

beforeAll(async () => {
  // Load the Enhanced plugin before the base command dispatcher.
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  await import("../../scripts/enhanced-commands.js")
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  await import("../../scripts/google-photos-commands.js")
})

function sendCommand(command: string, requestId: string, args: unknown) {
  window.dispatchEvent(
    new MessageEvent("message", {
      source: window,
      data: { app: "GPD", action: "gptkCommand", command, requestId, args },
    })
  )
}

function collectMessages(): { messages: unknown[]; restore: () => void } {
  const messages: unknown[] = []
  const spy = vi.spyOn(window, "postMessage").mockImplementation((msg) => {
    messages.push(msg)
  })
  return { messages, restore: () => spy.mockRestore() }
}

async function flush() {
  await new Promise((r) => setTimeout(r, 0))
}

function findMediaItemsResult(
  messages: unknown[]
): { success: boolean; data: any[] } | undefined {
  const chunks = messages.filter(
    (m: any) =>
      m.action === "gptkResultChunk" && m.command === "getAllMediaItems"
  ) as any[]
  if (chunks.length === 0) return undefined
  const ordered = new Array(chunks[0].totalChunks)
  for (const c of chunks) ordered[c.chunkIndex] = c.data
  return { success: true, data: ordered.flat() }
}

describe("enhanced-commands — extractMediaItemFields", () => {
  afterEach(() => {
    delete (window as any).gptkApi
  })

  it("extracts isArchived, locationName, and coordinates during getAllMediaItems", async () => {
    ;(window as any).gptkApi = {
      getItemsByTakenDate: vi.fn().mockResolvedValue({
        items: [
          {
            mediaKey: "mk-ext",
            dedupKey: "dk-ext",
            thumb: "https://thumb/ext",
            timestamp: 1000,
            creationTimestamp: 2000,
            isArchived: true,
            geoLocation: {
              name: "Valencia",
              coordinates: [39.4699, -0.3763],
            },
          },
        ],
        nextPageId: null,
      }),
    }

    const { messages, restore } = collectMessages()
    sendCommand("getAllMediaItems", "req-enh-extract", {})
    await flush()

    const result = findMediaItemsResult(messages)
    expect(result?.success).toBe(true)
    expect(result?.data[0]).toMatchObject({
      isArchived: true,
      locationName: "Valencia",
      coordinates: [39.4699, -0.3763],
    })
    restore()
  })
})

describe("enhanced-commands — getExtendedMediaInfo quota fields", () => {
  afterEach(() => {
    delete (window as any).gptkApi
  })

  it("preserves takesUpSpace=true and spaceTaken from getBatchMediaInfo when getItemInfoExt returns takesUpSpace=null", async () => {
    ;(window as any).gptkApi = {
      getBatchMediaInfo: vi.fn().mockResolvedValue([
        {
          mediaKey: "mk1",
          takesUpSpace: true,
          spaceTaken: 2621440,
        },
      ]),
      getItemInfoExt: vi.fn().mockResolvedValue({
        mediaKey: "mk1",
        takesUpSpace: null,
      }),
    }

    const { messages, restore } = collectMessages()
    sendCommand("getExtendedMediaInfo", "req-ext-1", { mediaKeys: ["mk1"] })
    await flush()

    const result = messages.find(
      (m: any) =>
        m.action === "gptkResult" && m.command === "getExtendedMediaInfo"
    ) as any
    expect(result?.success).toBe(true)
    expect(result?.data?.infoMap?.mk1?.takesUpSpace).toBe(true)
    expect(result?.data?.infoMap?.mk1?.spaceTaken).toBe(2621440)
    restore()
  })

  it("propagates takesUpSpace=false and spaceTaken=0 from getItemInfoExt", async () => {
    ;(window as any).gptkApi = {
      getBatchMediaInfo: vi.fn().mockResolvedValue([]),
      getItemInfoExt: vi.fn().mockResolvedValue({
        mediaKey: "mk2",
        takesUpSpace: false,
        spaceTaken: 0,
      }),
    }

    const { messages, restore } = collectMessages()
    sendCommand("getExtendedMediaInfo", "req-ext-2", { mediaKeys: ["mk2"] })
    await flush()

    const result = messages.find(
      (m: any) =>
        m.action === "gptkResult" && m.command === "getExtendedMediaInfo"
    ) as any
    expect(result?.success).toBe(true)
    expect(result?.data?.infoMap?.mk2?.takesUpSpace).toBe(false)
    expect(result?.data?.infoMap?.mk2?.spaceTaken).toBe(0)
    restore()
  })
})
