import type { MouseEvent } from "react"
import type { Theme } from "@mui/material/styles"
import Box from "@mui/material/Box"
import Chip from "@mui/material/Chip"
import IconButton from "@mui/material/IconButton"
import Typography from "@mui/material/Typography"
import FolderSpecialIcon from "@mui/icons-material/FolderSpecial"
import OpenInNewIcon from "@mui/icons-material/OpenInNew"
import PlaceIcon from "@mui/icons-material/Place"
import type { GpdMediaItem } from "../lib/types"
import { formatBytes, formatLocation, getStorageQuotaInfo } from "./media-format"

export const ENHANCED_CARD_WIDTH = 220

export const getEnhancedGroupHeaderBg = (theme: Theme) =>
  theme.palette.mode === "dark" ? "rgba(255, 255, 255, 0.04)" : "grey.50"

const sxExternalLinkBtn = {
  position: "absolute",
  top: 4,
  right: 38,
  bgcolor: "rgba(0,0,0,0.45)",
  color: "white",
  transition: "opacity 0.15s",
  minWidth: 30,
  minHeight: 30,
  "&:hover": { bgcolor: "rgba(0,0,0,0.65)" },
}

const sxIconSm = { fontSize: 14 }

export function EnhancedCardMetadata({
  item,
  mediaKey,
}: {
  item: GpdMediaItem
  mediaKey: string
}) {
  const quotaInfo = getStorageQuotaInfo(item)
  const fileSize = formatBytes(item.size)
  const locationText = formatLocation(item)

  return (
    <>
      <Typography
        variant="caption"
        fontWeight={600}
        display="block"
        noWrap
        title={item.fileName || item.mediaKey}>
        {item.fileName || "Loading filename..."}
      </Typography>

      <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, flexWrap: "wrap" }}>
        {item.resWidth && item.resHeight && (
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ fontFamily: "monospace", fontSize: 11 }}>
            {item.resWidth}×{item.resHeight}
          </Typography>
        )}
        {fileSize && (
          <Chip
            label={fileSize}
            title="File size"
            size="small"
            variant="outlined"
            sx={{
              height: 18,
              fontSize: 10,
              fontFamily: "monospace",
              "& .MuiChip-label": { px: 0.75 },
            }}
          />
        )}
        {item.isOriginalQuality !== null && item.isOriginalQuality !== undefined && (
          <Chip
            label={item.isOriginalQuality ? "Original" : "Storage Saver"}
            size="small"
            color={item.isOriginalQuality ? "success" : "default"}
            variant="outlined"
            sx={{ height: 18, fontSize: 10, "& .MuiChip-label": { px: 0.6 } }}
          />
        )}
        {quotaInfo && (
          <Chip
            data-testid={`quota-chip-${mediaKey}`}
            label={quotaInfo.cardLabel}
            title={quotaInfo.tooltip}
            size="small"
            color={quotaInfo.usesQuota ? "warning" : "info"}
            variant="outlined"
            sx={{
              height: 18,
              fontSize: 10,
              fontFamily: quotaInfo.quotaFormatted ? "monospace" : undefined,
              "& .MuiChip-label": { px: 0.6 },
            }}
          />
        )}
      </Box>

      {item.timestamp ? (
        <Typography
          variant="caption"
          color="text.secondary"
          display="block"
          sx={{ fontSize: 11 }}>
          <span style={{ opacity: 0.65 }}>Taken </span>
          {new Date(item.timestamp).toLocaleDateString(undefined, {
            year: "numeric",
            month: "short",
            day: "numeric",
          })}{" "}
          <span style={{ opacity: 0.7 }}>
            {new Date(item.timestamp).toLocaleTimeString(undefined, {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </Typography>
      ) : null}
      {item.creationTimestamp ? (
        <Typography
          variant="caption"
          color="text.secondary"
          display="block"
          sx={{ fontSize: 11 }}>
          <span style={{ opacity: 0.65 }}>Uploaded </span>
          {new Date(item.creationTimestamp).toLocaleDateString(undefined, {
            year: "numeric",
            month: "short",
            day: "numeric",
          })}
        </Typography>
      ) : null}

      {/* Location */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.4, minWidth: 0 }}>
        <PlaceIcon
          sx={{
            fontSize: 12,
            color: locationText ? "primary.main" : "text.disabled",
            flexShrink: 0,
          }}
        />
        <Typography
          variant="caption"
          color={locationText ? "text.primary" : "text.disabled"}
          noWrap
          sx={{ fontSize: 11 }}
          title={locationText || "No GPS location"}>
          {locationText || "No GPS location"}
        </Typography>
      </Box>

      {/* Albums */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.4, flexWrap: "wrap", mt: 0.2 }}>
        <FolderSpecialIcon
          sx={{
            fontSize: 12,
            color: item.albums?.length ? "secondary.main" : "text.disabled",
            flexShrink: 0,
          }}
        />
        {item.albums && item.albums.length > 0 ? (
          item.albums.map((albumTitle) => (
            <Chip
              key={albumTitle}
              label={albumTitle}
              size="small"
              color="secondary"
              variant="outlined"
              title={albumTitle}
              sx={{
                height: 18,
                fontSize: 10,
                maxWidth: 185,
                "& .MuiChip-label": {
                  px: 0.75,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                },
              }}
            />
          ))
        ) : (
          <Typography variant="caption" color="text.disabled" sx={{ fontSize: 11 }}>
            {item.extLoaded ? "No album (Main Library)" : "Loading albums..."}
          </Typography>
        )}
        {item.isArchived && (
          <Chip
            label="Archived"
            size="small"
            variant="outlined"
            sx={{ height: 18, fontSize: 10, "& .MuiChip-label": { px: 0.6 } }}
          />
        )}
      </Box>
    </>
  )
}

export function EnhancedOpenInPhotosButton({ productUrl }: { productUrl?: string }) {
  if (!productUrl) return null
  return (
    <IconButton
      className="viewer-btn"
      size="small"
      component="a"
      href={productUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Open in Google Photos"
      title="Open in Google Photos"
      onClick={(e: MouseEvent) => e.stopPropagation()}
      sx={sxExternalLinkBtn}>
      <OpenInNewIcon sx={sxIconSm} />
    </IconButton>
  )
}
