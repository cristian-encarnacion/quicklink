---
name: convenciones-proyecto
description: Convenciones transversales para cualquier proyecto: no introducir código legacy, mantener código legible y modular, usar pnpm y versiones exactas en desarrollo, indentación de 4 espacios, comentarios útiles, .gitignore por stack y Docker cuando hay servicios. Usar al iniciar un proyecto, añadir dependencias, tocar código existente o preparar el entorno local.
---

# Convenciones del proyecto

Esta skill fija lo que suele quedar fuera de las demás: no extender código legacy, mantener el código legible y separado por módulos, usar un solo gestor de paquetes, fijar las herramientas de desarrollo, crear el `.gitignore` según el stack y contenerizar cuando hay servicios.

Para lo transversal, remite a otras skills: tamaño y responsabilidad en `buenas-practicas`, comentarios y documentación en `documentacion`, `.gitignore` en la regla `Archivo .gitignore`, seguridad en `seguridad`, entornos en `despliegue` y cierre en `revision-final`.

## Cuándo no aplicar

- Si el proyecto declara sus propias convenciones en `AGENTS.md`, `CLAUDE.md` o `CONTRIBUTING.md`, manda ese.
- Código generado, migraciones, lockfiles, datos de prueba y archivos de configuración.
- Si el proyecto ya usa `npm` o `yarn`, no lo migres a `pnpm` dentro de un cambio que no tenga que ver. Respeta su lockfile y no mezcles gestores.
- Docker no es obligatorio en sitios estáticos ni en apps de escritorio que no empaqueten servicios.

## Código legacy

- No introducir APIs, patrones o dependencias marcadas como obsoletas o deprecadas. Si la documentación oficial recomienda otra cosa, usa la recomendación en código nuevo.
- No copiar el patrón legacy a archivos nuevos aunque el archivo vecino lo use.
- Si tienes que tocar una zona legacy, migra lo mínimo necesario. Si la migración es grande, aísla el cambio y deja una tarea; no mezcles una migración completa con una corrección.
- No dejar dos formas de hacer lo mismo. Si conviven durante una transición, elige una para el código nuevo y documenta cuál se va a retirar.
- No borrar legacy sin un reemplazo probado y sin actualizar a quien lo usa. Legacy no es “código viejo que funciona”: es el que ya no se debe extender.

## Legibilidad y módulos

- Aplicar `buenas-practicas`: archivos y funciones pequeños, una responsabilidad por archivo, organización por funcionalidad y nombres claros.
- Separar lógica, interfaz y acceso a datos. Un archivo de entrada solo ensambla piezas; no contiene lógica.
- Evitar carpetas cajón de sastre como `utils` o `helpers`. Si una función no tiene casa, el nombre de la carpeta debe decir qué hace.
- Mantener los cambios enfocados: no reformatear ni renombrar lo que no se toca.
- Si un archivo que hay que modificar ya es demasiado grande, poner la lógica nueva en un archivo aparte.

## Indentación y formato

- Código nuevo con **4 espacios** por defecto. No mezclar tabulaciones y espacios.
- Si el proyecto tiene formatter o linter (`rustfmt`, Prettier, ESLint, Biome, Black, gofmt), su configuración manda. No reformatear archivos enteros para imponer otro estilo.
- Ejecutar el formatter y el linter antes de dar el trabajo por terminado.
- No cambiar la indentación de un archivo existente solo para que coincida con esta preferencia.

## Comentarios

- Los comentarios explican el porqué, no lo que el código ya dice. Si hace falta un comentario para entender qué hace una función, mejorar el nombre o partirla.
- La API pública lleva documentación propia del lenguaje (`///` en Rust, TSDoc en TypeScript): qué hace, qué recibe, qué devuelve y qué errores puede dar.
- Un `TODO` lleva contexto: qué falta y por qué, o el issue donde se sigue. Sin eso, se borra.
- No dejar código comentado como documentación. Para eso está el historial de git.
- El resto de reglas de documentación está en `documentacion`.

## Dependencias y versiones

La regla `Dependencias y versiones` es la dueña de este punto. En resumen:

- `pnpm` por defecto; un solo gestor y un solo lockfile por proyecto.
- `devDependencies` con versiones exactas: sin `^` ni `~`.
- Justificar cada dependencia nueva, revisar su licencia y pasar la auditoría al cambiarlas.
- No actualizar dependencias fuera del alcance del cambio, salvo una corrección de seguridad.

