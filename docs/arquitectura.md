# Arquitectura de QuickLink

Mapa de módulos y flujos. La lógica de negocio vive en Rust; React solo pinta
y pide. Las decisiones de diseño están en [docs/decisiones/](decisiones/).

## Mapa de módulos

### Interfaz (`src/`)

| Archivo | Responsabilidad |
|---|---|
| `src/main.tsx` | Arranque de React y carga de tokens de estilo. |
| `src/app/App.tsx` | Lista de apps, búsqueda, filtro por categoría y flujos de importar, abrir, editar, actualizar, eliminar, crear categoría e historial de versiones. |
| `src/app/TitleBar.tsx` | Barra de título propia: arrastre de ventana, tema, selector de idioma y controles de ventana. |
| `src/app/useWindowFocus.ts` | Detecta si la ventana tiene el foco del sistema. |
| `src/app/app.css` | Estilos de componentes (tarjetas, botones, modales, barra de título). |
| `src/lib/ipc.ts` | Único lugar que llama a `invoke`; expone funciones tipadas al resto de la interfaz. |
| `src/lib/i18n.ts` | Traducciones español/inglés y helper `t(lang, clave)`. |
| `src/styles/tokens.css` | Tokens de Kivora TC (colores, tipografías, movimiento, claro/oscuro). |

### Backend (`src-tauri/src/`)

| Módulo | Responsabilidad |
|---|---|
| `lib.rs` | Registro de comandos Tauri y comando `get_store_status` (aviso del registro). |
| `commands/apps.rs` | Comandos expuestos a la interfaz y validación de rutas administradas. Incluye `list_apps`, `open_app`, `import_app`, `update_app`, `update_app_categories`, `update_app_version` y `delete_app`. |
| `store/` | Registro JSON: esquema, lectura tolerante, escritura atómica y `.bak`. `AppEntry` guarda `categorias`, `version_historial`, `checksum` y `startup_wm_class`. |
| `services/copy.rs` | Copia del AppImage y permisos de ejecución. |
| `services/metadata.rs` | Extracción tolerante de nombre, versión, ícono y `StartupWMClass` desde el AppImage. |
| `services/icons.rs` | Copia y borrado de íconos administrados. |
| `services/launcher_script.rs` | Script de lanzamiento con reintento sin FUSE. |
| `services/desktop_entry.rs` | Generación y reescritura del acceso `.desktop` (`StartupNotify`, `StartupWMClass`). |
| `services/integrity.rs` | Cálculo y verificación del checksum SHA-256 de los AppImages. |
| `services/validation.rs` | Validación de nombres, extensiones de ícono y rutas. |
| `platform/` | Código específico del sistema (permisos de archivo en Linux). |

## Flujos

### Importar

`pickAppImage` → `import_app`:

1. Verifica que el archivo exista y tenga extensión `.AppImage`.
2. Calcula el checksum SHA-256 del archivo de origen y genera un id.
3. Copia el archivo a `~/Applications/<id>.AppImage`.
4. Extrae metadatos de forma tolerante; copia el ícono a `~/.config/quicklink/icons/`.
5. Escribe el script en `~/.config/quicklink/bin/<id>.sh` y el `.desktop` en
   `~/.local/share/applications/quicklink-<id>.desktop`.
6. Añade la entrada al registro (con `categorias` vacías y `version_historial`
   vacío) y guarda con escritura atómica.

El archivo original no se mueve ni se modifica.

### Abrir

`open_app`:

1. Busca la entrada por id en el registro.
2. Valida que la ruta del script esté en `~/.config/quicklink/bin/`, la del
   AppImage en `~/Applications/` y la del `.desktop` en
   `~/.local/share/applications/`, mediante `ensure_managed_path`.
3. Si la entrada tiene `checksum`, verifica la integridad del AppImage y aborta
   si fue modificado o está corrupto.
4. Reescribe el script de lanzamiento.
5. Si el `.desktop` es antiguo (sin `StartupNotify`), lo regenera con
   `StartupWMClass` para que el gestor de ventanas asocie la ventana con su
   lanzador.
6. Lanza el `.desktop` con `gio launch`. Si `gio` no está disponible, ejecuta el
   script administrado; el script reintenta con `--appimage-extract-and-run` si
   el arranque normal termina en menos de 2 segundos (FUSE 2 ausente).

### Actualizar versión

`update_app_version`:

1. Valida que el archivo nuevo sea un `.AppImage` existente.
2. Reemplaza la copia administrada y vuelve a extraer solo la versión.
3. Añade la versión anterior a `version_historial` (sin duplicados).
4. Recalcula el checksum SHA-256 del nuevo AppImage.
5. Regenera el script y el `.desktop`, conservando el nombre, el ícono y las
   categorías personalizados por el usuario.

### Editar nombre e ícono

`update_app`:

1. Valida el nombre y la acción de ícono (`keep`, `reset` o `set`).
2. Para `reset`, vuelve a extraer el ícono del AppImage administrado; para
   `set`, valida la extensión y copia el archivo elegido.
3. Reescribe el `.desktop` y guarda el registro.

### Categorías

`update_app_categories`:

1. Busca la aplicación por id.
2. Reemplaza su lista de `categorias` y guarda el registro de forma atómica.

La interfaz muestra los chips de categoría y filtra en memoria; la creación de
categorías nuevas se mantiene en el estado de la sesión.

### Buscar y filtrar

El buscador y los chips de categoría se resuelven en `App.tsx` sobre la lista
que devuelve `list_apps`. No hay consulta adicional al backend.

### Eliminar

`delete_app`:

1. Valida que las rutas de AppImage, script, ícono y `.desktop` estén dentro de
   sus directorios administrados, y que el `.desktop` corresponda al id.
2. Borra los archivos administrados y quita la entrada del registro.
3. Guarda el registro de forma atómica.

## Seguridad

- Ninguna ruta se construye por concatenación de texto: se usa `PathBuf` y `join`.
- `ensure_managed_path` evita que una entrada manipulada del registro ejecute o
  borre archivos fuera de los directorios administrados.
- El checksum SHA-256 detecta AppImages modificados o corruptos antes de abrirlos.
- El registro se escribe con archivo temporal + `rename` y mantiene un `.bak`.
  Si está dañado o usa un esquema desconocido, la app arranca con valores por
  defecto y muestra un aviso sin sobrescribir los datos originales.
- El código específico de sistema permanece en `platform/`.
