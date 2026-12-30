import DarkModeRoundedIcon from "@mui/icons-material/DarkModeRounded"
import LightModeRoundedIcon from "@mui/icons-material/LightModeRounded"
import Box from "@mui/material/Box"
import IconButton from "@mui/material/IconButton"
import Tooltip from "@mui/material/Tooltip"
import Typography from "@mui/material/Typography"
import type { ThemeMode } from "./types"

export function EnhancedAppTitle() {
  const manifest =
    typeof chrome !== "undefined" ? chrome.runtime?.getManifest?.() : undefined
  const appVersion = manifest?.version_name || manifest?.version || ""

  return (
    <Box sx={{ display: "flex", alignItems: "baseline", gap: 1, flexGrow: 1 }}>
      <Typography variant="h6" fontWeight={600}>
        Google Photos Deduper Enhanced
      </Typography>
      {appVersion && (
        <Typography variant="caption" sx={{ opacity: 0.75, fontWeight: 500 }}>
          v{appVersion}
        </Typography>
      )}
    </Box>
  )
}

export function EnhancedThemeToggle({
  themeMode,
  onToggle,
}: {
  themeMode: ThemeMode
  onToggle: () => void
}) {
  const label = themeMode === "dark" ? "Switch to light mode" : "Switch to dark mode"

  return (
    <Tooltip title={label}>
      <IconButton
        color="inherit"
        size="small"
        onClick={onToggle}
        aria-label={label}
        data-testid="theme-mode-toggle"
        sx={{ ml: 1.5 }}>
        {themeMode === "dark" ? (
          <LightModeRoundedIcon fontSize="small" />
        ) : (
          <DarkModeRoundedIcon fontSize="small" />
        )}
      </IconButton>
    </Tooltip>
  )
}
