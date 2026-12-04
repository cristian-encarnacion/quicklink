---
name: git-github
description: Reglas de Git y GitHub: commits, ramas, pull requests, .gitignore, versionado, releases y GitHub Actions. Usar al hacer commit, crear ramas, abrir o revisar pull requests, preparar una release, configurar un flujo de GitHub Actions o crear un repositorio.
---

# Git y GitHub

Si el proyecto define su propio flujo en `AGENTS.md`, `CLAUDE.md` o un `CONTRIBUTING.md`, o si una regla global de Dev Maker lo exige, manda eso. Antes de hacer commit, la revisión del cambio la define `revision-final`.

## Reglas de oro

- No hacer push, merge ni tag sin que se pida o sin que el flujo del proyecto lo exija.
- Nunca usar `--force` en una rama compartida ni en `main`. Reescribir historial solo en ramas propias que nadie más usa.
- Nunca saltarse las comprobaciones con `--no-verify` para que algo pase.
- No ejecutar acciones destructivas (`reset --hard`, `clean -fd`, borrar ramas con trabajo sin fusionar) sin confirmarlo antes.

## Antes de cada commit

1. Revisar `git status` y `git diff`. Añadir los archivos por nombre; no usar `git add .` a ciegas.
2. Buscar secretos, archivos locales y restos de depuración en lo que se va a subir (ver `seguridad`).
3. Confirmar que el commit contiene un solo cambio lógico.

## Mensajes de commit

- Idioma: el del historial del proyecto. En un proyecto nuevo, español.
- Formato: `tipo: descripción corta`, en una línea de máximo 72 caracteres, sin punto final.
- Tipos: `feat` (algo nuevo), `fix` (corrección), `refactor`, `docs`, `test`, `style`, `chore` (mantenimiento, dependencias, configuración) y `ci`.
- Describir qué hace el cambio en modo imperativo ("agrega", "corrige"), no lo que se hizo ("arreglos varios").
- Si el porqué no es obvio, explicarlo en el cuerpo, separado por una línea en blanco. El diff ya dice qué cambió; el mensaje dice por qué.
- Un commit por cambio lógico. No mezclar una corrección con un refactor ni con formato.
- Prohibidos los mensajes sin significado: `wip`, `cambios`, `update`, y `fix` cuando va solo. `fix: corrige el cálculo de totales` sí vale.

## Ramas

- `main` siempre debe compilar y funcionar. Nada a medio hacer.
- Salvo que una regla global o del proyecto exija rama para todo cambio, en un proyecto de una sola persona los cambios pequeños pueden ir directo a `main`. Lo grande, arriesgado o que tarde varios días va en una rama.
- Nombres: `tipo/descripcion-corta` en minúsculas y con guiones (`feat/exportar-json`, `fix/ruta-windows`).
- Ramas cortas: se fusionan pronto y se borran después. Una rama viva durante semanas acaba en conflictos.
- Antes de fusionar, traer los cambios de `main` a la rama y resolver los conflictos allí.

## Pull requests

- Pequeños y con un solo propósito. Si pasa de unos cientos de líneas, preguntarse si se puede partir.
- Título con el mismo formato que un commit.
- Descripción con tres cosas: qué cambia, por qué y cómo se probó. Si hay capturas de interfaz, incluirlas.
- Enlazar el issue que resuelve (`Closes #12`) cuando exista.
- Responder a cada comentario de revisión, con un cambio o con una razón.
- Preferir "squash" cuando la rama tiene muchos commits de trabajo; conservar los commits cuando cada uno ya es un cambio limpio.

## `.gitignore` y archivos que no se suben

- Crear el `.gitignore` antes del primer commit, no después.
- Siempre fuera: secretos y `.env`, dependencias (`node_modules`), salidas de compilación (`target`, `dist`, `build`), archivos del sistema y del editor, y datos locales de la app.
- Se suben los archivos de bloqueo (`Cargo.lock`, `package-lock.json`).
- No subir binarios ni archivos pesados al repositorio. Los instaladores van en las releases; si un recurso grande es imprescindible, usar Git LFS.
- Un archivo ya subido por error sigue en el historial aunque se borre. Si es un secreto, se rota (ver `seguridad`).

## Versionado y releases

- Versiones con SemVer: `MAYOR.MENOR.PARCHE`. Parche para correcciones, menor para funciones nuevas compatibles, mayor para cambios que rompen.
- La versión se define en un solo lugar del proyecto y de ahí se propaga.
- Cada release lleva un tag `vMAYOR.MENOR.PARCHE` y notas de qué cambió. Mantener el `CHANGELOG` actualizado si el proyecto lo tiene.
- Los instaladores se publican como archivos de la release, con el sistema en el nombre (Windows, Linux, macOS).
- Una release se prueba antes de publicarla; si algo falla, se corrige con una versión nueva, no se reescribe un tag ya publicado.

## GitHub Actions

- Un flujo, un propósito (comprobaciones, compilación, release). Archivos pequeños y con nombre claro en `.github/workflows/`.
- Comprobaciones en cada pull request: formato, linter, tipos y pruebas, los mismos comandos que se usan en local.
- Para apps de escritorio: compilar en una máquina por sistema (Windows, Linux, macOS), como pide la skill `escritorio`.
- Secretos solo en los secretos de GitHub, nunca en el archivo del flujo ni en los logs.
- Permisos mínimos para el token del flujo (`permissions:` explícito, solo lectura por defecto).
- Fijar las acciones de terceros a una versión concreta, no a `main` ni a `latest`.
- Guardar en caché las dependencias para acelerar las compilaciones.

## Repositorios nuevos y públicos

- Un repositorio nuevo empieza con `README`, `.gitignore` y licencia.
- Antes de hacer público un repositorio, aplicar la lista "Antes de publicar un repositorio" de `seguridad`.
- Nombres de repositorio en minúsculas y con guiones, descriptivos y estables.
