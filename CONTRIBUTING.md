# Contribuir a QuickLink

Gracias por interesarte en contribuir a QuickLink. Este documento explica cómo participar.

## Antes de empezar

1. Lee `AGENTS.md` para conocer el contexto del proyecto y sus reglas.
2. Crea una rama aparte para cada cambio (rama de feature, fix, docs, etc.). Nunca trabajes directamente sobre `main`. Usa una rama normal con `git switch -c`; no crees worktrees adicionales.
3. Cada cambio lógico va en su propio commit. Añade los archivos por nombre (`git add archivo`) y haz `git commit`.
4. Usa npm y `package-lock.json`; no mezcles pnpm ni yarn.

## Cómo contribuir

### 1. Fork y rama

Haz fork del repositorio, clónalo y crea una rama descriptiva:

```bash
git checkout -b feat/descripcion-del-cambio
# o
git checkout -b fix/descripcion-del-cambio
```

### 2. Desarrollo

Requisitos: Node.js, npm, Rust estable, Cargo y las dependencias de sistema de Tauri 2.

```bash
npm install
npm run tauri dev
```

Antes de construir, la versión se sincroniza automáticamente:

```bash
npm run build          # ejecuta prebuild (sync-version.mjs --check)
```

### 3. Documentación

Si tu cambio afecta al comportamiento, rutas, comandos o empaquetado, actualiza:

- `README.md`
- `CHANGELOG.md` (sección `[Sin publicar]`)
- `docs/` si corresponde

### 4. Pruebas

- Frontend: `npm test` y `npm run build` (incluye `tsc` y `vite build`)
- Backend: `cd src-tauri && cargo test`
- Formato: `cd src-tauri && cargo fmt --check`

No hay CI: ejecuta estas comprobaciones en local antes de abrir el pull request.

### 5. Commit y pull request

```bash
git add <archivos>
git commit -m "tipo: descripción breve"
git push origin tu-rama
```

Luego abre un pull request hacia `main`.

## Versiones

La versión vive en `package.json`. `tauri.conf.json` la lee y `npm run build` comprueba que `src-tauri/Cargo.toml` esté sincronizada. Para cambiarla:

```bash
npm version <nueva-versión>
```

## Código de conducta

Sé respetuoso, constructivo y claro en issues, pull requests y discusiones.
