# 0004 - Empaquetado y versión

- Estado: aceptada
- Fecha: 2026-11-16

## Contexto

La distribución se hace en `.AppImage`, `.deb` y `.rpm` (decisión 0003). Hace falta una sola fuente para la versión, declarar la dependencia de FUSE en los paquetes que lo necesitan y dejar claro el estado de la firma y las actualizaciones automáticas.

## Decisión

- **Versión única:** `package.json` es la fuente de verdad. `src-tauri/tauri.conf.json` lee la versión con `"version": "../package.json"`. `scripts/sync-version.mjs` mantiene sincronizado `src-tauri/Cargo.toml` (Cargo exige un literal) y `npm run build` falla si no coinciden.
- **Dependencias de FUSE:** el `.rpm` declara `fuse-libs` como dependencia. El `.deb` solo la recomienda (`Recommends: libfuse2`), porque en Debian/Ubuntu recientes el nombre del paquete cambió y una dependencia dura impediría instalar QuickLink. El lanzador reintenta con `--appimage-extract-and-run` cuando FUSE 2 no está disponible.
- **Íconos:** los paquetes incluyen los tamaños 16, 24, 32, 48, 64, 128, 256 y 512 px del conjunto de íconos de la app.
- **Firma y actualizaciones:** no se incluyen todavía. El auto-actualizador se retiró porque no había clave pública, endpoint de publicación ni interfaz; las versiones nuevas se instalan manualmente. Cuando exista un canal de publicación se reintroducirá el updater y se documentará con `TAURI_SIGNING_PRIVATE_KEY`. Ninguna clave se guarda en el repositorio.

## Alternativas consideradas

- **Duplicar la versión en cada archivo y actualizarla a mano:** se desincroniza con facilidad y produce paquetes con versiones distintas.
- **Poner `libfuse2` como dependencia dura del `.deb`:** rompe la instalación en distros donde el paquete se llama distinto o no existe; el reintento sin FUSE cubre ese caso.
- **Activar la firma y el updater ahora:** no hay claves ni destino de actualizaciones definidos; se completará cuando exista un canal de publicación.

## Consecuencias

- Para publicar una versión basta con cambiar `package.json` y ejecutar `npm version <versión>` (el script de `version` sincroniza `Cargo.toml`) o `node scripts/sync-version.mjs`.
- Los paquetes se instalan manualmente; por ahora no hay actualizaciones automáticas.
- Las pruebas de instalación en familias de distros distintas siguen pendientes; ver la sección de desarrollo y pruebas del README.
