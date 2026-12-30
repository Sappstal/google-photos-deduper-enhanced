import { describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { ThemeProvider, createTheme } from "@mui/material/styles"
import { DuplicateGroups } from "../../components/DuplicateGroups"
import { PhotoViewerModal } from "../../components/PhotoViewerModal"
import type { GpdMediaItem, DuplicateGroup } from "../../lib/types"

vi.mock("../../components/useBlobUrl", () => ({
  useBlobUrl: (url: string | undefined) => ({
    blobUrl: url ? `blob:${url}` : undefined,
    loading: false,
  }),
}))

vi.stubGlobal("URL", {
  ...URL,
  createObjectURL: () => "blob:mock",
  revokeObjectURL: () => {},
})

vi.stubGlobal("fetch", () =>
  Promise.resolve({
    ok: true,
    blob: () => Promise.resolve(new Blob(["img"], { type: "image/jpeg" })),
  } as Response)
)

const theme = createTheme()

function wrap(ui: React.ReactElement) {
  return render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)
}

function makeItem(
  mediaKey: string,
  overrides: Partial<GpdMediaItem> = {}
): GpdMediaItem {
  return {
    mediaKey,
    dedupKey: `dk-${mediaKey}`,
    thumb: `https://example.com/${mediaKey}`,
    productUrl: `https://photos.google.com/photo/${mediaKey}`,
    timestamp: Date.parse("2023-09-24"),
    creationTimestamp: Date.parse("2023-09-24"),
    resWidth: 1920,
    resHeight: 1080,
    fileName: `${mediaKey}.jpg`,
    isOwned: true,
    ...overrides,
  }
}

function makeGroup(id: string, ...mediaKeys: string[]): DuplicateGroup {
  return { id, mediaKeys, originalMediaKey: mediaKeys[0], similarity: 0.99 }
}

describe("DuplicateGroups — storage quota chip", () => {
  function renderWith(items: Record<string, GpdMediaItem>, keys: string[]) {
    wrap(
      <DuplicateGroups
        groups={[makeGroup("gq", ...keys)]}
        mediaItems={items}
        selectedGroupIds={new Set(["gq"])}
        onToggleGroup={vi.fn()}
        keptByGroupId={new Map([["gq", new Set([keys[0]])]])}
        onToggleKept={vi.fn()}
        onTrashWholeGroup={vi.fn()}
      />
    )
  }

  it("shows Quota with formatted size when takesUpSpace=true and spaceTaken is present", () => {
    renderWith(
      {
        a: makeItem("a", { takesUpSpace: true, spaceTaken: 2.5 * 1024 * 1024 }),
        b: makeItem("b"),
      },
      ["a", "b"]
    )
    expect(screen.getByTestId("quota-chip-a")).toHaveTextContent("Quota: 2.50 MB")
  })

  it("shows Uses quota when takesUpSpace=true and spaceTaken is absent", () => {
    renderWith(
      {
        a: makeItem("a", { takesUpSpace: true }),
        b: makeItem("b"),
      },
      ["a", "b"]
    )
    expect(screen.getByTestId("quota-chip-a")).toHaveTextContent("Uses quota")
  })

  it("shows No quota when takesUpSpace=false", () => {
    renderWith(
      {
        a: makeItem("a", { takesUpSpace: false, spaceTaken: 0 }),
        b: makeItem("b"),
      },
      ["a", "b"]
    )
    expect(screen.getByTestId("quota-chip-a")).toHaveTextContent("No quota")
  })

  it("renders no quota chip when quota metadata is missing", () => {
    renderWith({ a: makeItem("a"), b: makeItem("b") }, ["a", "b"])
    expect(screen.queryByTestId("quota-chip-a")).not.toBeInTheDocument()
    expect(screen.queryByTestId("quota-chip-b")).not.toBeInTheDocument()
  })
})

describe("PhotoViewerModal — storage quota chip", () => {
  const baseProps = {
    open: true,
    initialIndex: 0,
    keptSet: new Set(["q1"]),
    isGroupSelected: true,
    onClose: vi.fn(),
  }

  it("shows Uses quota with formatted size when takesUpSpace=true and spaceTaken > 0", () => {
    wrap(
      <PhotoViewerModal
        {...baseProps}
        items={[makeItem("q1", { takesUpSpace: true, spaceTaken: 2.5 * 1024 * 1024 })]}
      />
    )
    expect(screen.getByTestId("viewer-quota-chip")).toHaveTextContent(
      "Uses quota (2.50 MB)"
    )
  })

  it("shows No quota when takesUpSpace=false", () => {
    wrap(
      <PhotoViewerModal
        {...baseProps}
        items={[makeItem("q2", { takesUpSpace: false, spaceTaken: 0 })]}
      />
    )
    expect(screen.getByTestId("viewer-quota-chip")).toHaveTextContent("No quota")
  })

  it("updates when navigating between items with different quota status", () => {
    wrap(
      <PhotoViewerModal
        {...baseProps}
        items={[
          makeItem("q1", { takesUpSpace: true, spaceTaken: 2.5 * 1024 * 1024 }),
          makeItem("q2", { takesUpSpace: false, spaceTaken: 0 }),
        ]}
      />
    )
    expect(screen.getByTestId("viewer-quota-chip")).toHaveTextContent(
      "Uses quota (2.50 MB)"
    )
    fireEvent.keyDown(window, { key: "ArrowRight" })
    expect(screen.getByTestId("viewer-quota-chip")).toHaveTextContent("No quota")
  })

  it("does not render a quota chip when quota metadata is absent", () => {
    wrap(<PhotoViewerModal {...baseProps} items={[makeItem("q3")]} />)
    expect(screen.queryByTestId("viewer-quota-chip")).not.toBeInTheDocument()
  })
})
