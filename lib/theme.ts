import { createTheme } from "@mui/material/styles"
import type { ThemeMode } from "./types"

export function createAppTheme(mode: ThemeMode = "dark") {
  const isDark = mode === "dark"

  return createTheme({
    palette: isDark
      ? {
          mode: "dark",
          primary: {
            main: "#60A5FA",
          },
          secondary: {
            main: "#C084FC",
          },
          error: {
            main: "#EF5350",
          },
          background: {
            default: "#0F172A",
            paper: "#1E293B",
          },
          divider: "rgba(255, 255, 255, 0.12)",
        }
      : {
          mode: "light",
          primary: {
            main: "#1565C0", // Blue 800 — serious, trustworthy
          },
          error: {
            main: "#B71C1C", // Red 900 — definitive, not alarming
          },
          background: {
            default: "#FFFFFF",
            paper: "#FAFAFA",
          },
          divider: "#EEEEEE",
        },
    typography: {
      fontFamily: [
        "Roboto",
        "-apple-system",
        "BlinkMacSystemFont",
        '"Segoe UI"',
        "Arial",
        "sans-serif",
      ].join(","),
    },
    shape: {
      borderRadius: 6,
    },
    components: {
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
          },
        },
      },
      ...(isDark
        ? {
            MuiAppBar: {
              styleOverrides: {
                root: {
                  backgroundColor: "#1E293B",
                  backgroundImage: "none",
                  borderBottom: "1px solid rgba(255, 255, 255, 0.12)",
                },
              },
            },
          }
        : {}),
      MuiButton: {
        defaultProps: {
          disableElevation: true,
        },
        styleOverrides: {
          root: {
            textTransform: "none",
            fontWeight: 500,
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            fontWeight: 500,
          },
        },
      },
      MuiLinearProgress: {
        styleOverrides: {
          root: {
            borderRadius: 3,
            height: 6,
          },
        },
      },
    },
  })
}

const theme = createAppTheme("dark")

export default theme
