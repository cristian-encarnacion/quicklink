# Contexto del proyecto (QuickLink)

## Proyecto
- **Nombre:** quicklink
- **Estado:** activo
- **Versión:** 1.0.0
- **Descripción:** Gestor de AppImages para Linux (Tauri 2 + React + TypeScript + Vite)

## Reglas del proyecto

| Regla | Descripción |
|-------|-------------|
| `.gitignore` | Creado en la raíz. Ignora `node_modules/`, `dist/`, `src-tauri/target/`, `src-tauri/gen/`, `.env`, paquetes `.rpm`/`.deb`/`.AppImage`, y archivos de IDE/OS. |
| Ramas | Cada cambio (feat, fix, refactor, docs, chore) se hace en una rama aparte. Nunca se trabaja directamente sobre `main`. |
| Commits | Un cambio lógico por commit. Añadir archivos por nombre (`git add archivo`) y hacer `git commit`. |
| Versión | La versión vive en `package.json` y se sincroniza con `Cargo.toml` vía `scripts/sync-version.mjs`. Cambiarla con `npm version <nueva>`. |
| Gestor de paquetes | El proyecto usa `npm` (no mezclar con pnpm o yarn). |

## Estructura del proyecto

- `src/`: interfaz (React + TypeScript + Vite)
  - `app/`: arranque y componentes base (`App.tsx`, `TitleBar.tsx`, `useWindowFocus.ts`, `app.css`)
  - `lib/ipc.ts`: único lugar que llama a `invoke`; expone funciones tipadas
  - `styles/tokens.css`: tokens de estilo (Kivora TC)
  - `main.tsx`: punto de entrada de React
  - `vite-env.d.ts`: tipos de Vite
- `src-tauri/`: backend en Rust y configuración de Tauri
  - `src/`: comandos, servicios, store, plataforma
  - `capabilities/`: capacidades de Tauri
  - `icons/`: íconos de la aplicación
  - `tauri.conf.json`: configuración de Tauri (lee versión de `package.json`)
  - `Cargo.toml`: manifiesto Rust (versión sincronizada con `package.json`)
- `scripts/`: utilidades de build y empaquetado
  - `sync-version.mjs`: sincroniza versión entre `package.json` y `Cargo.toml`
  - `postinstall-linux.sh`: postinstalación para .rpm/.deb
  - `inject-deb-postinst.sh`: inyecta postinst al .deb tras el build
- `docs/`: documentación
  - `arquitectura.md`: mapa de módulos y flujos
  - `decisiones/`: ADR (0001-0004)
- `index.html`, `README.md`, `CHANGELOG.md`, `AGENTS.md`, `LICENSE`

## Flujo de trabajo

1. Crea una rama aparte para cada cambio.
2. Modifica el código siguiendo las reglas anteriores.
3. Actualiza la documentación afectada (`README.md`, `CHANGELOG.md`, `docs/`).
4. Bumpa la versión si corresponde (`npm version <nueva>`).
5. Commit con los archivos afectados.
6. Abre un pull request hacia `main`.

## Límite estricto

Trabaja solo dentro de este proyecto. No accedas a archivos internos de Dev Maker (`crates/*`, `src-tauri/*` del servidor dev-maker, `dev-maker.db`).