## `.gitignore` por stack

La regla `Archivo .gitignore` sigue siendo la dueña. Al crear o revisar uno:

- Usar la plantilla del stack incluida al final de esta skill.
- Incluir siempre secretos, dependencias, salidas de compilación, archivos del sistema o del editor y datos locales.
- Añadir `.opencode/` y `.claude/`.
- No ignorar lockfiles, migraciones, `.env.example`, pruebas ni documentación.
- Si hay Docker, `.dockerignore` es un archivo aparte y también debe cubrir dependencias, `.git`, secretos y salidas de compilación.

## Docker

La regla `Docker` decide cuándo es obligatorio; esta sección y la referencia final explican cómo cumplirlo. En resumen: cuando el proyecto tiene API, base de datos, workers o servicios que deban reproducirse igual en local y en producción. No es obligatorio en sitios estáticos ni en apps de escritorio que no empaqueten servicios.

- Un servicio por contenedor. No meter la aplicación y la base de datos en la misma imagen.
- Imagen base fijada por versión, nunca `latest`.
- Build multi-etapa: una etapa de compilación y una imagen final solo con lo necesario para ejecutar.
- Ejecutar como usuario no root.
- Sin secretos en la imagen, en `ARG` ni en `ENV`. Van por variables de entorno o secretos del orquestador.
- `.dockerignore` obligatorio.
- `HEALTHCHECK` cuando el servicio lo permita.
- En local, `compose.yaml` con volúmenes para datos y configuración por entorno.
- Los datos de la base de datos no se hornean en la imagen; viven en un volumen.

Los ejemplos y la lista de comprobación están en la referencia de Docker incluida al final de esta skill.

## Antes de dar algo por terminado

1. No hay APIs ni patrones obsoletos nuevos en el diff.
2. No se mezclan gestores de paquetes y el lockfile está actualizado.
3. Las `devDependencies` no tienen `^` ni `~`.
4. El formatter y el linter pasan; la indentación es 4 espacios o la del formatter del proyecto.
5. Los comentarios explican el porqué y no queda código comentado.
6. `.gitignore` y, si hay Docker, `.dockerignore` cubren el stack.
7. Si hay servicios, la imagen construye y el `compose` arranca sin secretos dentro.
8. Se aplica `revision-final`.

Referencias incluidas al final de esta skill: Docker, y `.gitignore` por stack.

---

## Referencia: `references/docker.md`

# Docker

Referencia de la skill `convenciones-proyecto`. Aplica cuando el proyecto tiene API, base de datos, workers o servicios que deban reproducirse igual en local y en producción.

## Reglas

- Un servicio por contenedor. La aplicación y la base de datos van en imágenes y contenedores separados.
- La imagen base se fija por versión (`node:22.12-alpine`, `postgres:16.4-alpine`), nunca `latest`.
- Build multi-etapa: compilar en una etapa y copiar solo el resultado a la imagen final.
- La imagen final no lleva dependencias de desarrollo, código fuente innecesario ni herramientas de compilación.
- Ejecutar como usuario no root. Crear el usuario si la imagen base no lo trae.
- No poner secretos en `Dockerfile`, `ARG` ni `ENV`. Van por variables de entorno, `env_file` local o el gestor de secretos del entorno.
- `.dockerignore` obligatorio.
- Un proceso por contenedor. Los logs van a stdout/stderr, no a archivos internos.
- `HEALTHCHECK` cuando el servicio lo permita.
- Los datos persistentes van en volúmenes, nunca dentro de la imagen.
- No montar el socket de Docker dentro de un contenedor.
- En producción, montar el sistema de archivos como solo lectura si la aplicación lo permite.
- Validar con `docker compose config` antes de dar el trabajo por terminado.

## Dockerfile de ejemplo: Node + pnpm

```dockerfile
# syntax=docker/dockerfile:1

FROM node:22.12-alpine AS build
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

FROM node:22.12-alpine AS runtime
RUN corepack enable
WORKDIR /app
ENV NODE_ENV=production
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --prod --frozen-lockfile
COPY --from=build /app/dist ./dist
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "dist/server.js"]
```

Si el proyecto usa otro puerto o ruta de salud, ajustar el `EXPOSE`, el `HEALTHCHECK` y el `CMD`. Si la imagen base ya trae un usuario sin privilegios, usarlo en lugar de crear uno.

## `.dockerignore` de ejemplo

