# Tareas: Eliminar el buscador

## Tablero Kanban

| ID | Título | Estado | Descripción |
|---|---|---|---|
| T-01 | Crear rama para el cambio | pendiente | Rama aparte siguiendo regla `ramas.md`. |
| T-02 | Revisar pruebas que referencien al buscador | pendiente | Revisar `src/test/` antes de tocar código. |
| T-03 | Eliminar input de búsqueda en `AppHeader.tsx` | pendiente | Quitar `<input id="search-apps">` y props relacionadas. |
| T-04 | Eliminar estado `search` en `App.tsx` | pendiente | Quitar estado, setter y uso en `filterApps`/`AppHeader`. |
| T-05 | Adaptar `filterApps.ts` | pendiente | Quitar filtrado por texto de búsqueda. |
| T-06 | Limpiar `AppList.tsx` | pendiente | Quitar prop `search` y estado `"no-results"` si aplica. |
| T-07 | Limpiar claves de i18n en `src/lib/i18n.ts` | pendiente | Eliminar `buscar-placeholder`, `buscar-aria`. |
| T-08 | Actualizar `docs/arquitectura.md` | pendiente | Eliminar sección "Buscar y filtrar". |
| T-09 | Actualizar `README.md` | pendiente | Eliminar menciones al buscador. |
| T-10 | Ejecutar pruebas y verificar | pendiente | `npm test` (o `pnpm test`) sin regresiones. |
| T-11 | Commit lógico único | pendiente | Commit con `git add` por archivo y mensaje claro. |

## Criterios de aceptación globales

- Ninguna referencia huérfana a `search`, `buscar` o `no-results` en `src/`.
- Pruebas pasando.
- Documentación actualizada.
- Un solo commit lógico para todo el cambio.
