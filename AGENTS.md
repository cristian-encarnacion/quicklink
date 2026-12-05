# Contexto del proyecto (Dev Maker)

> Generado automáticamente desde `.devmaker/`. Consulta archivos individuales bajo demanda según la tarea.
>
> **Correcciones locales de QuickLink:** si Dev Maker regenera este archivo, vuelve a aplicar las reglas de ámbito, ramas, gestor de paquetes y estilo de la sección «Flujo de trabajo».

## Proyecto
- **Nombre:** quicklink
- **Descripción:** QuickLink: gestor de AppImages para Linux con Tauri 2, Rust, React 19, TypeScript y Vite. Este repositorio es el proyecto activo: `src/` (frontend) y `src-tauri/` (backend) son código propio y se editan aquí. La prohibición de tocar código de Dev Maker aplica a su propio repositorio, no a QuickLink. Gestor de paquetes: npm. Ramas: una por cambio.
- **Estado:** activo
- **Stack:** Tauri 2, Rust, React 19, TypeScript, Vite, Vitest
- **Comandos:** `build`: `npm run build` · `dev`: `npm run dev` · `format`: `cargo fmt` · `tauri-build`: `npm run tauri build` · `tauri-dev`: `npm run tauri dev` · `test`: `npm test` · `test-backend`: `cd src-tauri && cargo test`

## Recursos en `.devmaker/` (carga bajo demanda)
Si necesitas detalle de una regla, skill o design system, lee su archivo en `.devmaker/` o consulta el MCP `dev-maker` únicamente cuando la tarea lo requiera.

### Reglas activas (`.devmaker/reglas/`)
- `archivo-gitignore.md` — Si el proyecto no tiene .gitignore, créalo antes del primer commit, adaptado al tipo de proyecto. Incluye siempre los secretos (.env), la...
- `crear-tarea.md` — Cada cambio o planificación que siga un plan debe crear una tarea con el MCP de dev-maker antes de empezar. La tarea describe el cambio o...
- `dependencias-y-versiones.md` — Usa pnpm como gestor de paquetes por defecto. No mezcles gestores: si el proyecto ya usa npm o yarn, respeta su lockfile y no introduzcas...
- `jerarquia-de-instrucciones.md` — Si dos instrucciones se contradicen, aplicar este orden:
- `operaciones-sensibles.md` — Antes de ejecutar una operación sensible, pide confirmación explícita al usuario. No la ejecutes por iniciativa propia aunque parezca par...
- `ramas.md` — Cada cambio, sea feat, fix, refactor, docs, chore u otro, debe hacerse en una rama aparte. Nunca se trabaja directamente sobre main.
- `un-commit-por-cambio-logico.md` — Cada funcionalidad o cambio lógico va en su propio commit. Añade los archivos por nombre (git add archivo) y confirma con git commit.
- `versionado.md` — Cada cambio debe ajustar la versión en el archivo de versión del stack del proyecto (package.json, Cargo.toml, pyproject.toml u otro) seg...

### Skills activas (`.devmaker/skills/`)
- `buenas-practicas.md` — Reglas de código limpio para cualquier proyecto: archivos y funciones pequeños, una responsabilidad por archivo, nombres claros y sin sob...
- `convenciones-proyecto.md` — Convenciones transversales para cualquier proyecto: no introducir código legacy, mantener código legible y modular, usar pnpm y versiones...
- `despliegue.md` — Reglas para llevar código a entornos de prueba y producción: configuración y secretos por entorno, integración continua, despliegues reve...
- `documentacion.md` — Reglas para documentar proyectos de software: README, CHANGELOG, comentarios de código, decisiones de arquitectura y archivos para agente...
- `git-github.md` — Reglas de Git y GitHub: commits, ramas, pull requests, .gitignore, versionado, releases y GitHub Actions. Usar al hacer commit, crear ram...
- `pruebas.md` — Estrategia y reglas de pruebas automáticas: qué probar, cómo organizarlas y cuándo escribirlas. Usar al añadir funcionalidad, corregir un...
- `revision-final.md` — Lista de verificación antes de dar un trabajo por terminado, hacer commit o abrir un pull request: cambios enfocados, tamaño y estructura...
- `seguridad.md` — Reglas y revisión de seguridad al escribir o revisar código: secretos, validación de entradas, rutas y comandos, dependencias y referenci...
- `sistema-diseno.md` — Reglas para crear y mantener un sistema de diseño: tokens, componentes compartidos, temas, versionado y documentación. Usar al definir co...

### Design Systems activos (`.devmaker/design-systems/`)
- `kivora-tc.md` — Base: sistema Kivora TC y maqueta "Escritorio Fedora Kivora". Aplica a web, escritorio, móvil y CLI.

- **Diagramas** (`.devmaker/diagramas/`, MCP `diagramas_listar` / `diagrama_obtener`): `principal` (Diagrama principal).

## Flujo de trabajo en QuickLink
- **Ámbito:** trabaja solo dentro de este repositorio. Aquí `src/` y `src-tauri/` son código propio de QuickLink y sí se editan. La prohibición de tocar código o datos internos aplica al producto Dev Maker (su repositorio, sus `crates/` y `dev-maker.db`), no a este proyecto.
- **Ramas:** cada cambio va en una rama propia (`tipo/nombre`, por ejemplo `chore/orden-p0`). Nunca trabajes directamente sobre `main`. Usa ramas normales con `git switch -c`; no crees worktrees adicionales.
- **Commits:** un commit por cambio lógico; añade archivos por nombre. El `git push` lo hace el usuario, no el agente.
- **Gestor de paquetes:** usa **npm** y `package-lock.json`. No uses pnpm, yarn ni crees otros lockfiles.
- **Estilo:** TypeScript/JS con 2 espacios; Rust con `rustfmt`.
- **Comprobaciones antes de terminar:** `npx tsc --noEmit`, `npm test`, `cd src-tauri && cargo test` y `cd src-tauri && cargo fmt --check`.
- **Modularidad y buenas prácticas:** mantén archivos pequeños (máximo 300-400 líneas), aplica responsabilidad única (SOLID), evita tipos opacos y añade pruebas al modificar contratos.
- **Rust / Cargo:** ejecuta `cargo check` incremental tras cada módulo; evita múltiples `cargo check`/`test` en paralelo sobre el mismo `target/`.
- **MCP `dev-maker`:** usa sus herramientas para tareas, diagramas, BD, reglas, skills y diseño; no simules herramientas inexistentes.
