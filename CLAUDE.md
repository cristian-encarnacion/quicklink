# quicklink · Guía Claude Code (Dev Maker)

@AGENTS.md

> Si el cliente no expande `@AGENTS.md`, lee `AGENTS.md` y el índice bajo `.devmaker/` (`reglas/`, `skills/`, `design-systems/`, `diagramas/`) solo cuando la tarea lo necesite.

- Ámbito: este repositorio es QuickLink. `src/` y `src-tauri/` son código propio y sí se editan. La prohibición aplica al producto Dev Maker (su repositorio, `crates/` y `dev-maker.db`).
- Ramas: una rama por cambio (`tipo/nombre`), nunca directamente en `main`. No crees worktrees adicionales.
- Gestor de paquetes: npm. No uses pnpm ni crees otros lockfiles.
- Estilo: TypeScript/JS con 2 espacios; Rust con `rustfmt`.
