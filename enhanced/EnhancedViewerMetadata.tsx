import Box from "@mui/material/Box"
import Chip from "@mui/material/Chip"
import Typography from "@mui/material/Typography"
import FolderSpecialIcon from "@mui/icons-material/FolderSpecial"
import PlaceIcon from "@mui/icons-material/Place"
import type { GpdMediaItem } from "../lib/types"
import { formatBytes, formatLocation, getStorageQuotaInfo } from "./media-format"

export function EnhancedViewerBadges({ item }: { item: GpdMediaItem }) {
  const fileSize = formatBytes(item.size)
  const quotaInfo = getStorageQuotaInfo(item)

  return (
    <>
      {fileSize && (
        <Chip
          label={fileSize}
          title="File size"
          size="small"
          variant="outlined"
          sx={{
            height: 20,
            fontSize: 11,
            fontFamily: "monospace",
            borderColor: "rgba(255,255,255,0.3)",
            color: "rgba(255,255,255,0.85)",
          }}
        />
      )}
      {item.isOriginalQuality !== null && item.isOriginalQuality !== undefined && (
        <Chip
          label={item.isOriginalQuality ? "Original Quality" : "Storage Saver"}
          size="small"
          variant="outlined"
          sx={{
            height: 20,
            fontSize: 11,
            borderColor: item.isOriginalQuality
              ? "rgba(104,211,145,0.7)"
              : "rgba(255,255,255,0.3)",
            color: item.isOriginalQuality
              ? "rgba(104,211,145,1)"
              : "rgba(255,255,255,0.75)",
          }}
        />
      )}
      {quotaInfo && (
        <Chip
          data-testid="viewer-quota-chip"
          label={quotaInfo.viewerLabel}
          title={quotaInfo.tooltip}
          size="small"
          variant="outlined"
          sx={{
            height: 20,
            fontSize: 11,
            fontFamily: quotaInfo.quotaFormatted ? "monospace" : undefined,
            borderColor: quotaInfo.usesQuota
              ? "rgba(246,173,85,0.75)"
              : "rgba(99,179,237,0.7)",
            color: quotaInfo.usesQuota
              ? "rgba(251,211,141,1)"
              : "rgba(144,205,244,1)",
          }}
        />
      )}
    </>
  )
}

export function EnhancedViewerDetails({ item }: { item: GpdMediaItem }) {
  const locationText = formatLocation(item)

  return (
    <>
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
        <PlaceIcon
          sx={{
            fontSize: 14,
            color: locationText ? "#63b3ed" : "rgba(255,255,255,0.35)",
          }}
        />
        <Typography
          variant="caption"
          sx={{
            color: locationText ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.4)",
          }}>
          {locationText || "No GPS location"}
        </Typography>
      </Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, flexWrap: "wrap" }}>
        <FolderSpecialIcon
          sx={{
            fontSize: 14,
            color: item.albums?.length ? "#b794f4" : "rgba(255,255,255,0.35)",
          }}
        />
        {item.albums && item.albums.length > 0 ? (
          item.albums.map((albumTitle) => (
            <Chip
              key={albumTitle}
              label={albumTitle}
              size="small"
              variant="outlined"
              sx={{
                height: 20,
                fontSize: 11,
                borderColor: "rgba(183,148,244,0.7)",
                color: "rgba(214,188,250,1)",
              }}
            />
          ))
        ) : (
          <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.4)" }}>
            {item.extLoaded ? "No album (Main Library)" : "Loading albums..."}
          </Typography>
        )}
      </Box>
    </>
  )
}
