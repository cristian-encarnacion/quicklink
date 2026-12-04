# Arquitectura de QuickLink

Mapa de módulos y flujos. La lógica de negocio vive en Rust; React solo pinta
y pide. Las decisiones de diseño están en [docs/decisiones/](decisiones/).

## Mapa de módulos

### Interfaz (`src/`)

| Archivo | Responsabilidad |
|---|---|
| `src/main.tsx` | Arranque de React y carga de tokens de estilo. |
| `src/app/App.tsx` | Lista de apps y flujos de importar, abrir, editar, actualizar y eliminar. |
| `src/app/TitleBar.tsx` | Barra de título propia: arrastre de ventana, tema y controles de ventana. |
| `src/app/useWindowFocus.ts` | Detecta si la ventana tiene el foco del sistema. |
| `src/app/app.css` | Estilos de componentes (tarjetas, botones, modales, barra de título). |
| `src/lib/ipc.ts` | Único lugar que llama a `invoke`; expone funciones tipadas al resto de la interfaz. |
| `src/styles/tokens.css` | Tokens de Kivora TC (colores, tipografías, movimiento, claro/oscuro). |

### Backend (`src-tauri/src/`)

| Módulo | Responsabilidad |
|---|---|
| `lib.rs` | Registro de comandos Tauri y estado inicial del aviso del registro. |
| `commands/apps.rs` | Comandos expuestos a la interfaz y validación de rutas administradas. |
| `store/` | Registro JSON: esquema, lectura tolerante, escritura atómica y `.bak`. |
| `services/copy.rs` | Copia del AppImage y permisos de ejecución. |
| `services/metadata.rs` | Extracción tolerante de nombre, versión e ícono desde el AppImage. |
| `services/icons.rs` | Copia y borrado de íconos administrados. |
| `services/launcher_script.rs` | Script de lanzamiento con reintento sin FUSE. |
| `services/desktop_entry.rs` | Generación y reescritura del acceso `.desktop`. |
| `services/validation.rs` | Validación de nombres, extensiones de ícono y rutas. |
| `platform/` | Código específico del sistema (permisos de archivo en Linux). |

## Flujos

### Importar

`pickAppImage` → `import_app`:

1. Verifica que el archivo exista y tenga extensión `.AppImage`.
2. Genera un id y copia el archivo a `~/Applications/<id>.AppImage`.
3. Extrae metadatos de forma tolerante; copia el ícono a `~/.config/quicklink/icons/`.
4. Escribe el script en `~/.config/quicklink/bin/<id>.sh` y el `.desktop` en
   `~/.local/share/applications/quicklink-<id>.desktop`.
5. Añade la entrada al registro y guarda con escritura atómica.

El archivo original no se mueve ni se modifica.

### Abrir

`open_app`:

1. Busca la entrada por id en el registro.
2. Valida que la ruta del script esté en `~/.config/quicklink/bin/` y la del
   AppImage en `~/Applications/` mediante `ensure_managed_path`.
3. Reescribe el script de lanzamiento y lo ejecuta.
4. El script intenta el arranque normal; si el proceso termina en menos de
   2 segundos, reintenta con `--appimage-extract-and-run` (FUSE 2 ausente).

### Actualizar versión

`update_app_version`:

1. Valida que el archivo nuevo sea un `.AppImage` existente.
2. Reemplaza la copia administrada y vuelve a extraer solo la versión.
3. Regenera el script y el `.desktop`, conservando el nombre y el ícono
   personalizados por el usuario.

### Editar nombre e ícono

`update_app`:

1. Valida el nombre y la acción de ícono (`keep`, `reset` o `set`).
2. Para `reset`, vuelve a extraer el ícono del AppImage administrado; para
   `set`, valida la extensión y copia el archivo elegido.
3. Reescribe el `.desktop` y guarda el registro.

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
- El registro se escribe con archivo temporal + `rename` y mantiene un `.bak`.
  Si está dañado o usa un esquema desconocido, la app arranca con valores por
  defecto y muestra un aviso sin sobrescribir los datos originales.
- El código específico de sistema permanece en `platform/`.
