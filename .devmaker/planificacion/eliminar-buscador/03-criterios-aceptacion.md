# Criterios de aceptación: Eliminar el buscador

## Funcionales

1. Al abrir la aplicación, el header **no muestra** ningún input de búsqueda.
2. Al filtrar por categoría (chips), la lista se filtra correctamente.
3. No existe un estado de "no results" derivado de una búsqueda vacía.
4. El filtrado por categoría sigue funcionando igual que antes.

## Técnicos

1. `src/app/AppHeader.tsx` no contiene `<input id="search-apps">`.
2. `src/app/App.tsx` no declara ni usa el estado `search`.
3. `src/app/filterApps.ts` no filtra por cadena de búsqueda.
4. `src/lib/i18n.ts` no contiene las claves `buscar-placeholder` ni `buscar-aria`.
5. `docs/arquitectura.md` no tiene sección "Buscar y filtrar".
6. `README.md` no menciona el buscador.
7. `npm test` (o `pnpm test`) pasa sin errores.

## Proceso (reglas de `.devmaker`)

1. Cambio realizado en una **rama aparte** (regla `ramas.md`).
2. **Un commit lógico** para todo el cambio (regla `un-commit-por-cambio-logico.md`).
3. Tarea creada en el tablero Kanban antes de empezar (regla `crear-tarea.md`).
