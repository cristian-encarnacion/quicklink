# Plan: Eliminar el buscador de QuickLink

## Problema / Motivación

El buscador de texto (input de búsqueda por nombre, versión o categoría) se considera innecesario. El filtrado por categoría (chips de `CategoryBar`) ya cubre la necesidad principal de filtrado. Eliminar el buscador simplifica la interfaz, reduce estado y código muerto, y aligera la documentación.

## Criterios de aceptación

- [ ] El input de búsqueda desaparece de `AppHeader`.
- [ ] El estado `search` se elimina de `App.tsx`.
- [ ] `filterApps.ts` ya no filtra por texto de búsqueda (solo por categoría seleccionada, si aplica).
- [ ] `AppList.tsx` ya no muestra el estado `"no-results"` derivado de búsqueda vacía.
- [ ] Las claves de i18n `buscar-placeholder`, `buscar-aria` se eliminan de `src/lib/i18n.ts`.
- [ ] `docs/arquitectura.md` se actualiza eliminando la sección "Buscar y filtrar".
- [ ] `README.md` se actualiza eliminando menciones al buscador.
- [ ] No hay referencias huérfanas a `search`, `buscar` o `no-results` en el código fuente.
- [ ] Las pruebas existentes siguen pasando (o se ajustan si hacen referencia al buscador).
- [ ] Se crea una rama aparte para este cambio (regla `ramas.md`).
- [ ] Se hace un commit lógico único para este cambio (regla `un-commit-por-cambio-logico.md`).

## Archivos afectados

| Archivo | Cambio esperado |
|---|---|
| `src/app/App.tsx` | Eliminar estado `search`, su setter, y su uso en `filterApps` y `AppHeader`. |
| `src/app/AppHeader.tsx` | Eliminar el `<input id="search-apps">` y su prop `search`/`onSearch`. |
| `src/app/AppList.tsx` | Eliminar la prop `search` y el estado `"no-results"` si solo aplicaba a búsqueda. |
| `src/app/filterApps.ts` | Adaptar `filterApps` para que no filtre por texto de búsqueda. |
| `src/lib/i18n.ts` | Eliminar claves `buscar-placeholder`, `buscar-aria` (ES y EN). Ajustar `no-results` si corresponde. |
| `docs/arquitectura.md` | Eliminar sección "Buscar y filtrar" (líneas ~126-130). |
| `README.md` | Eliminar menciones al buscador en características y uso. |

## Pasos del plan

1. **Crear rama** para el cambio (regla `ramas.md`).
2. **Revisar pruebas** existentes que hagan referencia al buscador (`src/test/`).
3. **Eliminar el input de búsqueda** en `AppHeader.tsx`.
4. **Eliminar el estado `search`** en `App.tsx` y su propagación.
5. **Adaptar `filterApps.ts`** para filtrado solo por categoría.
6. **Limpiar `AppList.tsx`** de referencias al buscador.
7. **Limpiar `i18n.ts`** de claves de búsqueda.
8. **Actualizar documentación** (`docs/arquitectura.md`, `README.md`).
9. **Ejecutar pruebas** (`pnpm test` o `npm test`) para verificar que no hay regresiones.
10. **Commit lógico único** (regla `un-commit-por-cambio-logico.md`).

## Enlaces

- [[eliminar-buscador/02-tareas.md]] — Tareas desglosadas del Kanban.
- [[eliminar-buscador/03-criterios-aceptacion.md]] — Criterios de aceptación detallados.
