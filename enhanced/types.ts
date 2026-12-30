export type ThemeMode = "light" | "dark"

export interface EnhancedMediaFields {
  spaceTaken?: number
  takesUpSpace?: boolean | null
  isArchived?: boolean
  locationName?: string
  coordinates?: [number, number]
  albums?: string[]
  extLoaded?: boolean
}

export interface EnhancedStoredState {
  themeMode?: ThemeMode
}

export interface EnhancedCommandHelpers {
  postResult: (command: string, requestId: string, data: unknown) => void
  postError: (command: string, requestId: string, error: unknown) => void
  chunkArray: <T>(arr: T[], size: number) => T[][]
}

export interface GpdEnhancedRuntime {
  extractMediaItemFields?: (item: unknown) => Record<string, unknown>
  commands?: Record<
    string,
    (
      requestId: string,
      args: unknown,
      helpers?: EnhancedCommandHelpers
    ) => Promise<void> | void
  >
}

declare global {
  interface Window {
    __gpdEnhanced?: GpdEnhancedRuntime
  }
}
