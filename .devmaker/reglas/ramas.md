# Regla

Cada cambio, sea feat, fix, refactor, docs, chore u otro, debe hacerse en una rama aparte. Nunca se trabaja directamente sobre `main`.

Formato del nombre:

```
<tipo>/<nombre>
```

Tipos permitidos:

- `feat/`: funcionalidad nueva (`feat/login-google`).
- `fix/`: corrección de errores (`fix/crash-al-guardar`).
- `refactor/`: cambios internos sin cambiar el comportamiento (`refactor/separar-parser`).
- `docs/`: solo documentación (`docs/readme-instalacion`).
- `chore/`: tareas de mantenimiento, dependencias o configuración (`chore/actualizar-vite`).

Reglas del nombre:

- Usar minúsculas, números y guiones; sin espacios ni tildes.
- Describir el cambio en pocas palabras.
- Una rama por cambio. Si el trabajo crece, dividirlo en ramas separadas.

Cuando el proyecto declare su propio flujo en `AGENTS.md`, `CLAUDE.md` o `CONTRIBUTING.md`, manda ese.