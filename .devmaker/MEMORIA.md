# Memoria persistente del proyecto (Agentes)

> Archivo persistente gestionado por los agentes de programación (OpenCode / Claude Code). Dev Maker **no** sobrescribe este archivo al regenerar `.devmaker/CONTEXTO.md`.
> Actualízalo cuando descubras arquitectura clave, comandos verificados, convenciones o decisiones técnicas para no re-analizar el proyecto desde cero en la siguiente sesión.

## Arquitectura y módulos clave

- App de escritorio para Linux: Tauri 2 + React 19 + TypeScript + Vite, con backend Rust en `src-tauri/src/`.
- Los comandos Tauri viven en `src-tauri/src/commands/`, divididos por responsabilidad (`list`, `categories`, `open`, `import`, `update`, `delete`, `paths`).
- El frontend separa componentes (`src/app/`) de lógica pura (`src/lib/`) e invocaciones IPC (`src/lib/ipc.ts`).
- Persistencia en un store JSON atómico con copia `.bak`; paquetes `.deb`, `.rpm` y `.AppImage` (decisiones 0003 y 0004).

## Convenciones y comandos verificados

- Gestor de paquetes: **npm** (`package-lock.json`). No introducir pnpm ni yarn.
- Tipos y pruebas del frontend: `npx tsc --noEmit` y `npm test`.
- Backend: `cd src-tauri && cargo fmt --check && cargo test`.
- Build y empaquetado: `npm run tauri build`.
- No hay CI/CD: ejecutar esas comprobaciones en local antes de cada commit y antes de preparar una release.

## Decisiones técnicas y estado actual

- Workflow de GitHub Actions eliminado el 2026-12-07; las releases se preparan y publican manualmente con un tag `v*`.
- CodeRabbit se configura con `reviews.auto_review` en `.coderabbit.yaml`; no se dispara desde CI.
- Versión única en `package.json`; `scripts/sync-version.mjs` sincroniza `src-tauri/Cargo.toml` y `npm run build` falla si no coinciden.
