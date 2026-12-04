---
name: seguridad
description: Reglas y revisión de seguridad al escribir o revisar código: secretos, validación de entradas, rutas y comandos, dependencias y referencias por tecnología. Usar al tocar archivos, red, comandos del sistema, bases de datos, comunicación entre procesos, autenticación o datos de usuario, y antes de publicar o hacer público un repositorio.
---

# Seguridad

## Secretos

- Nunca poner claves, tokens, contraseñas ni URLs privadas en el código, en commits, en logs ni en mensajes de error.
- Van en variables de entorno o en un archivo local (`.env`) que esté en `.gitignore`. Comprobarlo antes del primer commit.
- Si un secreto llegó a un repositorio, se considera filtrado: hay que rotarlo, no solo borrarlo.
- Todo lo que se sirve al cliente (páginas estáticas, GitHub Pages, código de interfaz) es público. Ahí no hay secretos posibles.

## Entradas y salidas

- Validar todo dato externo en el punto donde entra (formularios, archivos, red, argumentos, comunicación entre procesos). Preferir listas de valores permitidos.
- La validación del cliente es solo comodidad: siempre validar también en el servidor o en la capa nativa.
- Consultas a bases de datos siempre parametrizadas; nunca armar SQL concatenando texto.
- Rutas de archivos: normalizarlas y comprobar que quedan dentro del directorio permitido. Rechazar `..` y rutas absolutas inesperadas.
- Comandos del sistema: pasar los argumentos como lista, nunca construir una línea de comandos con texto del usuario.
- Web: escapar lo que se muestra. Evitar `innerHTML` y `dangerouslySetInnerHTML` con datos que no sean propios; si es imprescindible, sanear primero. Enlaces externos con `rel="noopener noreferrer"`.
- Lectura y descarga de archivos externos: límites de tamaño y de tiempo (los de endpoints están en `backend`).
- Qué ve el usuario ante un error (sin trazas, rutas ni consultas) lo define `backend`.

## Autenticación y datos

- Mínimo privilegio: cada parte del sistema pide solo los permisos que necesita.
- No inventar criptografía. Usar librerías conocidas y mantenidas.
- Contraseñas con un algoritmo de hashing diseñado para eso, nunca en texto plano.
- Todo por HTTPS. Los datos personales no van a los registros: ver `privacidad-datos`.
- Tokens de sesión: preferir cookies `httpOnly` o el almacenamiento seguro del sistema. Evitar el almacenamiento del navegador para tokens de larga duración, porque cualquier script de la página puede leerlo.

## Servidores y APIs (si el proyecto los tiene)

- Autenticar y autorizar en cada petición, no solo en la pantalla de acceso.
- CORS con orígenes explícitos, nunca `*` en endpoints con credenciales.
- Los límites de frecuencia y de tamaño de cada endpoint son de `backend`.

## Dependencias

- Las mínimas necesarias. Cada una nueva se justifica.
- Mantener el archivo de bloqueo (`Cargo.lock`, `package-lock.json` u otro) en el repositorio.
- Cuando cambien las dependencias, pasar la auditoría del ecosistema (`cargo audit`, `npm audit`, `pip-audit`).
- No ejecutar scripts ni binarios descargados de origen no verificado.

## Antes de publicar un repositorio

1. Buscar secretos en todo el historial de git, no solo en los archivos actuales.
2. Confirmar que `.env` y archivos similares están ignorados y nunca se subieron.
3. Quitar datos personales, rutas locales y URLs internas de código, documentación y capturas.
4. Revisar que la licencia y el README son los que se quieren hacer públicos.

## Por tecnología

Las reglas concretas para Rust, Tauri y React con TypeScript están en la referencia incluida al final de esta skill. Leer solo la sección de la tecnología que use el proyecto.

## Cómo revisar

Cuando se pida una revisión de seguridad:

1. Listar los hallazgos por gravedad (alta, media, baja), con archivo y línea.
2. Para cada uno, decir qué podría pasar y proponer la corrección concreta.
3. Si algo es dudoso, decirlo y preguntar en lugar de suponer.
4. No marcar nada como "seguro" sin haber leído el código involucrado.

---

## Referencia: `references/por-tecnologia.md`

# Seguridad por tecnología

Leer solo la sección que corresponda al proyecto. Las reglas generales están en la sección principal de esta skill.

## Rust

- Evitar `unsafe`. Si es imprescindible, aislarlo en un módulo pequeño y explicar por qué es seguro.
- No usar `unwrap` ni `expect` sobre datos externos.
- Al deserializar datos no confiables, limitar tamaños y validar el resultado.

## Tauri y apps de escritorio con webview

- Exponer solo los comandos que la interfaz necesita. Validar cada argumento en el lado Rust, aunque ya se valide en la interfaz.
- Dar permisos (capabilities) mínimos. No abrir acceso a todo el sistema de archivos ni al shell.
- Política de contenido (CSP) restrictiva. No cargar contenido remoto en una webview que tenga acceso a comandos.
- Abrir enlaces externos con el navegador del sistema, no dentro de la app.
- Los permisos por ventana y la estructura de la app están en la skill `escritorio` (y en su referencia `tauri.md`, si el proyecto usa Tauri). Esta referencia define el criterio de seguridad; esa skill define cómo se aplica.

## React y TypeScript

- Los datos de fuera (red, almacenamiento, archivos) se validan con un esquema antes de usarse.