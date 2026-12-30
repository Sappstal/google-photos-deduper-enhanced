// [Enhanced] MAIN world plugin for Google Photos Deduper Enhanced.
// Attaches extended field extraction and commands to window.__gpdEnhanced so
// upstream scripts/google-photos-commands.js stays minimally modified.

(function () {
  const GPD_APP_ID = "GPD"

  function fallbackPostMessage(action, command, requestId, extra) {
    window.postMessage(
      {
        app: GPD_APP_ID,
        action,
        command,
        requestId,
        ...extra,
      },
      "*"
    )
  }

  function fallbackPostResult(command, requestId, data) {
    fallbackPostMessage("gptkResult", command, requestId, {
      success: true,
      data,
    })
  }

  function fallbackPostError(command, requestId, error) {
    fallbackPostMessage("gptkResult", command, requestId, {
      success: false,
      error: error instanceof Error ? error.message : String(error),
    })
  }

  function fallbackChunkArray(arr, size) {
    const chunks = []
    for (let i = 0; i < arr.length; i += size) {
      chunks.push(arr.slice(i, i + size))
    }
    return chunks
  }

  function getValidCoordinates(item) {
    const coords = item?.geoLocation?.coordinates
    return Array.isArray(coords) &&
      coords.length === 2 &&
      typeof coords[0] === "number" &&
      typeof coords[1] === "number"
      ? coords
      : undefined
  }

  function extractMediaItemFields(item) {
    return {
      isArchived: item?.isArchived === true,
      locationName: item?.geoLocation?.name || undefined,
      coordinates: getValidCoordinates(item),
    }
  }

  // Fetches real fileName, size (bytes), spaceTaken, takesUpSpace, quality,
  // GPS location, and Album memberships via EWgK9e + fDcn4b.
  async function getExtendedMediaInfo(requestId, args, helpers) {
    const postResult = helpers?.postResult || fallbackPostResult
    const postError = helpers?.postError || fallbackPostError
    const chunkArray = helpers?.chunkArray || fallbackChunkArray

    const gptkApi = window.gptkApi
    if (!gptkApi) {
      postError(
        "getExtendedMediaInfo",
        requestId,
        "GPTK API not available. Reload the Google Photos page."
      )
      return
    }

    try {
      const mediaKeys = Array.isArray(args?.mediaKeys) ? args.mediaKeys : []
      const infoMap = {}

      if (mediaKeys.length === 0) {
        postResult("getExtendedMediaInfo", requestId, { infoMap })
        return
      }

      // 1. Fast batch call (EWgK9e) for fileName, size, spaceTaken, isOriginalQuality
      const batchChunks = chunkArray(mediaKeys, 100)
      for (const chunk of batchChunks) {
        try {
          const batchData = await gptkApi.getBatchMediaInfo(chunk)
          if (Array.isArray(batchData)) {
            for (const entry of batchData) {
              if (!entry?.mediaKey) continue
              infoMap[entry.mediaKey] = {
                ...(infoMap[entry.mediaKey] || {}),
                ...(entry.fileName ? { fileName: entry.fileName } : {}),
                ...(typeof entry.size === "number" ? { size: entry.size } : {}),
                ...(typeof entry.spaceTaken === "number"
                  ? { spaceTaken: entry.spaceTaken }
                  : {}),
                ...(typeof entry.takesUpSpace === "boolean"
                  ? { takesUpSpace: entry.takesUpSpace }
                  : {}),
                ...(entry.isOriginalQuality !== undefined
                  ? { isOriginalQuality: entry.isOriginalQuality }
                  : {}),
              }
            }
          }
        } catch (err) {
          console.warn("[GPD] getBatchMediaInfo error:", err)
        }
      }

      // 2. Detailed per-item call (fDcn4b) for Albums, GPS location, and fallback fileName/size
      const CONCURRENCY = 6
      const queue = [...mediaKeys]
      const workers = Array.from(
        { length: Math.min(CONCURRENCY, queue.length) },
        async () => {
          while (queue.length > 0) {
            const mediaKey = queue.shift()
            if (!mediaKey) break
            try {
              const ext = await gptkApi.getItemInfoExt(mediaKey)
              if (!ext) continue
              const current = infoMap[mediaKey] || {}
              const validCoords = getValidCoordinates(ext)

              const albumTitles = Array.isArray(ext.albums)
                ? ext.albums
                    .map(
                      (a) =>
                        a?.title || a?.name || (a?.isShared ? "Shared album" : null)
                    )
                    .filter(Boolean)
                : []

              infoMap[mediaKey] = {
                ...current,
                ...(ext.fileName ? { fileName: ext.fileName } : {}),
                ...(typeof ext.size === "number" ? { size: ext.size } : {}),
                ...(typeof ext.spaceTaken === "number"
                  ? { spaceTaken: ext.spaceTaken }
                  : {}),
                ...(typeof ext.takesUpSpace === "boolean"
                  ? { takesUpSpace: ext.takesUpSpace }
                  : {}),
                ...(ext.isOriginalQuality !== undefined &&
                ext.isOriginalQuality !== null
                  ? { isOriginalQuality: ext.isOriginalQuality }
                  : {}),
                ...(ext.geoLocation?.name
                  ? { locationName: ext.geoLocation.name }
                  : {}),
                ...(validCoords ? { coordinates: validCoords } : {}),
                ...(ext.resWidth ? { resWidth: ext.resWidth } : {}),
                ...(ext.resHeight ? { resHeight: ext.resHeight } : {}),
                albums: Array.from(new Set(albumTitles)),
                extLoaded: true,
              }
            } catch (err) {
              console.warn("[GPD] getItemInfoExt error for", mediaKey, err)
            }
          }
        }
      )

      await Promise.all(workers)
      postResult("getExtendedMediaInfo", requestId, { infoMap })
    } catch (error) {
      postError("getExtendedMediaInfo", requestId, error)
    }
  }

  window.__gpdEnhanced = {
    extractMediaItemFields,
    commands: {
      getExtendedMediaInfo,
    },
  }
})()
