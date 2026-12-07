# Changelog

Formato basado en [Keep a Changelog](https://keepachangelog.com/es/1.1.0/).

## [Sin publicar]

### Cambiado

- El CI es más rápido: los pull requests ya no empaquetan la app, `main` construye solo el `.deb` y los tags `v*` generan los tres formatos. Se cancelan las ejecuciones antiguas y se cachean las dependencias del sistema.
- CodeRabbit revisa automáticamente al abrir el pull request y en cada push; se elimina el job que pedía la revisión con un comentario desde el CI.

## [1.2.2] - 2026-12-06

### Cambiado

- Reglas, skills y design systems de Dev Maker ajustados al proyecto: se deshabilitan Docker, backend de servicios, base de datos, IA, móvil, offline-first y privacidad de datos, y se conserva solo Kivora TC como sistema de diseño.
- `AGENTS.md` y `CLAUDE.md` regenerados con las correcciones locales de QuickLink.

### Corregido

- `engines.node` usa el rango admitido por jsdom 31 y se actualiza Vite a 8.4.1, que elimina la vulnerabilidad alta detectada por `npm audit`.
- Se añaden `.coderabbit.yaml` y el job final de CodeRabbit al CI, conforme a las reglas del proyecto.

## [1.2.1] - 2026-12-06

### Corregido

- El pipeline de CI vuelve a ejecutar las pruebas del frontend: los jobs usan Node.js 24, compatible con Vitest 5 y jsdom 31, y `package.json` declara la versión mínima de Node.

## [1.2.0] - 2026-12-05

### Agregado

- Las categorías creadas por el usuario se guardan en el registro y sobreviven a reinicios, aunque todavía no estén asignadas a ninguna aplicación.
- Pruebas de las funciones de filtrado y agregación de categorías, de la copia atómica y de la validación de nombres y rutas administradas.

### Cambiado

- `App.tsx` se dividió en componentes pequeños (`AppHeader`, `AppList`, `CategoryBar`, `EditAppModal`, `CreateCategoryModal`) y funciones puras en `filterApps.ts`.
- `commands/apps.rs` se dividió en módulos por responsabilidad (`list`, `categories`, `open`, `import`, `update`, `delete`, `paths`).
- Los comandos de importar, abrir, actualizar y eliminar se ejecutan fuera del hilo principal para no congelar la interfaz.
- Versión del proyecto actualizada a `1.2.0`.

### Corregido

- La copia de un AppImage fallida ya no deja una copia parcial ni destruye la versión anterior: se escribe en un temporal, se sincroniza y se renombra al destino.
- Las categorías recién creadas ya no desaparecen al reiniciar la aplicación.

## [1.1.0] - 2026-12-05

### Agregado

- Búsqueda y filtrado de aplicaciones por nombre o versión.
- Categorías por aplicación: asignación desde el diálogo de edición, chips de filtro encima de la lista y botón para crear categorías nuevas.
- Historial de versiones por aplicación: al actualizar se conserva la versión anterior.
- Verificación de integridad SHA-256 antes de abrir una aplicación; el checksum se calcula al importar y se recalcula al actualizar.
- Interfaz bilingüe español/inglés con preferencia persistente.
- Pruebas frontend con Vitest y React Testing Library (20 pruebas).
- Pipeline de integración continua que ejecuta tipos, pruebas frontend y backend, formato de Rust y build de los paquetes Tauri.
- Inyección del `postinst` del `.deb` en CI para refrescar la caché de íconos y `.desktop` al instalar.
- Guía de contribución y metadatos del proyecto completos.

### Cambiado

- La release de CI ahora se publica solo al empujar un tag `v*` y adjunta los paquetes `.AppImage`, `.deb` y `.rpm`.
- El proyecto usa **npm** como único gestor de paquetes; se eliminó `pnpm-lock.yaml`.
- `README`, `docs/arquitectura.md` y las ADR describen el estado real de la aplicación (búsqueda, categorías, integridad, i18n e historial).
- `AGENTS.md`, `CLAUDE.md` y `CONTRIBUTING.md` aclaran el ámbito del repositorio, el flujo de ramas y el uso de npm.
- Versión del proyecto actualizada a `1.1.0`.

### Corregido

- Documentación con referencias a un plan y a «rebanadas» que ya no existen.
- Formato de Rust pendiente (`cargo fmt`) que impedía validar el estilo en CI.
- El release de CI descargaba artifacts que nadie subía y habría publicado una release vacía.

### Eliminado

- Auto-actualizador incompleto: plugin `tauri-plugin-updater`, comando `check_for_update` y configuración con clave pública y endpoints vacíos. Las actualizaciones se instalan manualmente.
- Configuración de Andamio que no aplica a una aplicación Tauri.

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
