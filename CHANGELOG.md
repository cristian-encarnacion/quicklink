# Changelog

Formato basado en [Keep a Changelog](https://keepachangelog.com/es/1.1.0/).

## [Sin publicar]

### Agregado

- Archivo `.gitignore` en la raíz: ignora `node_modules/`, `dist/`, `src-tauri/target/`, `src-tauri/gen/`, `.env`, paquetes `.rpm`/`.deb`/`.AppImage`, y archivos de IDE y sistema operativo.
- `AGENTS.md` reescrito con reglas del proyecto, estructura y flujo de trabajo (reemplaza la referencia a `.devmaker/` inexistente).
- `CONTRIBUTING.md`: guía de contribución para el proyecto.
- `.github/workflows/ci.yml`: pipeline de GitHub Actions con lint (tsc), pruebas de backend (cargo test), build de Tauri (.AppImage, .deb, .rpm) y release automática en pushes a main.
- `vitest.config.ts`, `src/test/setup.ts`, `src/lib/ipc.test.ts`, `src/app/App.test.tsx`: pruebas frontend con Vitest + React Testing Library (20 pruebas pasando).
- `src/app/App.tsx`, `src/app/app.css`: campo de búsqueda y filtrado de aplicaciones por nombre o versión en la lista principal.
- `src-tauri/src/services/integrity.rs`: computo y verificación de checksum SHA-256 de AppImages (4 pruebas unitarias).
- `src-tauri/src/commands/apps.rs`: `import_app` almacena el checksum SHA-256; `open_app` verifica la integridad antes de lanzar; `update_app_version` recomputa el checksum tras reemplazar.
- `src-tauri/src/store/schema.rs`: campo `checksum` en `AppEntry`.
- `src-tauri/Cargo.toml`: dependencia `sha2` para criptografía de hashes.
- `src-tauri/Cargo.toml`, `src-tauri/tauri.conf.json`, `src-tauri/src/lib.rs`: `tauri-plugin-updater` v2 configurado con comando `check_for_update` para auto-updates firmados (se activa con `TAURI_SIGNING_PRIVATE_KEY` y canal de publicación).
- `src-tauri/src/store/schema.rs`: campo `categorias` y `version_historial` en `AppEntry`.
- `src-tauri/src/commands/apps.rs`: comando `update_app_categories`; `update_app_version` guarda la versión anterior en `version_historial` antes de reemplazar.
- `src-tauri/src/store/mod.rs`: test actualizado con `categorias` y `version_historial`.
- `src/lib/ipc.ts`: `categorias` y `version_historial` en `AppEntry`.
- `src/app/App.tsx`, `src/app/app.css`: campo de categorías y visualización de historial de versiones en el modal de edición; etiquetas en tarjetas; filtrado por categoría.
- `src/app/App.tsx`, `src/app/app.css`: buscador movido al header junto al botón Importar; eliminado label "Buscar aplicaciones".
- `src/app/App.tsx`, `src/app/app.css`: barra de categorías con chips ("Todas" + categorías dinámicas) encima de la lista de apps para filtrar por categoría.
- `src/lib/i18n.ts`: sistema de traducciones es/en con claves para todos los textos de la interfaz.
- `src/app/TitleBar.tsx`, `src/app/App.tsx`, `src/lib/i18n.ts`: selector de idioma funcional que cambia el atributo `lang` del `<html>` y traduce todos los textos de la UI (tema, botones, modales, mensajes de error, etc.).
- `src/app/App.tsx`, `src/app/app.css`, `src/lib/i18n.ts`: en el modal de edición, select con categorías existentes para elegir, botón "Crear categoría" para agregar una nueva (cambia a input de texto), y chips para ver/quitar categorías asignadas a la app.
- `src/app/App.tsx`, `src/app/app.css`: en el modal de edición, botones crear/cancelar apilados debajo del input/select y quitados los chips de categorías asignadas (una categoría por app); en las tarjetas de apps, la categoría se muestra al lado del título (Nombre | categoría).
- `src/app/app.css`: select de categoría estilizado con tokens Kivora TC (fondo, borde, color, flecha personalizada); select e input texto con misma altura fija (42px) para evitar saltos al cambiar; en tarjetas, título y categoría en una sola línea con nowrap.
- `src/app/App.tsx`, `src/app/app.css`, `src/lib/i18n.ts`: botón "Crear categoría" movido al header junto a Importar; al hacer clic abre un modal para crear una categoría nueva que se agrega a la lista de categorías disponibles en el select del modal de edición.

### Cambiado

- `README.md`: eliminada referencia al plan `PLAN-QuickLink-Tauri.md` (no existe); ajustada sección de estructura.
- `docs/arquitectura.md`: mapa de módulos actualizado con `useWindowFocus.ts` y `app.css`; eliminadas carpetas vacías (`src/components/`, `src/features/apps/`).
- Carpetas vacías eliminadas: `src/components/` y `src/features/apps/`.

## [1.0.0] - 2026-11-21

### Agregado

- Esqueleto inicial del proyecto QuickLink (Tauri 2 + React + TypeScript + Vite).
- Ventana principal (780×480) con barra de título propia, tema claro/oscuro y tokens de estilo Kivora TC.
- Documentación base: `AGENTS.md`, `README.md` y decisiones de arquitectura iniciales.
- Registro de aplicaciones (`store`) con versión de esquema, escritura atómica y copia de respaldo (`.bak`). Si el registro falta o está dañado, la app arranca con valores por defecto y muestra un aviso en pantalla sin sobrescribir los datos dañados con una lista vacía.
- Lista de aplicaciones desde el registro y acción "Abrir" que genera/usa un script de lanzamiento: intenta el arranque normal y, si el proceso termina en menos de 2 segundos, reintenta con `--appimage-extract-and-run`.
- Importación de `.AppImage`: copia a `~/Applications`, asigna permisos de ejecución, extrae metadatos de forma tolerante (nombre/versión/ícono), genera `.desktop` y script, y registra la app sin modificar el archivo original.
- Edición de aplicaciones: cambio de nombre e ícono (formatos permitidos), restablecimiento al ícono predeterminado y actualización del acceso `.desktop` al guardar. Formatos de ícono no permitidos muestran un error claro.
- Actualización de versión: reemplaza la copia administrada con un nuevo `.AppImage` y regenera `.desktop` y script, conservando el nombre y el ícono personalizados.
- Eliminación de aplicaciones: borra copia, ícono, script y `.desktop` administrados tras validar que las rutas pertenezcan a sus directorios; rutas manipuladas fuera del directorio permitido se rechazan sin eliminar archivos.
- Accesibilidad y movimiento: mejoras de navegación por teclado y foco (etiquetas/atributos ARIA, nombres accesibles por app, manejo de foco y cierre con Escape en el diálogo de edición) y respeto de `prefers-reduced-motion`.
- Empaquetado: paquetes `.AppImage`, `.deb` y `.rpm`; el `.rpm` declara `fuse-libs` y el `.deb` recomienda `libfuse2`. Los paquetes incluyen los íconos de 16 a 512 px.
- Versión única: `package.json` es la fuente de verdad; `tauri.conf.json` la lee y `npm run build` comprueba que `Cargo.toml` esté sincronizado.
- Firma de actualizaciones: configuración documentada mediante variables de entorno, sin credenciales en el repositorio ni firma activada.
- Cierre: el código específico de Linux vive en `platform/` y `open_app` valida que las rutas del registro estén dentro de los directorios administrados antes de ejecutarlas.
- Mapa de módulos y flujos de importar, abrir, actualizar y eliminar en `docs/arquitectura.md`.

### Cambiado

- El borde de la ventana usa `accent-fill` (morado) solo cuando tiene el foco; sin foco usa `line`.
- La asignación de permisos de ejecución usa una sola función de plataforma, `set_executable`, en lugar de dos equivalentes.

### Eliminado

- Funciones de validación `normalize_and_ensure_inside` y `ensure_child_path`, sin llamadas; la comprobación de rutas administradas ya la hace `ensure_managed_path`.
- Plugin `opener` de Tauri en Rust, npm y `capabilities`, sin usos: reduce dependencias y permisos expuestos.
- Tokens sin consumidor (`--accent`, `--radius-sm`, `--dur-base`, `--dur-slow`, `--font-note`), la fuente `Caveat` y la regla `body.no-motion`. La preferencia del sistema `prefers-reduced-motion` sigue activa.
- Iconos de Windows sin referencia (`Square*Logo.png`, `StoreLogo.png`) y `public/tauri.svg`, residuos de la plantilla inicial.

### Corregido

- El ícono de QuickLink aparece en el menú de aplicaciones: los archivos de ícono se instalan con permisos de lectura `644` y el `postinst` del `.deb` refresca la caché del sistema.
- La ventana se puede arrastrar desde toda la barra de título, salvo los botones Minimizar, Maximizar y Cerrar; el título «QuickLink» queda centrado.
- Los controles Minimizar, Maximizar y Cerrar son círculos transparentes con un punto de color (ámbar, verde y rojo) y responden al clic.
- El botón «Tema» vuelve a alternar entre claro y oscuro: un área de arrastre superpuesta bloqueaba el clic.
