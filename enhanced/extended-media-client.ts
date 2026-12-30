import { APP_ID } from "../lib/types"
import type { AppMessage, GpdMediaItem, GptkResultMessage } from "../lib/types"
import type { EnhancedAppAction } from "./extended-media-reducer"

export function requestExtendedMediaInfo(
  mediaKeys: string[],
  send: (msg: AppMessage) => void,
  generateId: () => string
): void {
  if (mediaKeys.length === 0) return
  send({
    app: APP_ID,
    action: "gptkCommand",
    command: "getExtendedMediaInfo",
    requestId: generateId(),
    args: { mediaKeys },
  })
}

export function handleEnhancedCommandResult(
  result: GptkResultMessage,
  dispatch: (action: EnhancedAppAction) => void
): boolean {
  if (result.command !== "getExtendedMediaInfo") return false

  if (result.success) {
    const data = result.data as {
      infoMap?: Record<string, Partial<GpdMediaItem>>
    }
    if (data?.infoMap && Object.keys(data.infoMap).length > 0) {
      dispatch({
        type: "MERGE_EXTENDED_MEDIA_INFO",
        infoMap: data.infoMap,
      })
    }
  }

  return true
}
