# QuickLink

QuickLink es una aplicación de escritorio para Linux que gestiona archivos `.AppImage`: importa aplicaciones, las copia a una ubicación administrada, crea accesos en el menú y permite abrirlas, editarlas, actualizarlas y eliminarlas sin modificar el archivo original.

> Versión actual: **1.2.0**. Antes de instalar, revisa [Estado de pruebas](#estado-de-pruebas).

## Funcionalidades

- **Importar** un `.AppImage`: copia el archivo a `~/Applications`, extrae nombre, versión, ícono y `StartupWMClass`, crea el acceso al menú y registra la app. El archivo original no se mueve ni se borra.
- **Abrir** mediante el `.desktop` administrado (con `gio launch`), con reintento automático sin FUSE 2.
- **Verificar integridad**: calcula y comprueba el checksum SHA-256 del AppImage antes de abrirlo.
- **Editar** nombre e ícono, o restablecer el ícono predeterminado.
- **Actualizar** la versión reemplazando la copia administrada y conservando el nombre y el ícono personalizados; las versiones anteriores quedan en el historial.
- **Eliminar** la copia, el ícono, el script y el acceso al menú administrados, con confirmación.
- **Categorías** por aplicación, con filtros y chips en la lista. Las categorías creadas se guardan aunque todavía no estén asignadas a una aplicación.
- **Idioma** español/inglés con preferencia persistente.
- **Tema** claro/oscuro.

## Requisitos para ejecutar

- Linux de 64 bits.
- WebKitGTK 4.1 y GTK 3 proporcionados por el sistema.
- Para abrir AppImages administradas: FUSE 2 (en Fedora, paquete `fuse-libs`; en Debian/Ubuntu, `libfuse2`). Si falta, QuickLink reintenta con `--appimage-extract-and-run`.

## Instalación

Los paquetes se generan en `src-tauri/target/release/bundle/`.

### Fedora y familia RPM

```bash
sudo dnf install ./QuickLink-<versión>-1.x86_64.rpm
```

El paquete declara `fuse-libs` como dependencia.

Después de instalar, si el ícono no aparece en el menú de aplicaciones, ejecute:

```bash
sudo sh scripts/postinstall-linux.sh
# o equivalentemente:
sudo gtk-update-icon-cache /usr/share/icons/hicolor
sudo update-desktop-database /usr/share/applications
```

### Debian, Ubuntu y familia DEB

```bash
sudo apt install ./QuickLink_<versión>_amd64.deb
```

El paquete recomienda `libfuse2`, pero no lo exige.

El paquete que sale de `npm run tauri build` no actualiza la caché por sí
solo. Para que la instalación sea «instalar y olvidarse», inyecte el
`postinst` después de cada build:

```bash
bash scripts/inject-deb-postinst.sh
```

Eso añade al `.deb` un script que actualiza la caché de íconos y la base de
datos de `.desktop` al instalar. Si no se inyectó, ejecute
`sudo sh scripts/postinstall-linux.sh` después de la instalación.

### Cualquier distribución (AppImage)

```bash
chmod +x QuickLink_<versión>_amd64.AppImage
./QuickLink_<versión>_amd64.AppImage
```

Si el sistema no tiene FUSE 2:

```bash
./QuickLink_<versión>_amd64.AppImage --appimage-extract-and-run
```

## Uso

1. Pulsa **Importar** y elige un archivo `.AppImage`. QuickLink copia el archivo a `~/Applications`, extrae nombre, versión e ícono, crea el acceso en el menú y registra la app. El archivo original no se mueve ni se borra.
2. **Abrir** lanza el `.desktop` administrado con `gio launch`; si `gio` no está disponible, ejecuta el script administrado. Antes de lanzar, verifica el checksum SHA-256 del AppImage.
3. **Editar** cambia el nombre y el ícono (PNG, SVG, SVGZ, XPM, JPG, JPEG, WEBP, ICO, BMP) o restablece el ícono predeterminado. En el mismo diálogo puedes asignar categorías y consultar el historial de versiones.
4. **Actualizar** reemplaza la copia administrada por un AppImage nuevo y conserva el nombre, el ícono y las categorías personalizadas.
5. **Eliminar** borra la copia, el ícono, el script y el acceso al menú administrados. Pide confirmación.
6. Usa los **chips de categoría** para filtrar la lista. El botón de idioma alterna español/inglés y recuerda la elección.

## Rutas de datos

- `~/Applications/<id>.AppImage`: copia administrada del AppImage.
- `~/.config/quicklink/quicklink-store.json`: registro de aplicaciones.
- `~/.config/quicklink/quicklink-store.json.bak`: respaldo del registro.
- `~/.config/quicklink/icons/<id>.<ext>`: íconos personalizados.
- `~/.config/quicklink/bin/<id>.sh`: script de lanzamiento.
- `~/.local/share/applications/quicklink-<id>.desktop`: acceso al menú.

## Desarrollo

Requisitos: Node.js, npm, Rust estable, Cargo y las dependencias de sistema de Tauri 2 (ver la [guía de prerrequisitos](https://v2.tauri.app/start/prerequisites/)).

```bash
npm install
npm run tauri dev
npm test
npm run build
cd src-tauri && cargo test
```

No hay CI: ejecuta estas comprobaciones en local antes de abrir un pull request.

Generar los tres paquetes:

```bash
npm run tauri build
```

La versión vive en `package.json`. `tauri.conf.json` la lee desde ahí y `npm run build` comprueba que `src-tauri/Cargo.toml` esté sincronizado; para cambiarla:

```bash
npm version <nueva-versión>
```

## Actualizaciones automáticas

QuickLink **no incluye** auto-actualizaciones por ahora. El plugin `tauri-plugin-updater` se retiró porque no había clave pública, endpoint de publicación ni interfaz que lo usara. Las versiones nuevas se distribuyen e instalan manualmente.

Cuando exista un canal de publicación, se puede reintroducir el updater con su clave pública (`TAURI_SIGNING_PRIVATE_KEY`) y su endpoint, y documentar el flujo en esta sección.

## Estado de pruebas

- **Fedora 44:** los tres paquetes se generaron. Se verificó que el `.rpm` declara `fuse-libs` y que el `.deb` conserva sus dependencias de WebKitGTK/GTK y recomienda `libfuse2`.
- **Instalación real:** no se instalaron los paquetes con el gestor de paquetes del sistema en esta máquina; la verificación se hizo sobre los paquetes generados.
- **Debian/Ubuntu:** el `.deb` se generó, pero no se instaló ni se ejecutó en una distro de esa familia.
- **AppImage fuera de Fedora:** no probado.
- La prueba de instalación y ejecución en al menos dos familias de distros sigue pendiente.

## Estructura

- `src/`: interfaz (React + TypeScript + Vite).
  - `src/app/`: arranque y componentes base.
  - `src/lib/ipc.ts`: único lugar que llama a `invoke`.
  - `src/lib/i18n.ts`: traducciones español/inglés.
  - `src/styles/tokens.css`: tokens de estilo (Kivora TC).
- `src-tauri/`: backend en Rust y configuración de Tauri.
- `scripts/sync-version.mjs`: sincroniza la versión entre `package.json` y `Cargo.toml`.
- `docs/decisiones/`: decisiones de arquitectura (ADR).
- `docs/arquitectura.md`: mapa de módulos y flujos.

## Licencia

MIT.
