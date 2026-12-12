<div align="center">
  <img src="public/logo.svg" alt="QuickLink" width="84" height="84" />
  <h1>QuickLink</h1>
  <p>
    Gestor de aplicaciones <code>.AppImage</code> para Linux con integración de escritorio, verificación SHA-256 y arquitectura nativa en Rust.
  </p>
  <p>
    <strong>Versión 1.3.0</strong> · Licencia MIT · Tauri 2 + Rust + React + Tailwind CSS v4
  </p>
</div>

---

## Qué hace QuickLink

QuickLink organiza tus archivos `.AppImage` y ejecutables de Linux en un solo catálogo sin mover ni alterar los archivos originales:

- **Importar con seguridad:** copia `.AppImage` o ejecutables de Linux (binarios ELF, `.bin`, `.run`, `.sh` o archivos ejecutables sin extensión) de forma atómica a `~/Applications`, calcula su checksum **SHA-256**, extrae metadatos en AppImages y genera su script lanzador y acceso `.desktop`.
- **Ejecutar con respaldo sin FUSE 2:** abre cada aplicación a través de `gio launch` (o el script administrado si `gio` no está presente) y reintenta automáticamente con `--appimage-extract-and-run` en AppImages cuando FUSE 2 no está disponible.
- **Verificar integridad:** valida el hash SHA-256 del binario administrado antes de cada ejecución.
- **Actualizar versiones con historial:** reemplaza el binario conservando nombre, ícono y categorías personalizadas, y guarda las versiones anteriores en `version_historial`.
- **Organizar por categorías y búsqueda instantánea:** crea, edita o elimina categorías desde la barra lateral o busca en tiempo real con `Ctrl+K`.
- **Interfaz JetBrains Islands (`Dark` / `Light`) y bilingüe (`ES` / `EN`):** ventana de `1200×720` con preferencia persistente de tema e idioma.

## Requisitos del sistema

### Para usar los paquetes compilados
- **Sistema operativo:** Linux x86_64.
- **Bibliotecas de escritorio:** WebKitGTK 4.1 y GTK 3.
- **FUSE 2 (recomendado):** `fuse-libs` en Fedora/RHEL o `libfuse2` en Debian/Ubuntu. Si no está instalado, QuickLink activa el modo `--appimage-extract-and-run` automáticamente.

### Para compilar desde código fuente
- **Rust estable** y **Cargo** (backend completo en Rust, sin servidor Node.js).
- **Node.js** (`>= 22.22.2`) y **npm** (solo para construir el bundle estático del frontend con Vite).
- Dependencias de sistema de [Tauri 2](https://v2.tauri.app/start/prerequisites/).

## Instalación

Los instaladores generados por `npm run tauri build` quedan en `src-tauri/target/release/bundle/`:

### Fedora y familia RPM

```bash
sudo dnf install ./QuickLink-1.3.0-1.x86_64.rpm
```

Si el ícono no aparece de inmediato en el menú de aplicaciones:

```bash
sudo sh scripts/postinstall-linux.sh
```

### Debian, Ubuntu y familia DEB

```bash
sudo apt install ./QuickLink_1.3.0_amd64.deb
```

Para que el paquete `.deb` actualice la caché de íconos y `.desktop` automáticamente al instalarse:

```bash
bash scripts/inject-deb-postinst.sh
```

### AppImage universal

```bash
chmod +x QuickLink_1.3.0_amd64.AppImage
./QuickLink_1.3.0_amd64.AppImage
```

Si el sistema carece de FUSE 2:

```bash
./QuickLink_1.3.0_amd64.AppImage --appimage-extract-and-run
```

## Rutas de datos administradas

QuickLink mantiene todos los archivos bajo rutas estrictamente confinadas y validadas:

| Recurso | Ruta |
|---|---|
| Binarios administrados | `~/Applications/<id>[.AppImage]` |
| Registro principal | `~/.config/quicklink/quicklink-store.json` |
| Copia de respaldo | `~/.config/quicklink/quicklink-store.json.bak` |
| Íconos personalizados | `~/.config/quicklink/icons/<id>.<ext>` |
| Scripts lanzadores | `~/.config/quicklink/bin/<id>.sh` |
| Accesos de escritorio | `~/.local/share/applications/quicklink-<id>.desktop` |

## Arquitectura

El proyecto implementa un **Monolito Modular por Dominios + Capa de Aplicación Única** siguiendo principios **SOLID**:

- **Backend 100% Rust (`src-tauri/src/`):**
  - `domains/`: entidades, invariantes y puertos de los dominios `apps` y `categories` sin dependencias de infraestructura.
  - `application/`: capa de aplicación única (`AppUseCases` + `use_cases/*`) que orquesta los casos de uso mediante inversión de dependencias.
  - `infrastructure/`: adaptadores concretos de persistencia atómica JSON, rutas confinadas y sistema Linux.
  - `presentation/`: comandos Tauri IPC delgados que delegan directamente en `Arc<dyn AppUseCases>`.
- **Frontend (`src/`):** React 19 + TypeScript + Tailwind CSS v4 con el sistema de diseño **JetBrains Islands Dark / Islands Light**, organizado en `shell/`, `domains/` y `application/`.

Consulta el detalle completo de capas, flujos y módulos en [docs/arquitectura.md](docs/arquitectura.md) y las decisiones técnicas en [docs/decisiones/](docs/decisiones/).

## Desarrollo y pruebas

```bash
npm install
npm run tauri dev
```

Verificaciones locales recomendadas antes de abrir un Pull Request:

```bash
npm test                  # Pruebas unitarias frontend (Vitest)
npm run lint              # Verificación estricta de tipos TypeScript
npm run build             # Validación de versión + build estático Vite
cd src-tauri && cargo test
cd src-tauri && cargo fmt --check
```

## Documentación adicional

- [Arquitectura y flujos del sistema](docs/arquitectura.md)
- [Política de seguridad](SECURITY.md)
- [Guía para contribuir](CONTRIBUTING.md)
- [Historial de cambios](CHANGELOG.md)

## Licencia

Distribuido bajo la licencia [MIT](LICENSE).