```text
.git
.gitignore
node_modules
dist
build
coverage
.env
.env.*
!.env.example
*.log
.DS_Store
.idea
.vscode
```

Añadir las salidas del stack: `target/` en Rust, `__pycache__/` y `.venv/` en Python, `.next/` o `.turbo/` en Node.

## `compose.yaml` de ejemplo

```yaml
services:
  app:
    build: .
    ports:
      - "3000:3000"
    env_file:
      - .env
    depends_on:
      db:
        condition: service_healthy
    restart: unless-stopped

  db:
    image: postgres:16.4-alpine
    environment:
      POSTGRES_DB: app
      POSTGRES_USER: app
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    volumes:
      - db-data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d app"]
      interval: 5s
      timeout: 5s
      retries: 10

volumes:
  db-data:
```

- `.env` no se sube al repositorio; `.env.example` sí.
- `POSTGRES_PASSWORD` se pasa desde el entorno, no se escribe en el compose.
- En local se puede añadir un `compose.override.yaml` con montajes de código y puertos; no se usa en producción.

## Otros stacks

- **Rust**: etapa de build con `rust:1.83` y etapa final con una imagen mínima (`debian:bookworm-slim` o `distroless`). Copiar solo el binario y las bibliotecas necesarias. Usuario no root.
- **Python**: etapa de build con `python:3.12-slim`, instalar dependencias en un entorno virtual y copiar solo el entorno y el código a la imagen final. Usuario no root.
- **Tauri**: la app de escritorio no se ejecuta en Docker. Se puede usar Docker en CI para compilar para Linux, pero el runtime sigue siendo la app nativa.

## Antes de dar por terminado

1. `docker build` termina sin secretos en la imagen.
2. `docker compose config` es válido.
3. El contenedor arranca como usuario no root.
4. El healthcheck responde.
5. Los datos sobreviven a un reinicio del contenedor.
6. `.dockerignore` excluye dependencias, `.git`, secretos y salidas de compilación.
7. La imagen final no contiene dependencias de desarrollo.

---

## Referencia: `references/gitignore-por-stack.md`

# `.gitignore` por stack

Referencia de la skill `convenciones-proyecto`. La regla `Archivo .gitignore` sigue siendo la dueña del cuándo; esta referencia dice qué incluir según el proyecto.

## Base común

```gitignore
# Secretos
.env
.env.*
!.env.example

# Sistema y editor
.DS_Store
Thumbs.db
.idea/
.vscode/

# Agentes
.opencode/
.claude/

# Logs y temporales
*.log
*.tmp
```

## Node + pnpm

```gitignore
node_modules/
.pnpm-store/

# Salidas de compilación
dist/
build/
out/
coverage/
.next/
.turbo/
.vite/
.cache/

# Testing
playwright-report/
test-results/
```

Se suben `pnpm-lock.yaml`, `package.json` y la configuración del proyecto. No se sube `node_modules` ni `dist`.

## Rust + Tauri

```gitignore
target/
src-tauri/target/
*.pdb
*.msi
*.dmg
*.AppImage
*.deb
*.rpm
```

En aplicaciones Rust se sube `Cargo.lock`. En bibliotecas, seguir la convención del proyecto. No se sube `target/`.

## Python

```gitignore
__pycache__/
*.py[cod]
.venv/
venv/
.pytest_cache/
.mypy_cache/
.ruff_cache/
dist/
build/
*.egg-info/
```

Se sube `pyproject.toml`, `uv.lock` o `poetry.lock` si el proyecto los usa. No se sube el entorno virtual.

## Docker

El `.dockerignore` es un archivo aparte. En `.gitignore` no hace falta ignorar las imágenes; no se guardan en el repositorio.

```gitignore
# Configuración local de compose
compose.override.yaml
.env
.env.*
```

## Sitios estáticos

```gitignore
dist/
build/
out/
.cache/
.netlify/
.vercel/
```

## Qué no ignorar

- Lockfiles (`pnpm-lock.yaml`, `Cargo.lock`, `uv.lock`, `poetry.lock`).
- Migraciones y esquemas de base de datos.
- `.env.example`.
- Pruebas, documentación y configuración de CI.
- Archivos de configuración del proyecto (`tsconfig.json`, `vite.config.ts`, etc.).

## Comprobación

```bash
git check-ignore -v archivo
git status --ignored
```

Si un secreto ya se subió, no basta con añadirlo al `.gitignore`: hay que rotarlo. Ver `seguridad`.