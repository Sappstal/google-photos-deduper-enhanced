# Capa modular Enhanced

Toda la lógica y UI propia de **Google Photos Deduper Enhanced** vive aislada en:

- `enhanced/` — tipos, helpers, tema oscuro/claro, reducer/cliente de metadatos extendidos, prioridad por tamaño y componentes UI.
- `scripts/enhanced-commands.js` — comandos y extracción de campos extra en el contexto MAIN de Google Photos (`window.__gpdEnhanced`).
- `tests/enhanced/` — tests unitarios, de comandos y de componentes para las funciones Enhanced.

El objetivo es mantener los archivos heredados del repositorio original (`mtalcott/google-photos-deduper`) con el mínimo diff posible para que actualizar la base sea rápido y predecible.

## Módulos en `enhanced/`

| Archivo | Responsabilidad |
| --- | --- |
| `types.ts` | `ThemeMode`, `EnhancedMediaFields`, `EnhancedStoredState` y tipado de `window.__gpdEnhanced`. |
| `media-format.ts` | `formatBytes`, `formatLocation` y `getStorageQuotaInfo` (estado y tamaño de cuota de cuenta). |
| `theme.ts` | `createEnhancedTheme` y hook `useEnhancedThemeMode` con persistencia propia en `chrome.storage.local`. |
| `keep-priority.ts` | `compareEnhancedKeepPriority` (desempate por tamaño de archivo). |
| `extended-media-reducer.ts` | Acción `MERGE_EXTENDED_MEDIA_INFO` y helper `mergeExtendedMediaItems`. |
| `extended-media-client.ts` | `requestExtendedMediaInfo` y `handleEnhancedCommandResult`. |
| `use-extended-media-info.ts` | Hook `useExtendedMediaInfo` para carga diferida de metadatos extendidos en grupos visibles. |
| `EnhancedCardMetadata.tsx` | `ENHANCED_CARD_WIDTH`, `getEnhancedGroupHeaderBg`, `EnhancedCardMetadata` y `EnhancedOpenInPhotosButton`. |
| `EnhancedViewerMetadata.tsx` | `EnhancedViewerBadges` (tamaño, calidad, cuota) y `EnhancedViewerDetails` (ubicación GPS y álbumes). |
| `EnhancedHeader.tsx` | `EnhancedAppTitle` (título + versión del manifest) y `EnhancedThemeToggle` (botón dark/light). |

## Puntos de anclaje (`// [Enhanced]`) en archivos de upstream

Solo estos archivos del core contienen ganchos mínimos:

1. `lib/types.ts` — extiende `GpdMediaItem` con `EnhancedMediaFields` y `StoredState` con `EnhancedStoredState`.
2. `lib/app-reducer.ts` — añade `EnhancedAppAction` y delega `case "MERGE_EXTENDED_MEDIA_INFO"` a `mergeExtendedMediaItems`.
3. `lib/duplicate-detector.ts` — llama a `compareEnhancedKeepPriority(a, b)` en `selectDefaultKeep`.
4. `components/DuplicateGroups.tsx` — usa `ENHANCED_CARD_WIDTH`, `getEnhancedGroupHeaderBg`, `useExtendedMediaInfo`, `<EnhancedCardMetadata />` y `<EnhancedOpenInPhotosButton />`.
5. `components/PhotoViewerModal.tsx` — usa `<EnhancedViewerBadges />` y `<EnhancedViewerDetails />`.
6. `tabs/app.tsx` — usa `useEnhancedThemeMode`, `handleEnhancedCommandResult`, `requestExtendedMediaInfo`, `<EnhancedAppTitle />` y `<EnhancedThemeToggle />`.
7. `scripts/google-photos-commands.js` — llama a `window.__gpdEnhanced?.extractMediaItemFields?.(item)` y delega comandos desconocidos a `window.__gpdEnhanced?.commands?.[command]`.
8. `contents/google-photos-inject.ts` — inyecta `scripts/enhanced-commands.js`.
9. `package.json` — expone `scripts/enhanced-commands.js` en `web_accessible_resources` y lo copia en `sync:scripts`.

## Cómo actualizar desde el repositorio original

El remoto `upstream` apunta a `https://github.com/mtalcott/google-photos-deduper.git`.

```bash
git fetch upstream
git merge upstream/main
```

Si aparece un conflicto en alguno de los 9 archivos anteriores, busca el comentario `// [Enhanced]` y conserva la llamada de 1–3 líneas junto al código nuevo de upstream. Luego ejecuta:

```bash
npm test
npm run build
```
