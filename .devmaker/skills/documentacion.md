---
name: documentacion
description: Reglas para documentar proyectos de software: README, CHANGELOG, comentarios de código, decisiones de arquitectura y archivos para agentes (AGENTS.md, CLAUDE.md). Usar al crear un proyecto, al cambiar algo que el usuario o un desarrollador vea o use, al preparar una release o cuando se pida escribir o revisar documentación.
---

# Documentación

Si el proyecto ya tiene sus propias reglas de documentación en `AGENTS.md`, `CLAUDE.md` o `CONTRIBUTING.md`, manda ese. El idioma de la documentación es el del proyecto; en uno nuevo, español.

## Principios

- Documentar menos, pero mantenido. Una documentación desactualizada es peor que ninguna.
- Una sola fuente de verdad: si algo ya está explicado en otro sitio, enlazar en lugar de copiar.
- Se actualiza en el mismo cambio que altera el comportamiento, no "después".
- No inventar. No documentar funciones que no existen, ni métricas, ni compatibilidades que no se han comprobado.
- Escribir para quien llega sin contexto: frases cortas, voz activa, sin relleno ni lenguaje de marketing.

## README

Es la puerta de entrada. Las primeras líneas dicen qué es el proyecto y para quién. Secciones, solo las que aplican:

1. **Qué es:** una o dos frases, y una captura o demo si tiene interfaz.
2. **Instalación:** pasos copiables, con requisitos y sistemas soportados.
3. **Uso rápido:** el ejemplo más sencillo que funcione.
4. **Desarrollo:** cómo compilar, ejecutar y probar en local.
5. **Estructura:** un mapa breve de las carpetas principales, si el proyecto no es pequeño.
6. **Licencia.**

Reglas:

- Los comandos que se escriben deben haberse probado. Si no se pudo probar alguno, decirlo.
- Bloques de código con su lenguaje indicado, y enlaces relativos entre archivos del repositorio.
- Lo largo (guías, referencia, arquitectura) va a `docs/` y el README enlaza.
- Separar lo que necesita un usuario de lo que necesita quien desarrolla.

## CHANGELOG

- Formato "Keep a Changelog": una sección por versión, con fecha en formato `AAAA-MM-DD`, y arriba una sección "Sin publicar".
- Dentro de cada versión, solo las categorías que apliquen: Agregado, Cambiado, Corregido, Eliminado, Seguridad.
- Está escrito para personas: describe el efecto para el usuario, no copia los mensajes de commit.
- Cualquier cambio que rompe compatibilidad se marca de forma visible.
- Las versiones siguen SemVer, como indica `git-github`.

## Comentarios y documentación en el código

- Los comentarios explican el porqué, no lo que el código ya dice. Si hace falta un comentario para entender qué hace, mejorar el nombre o partir la función.
- La API pública (funciones, tipos y módulos que otros usan) lleva documentación propia del lenguaje (`///` en Rust, TSDoc en TypeScript): qué hace, qué recibe, qué devuelve y qué errores puede dar.
- Un `TODO` lleva contexto: qué falta y por qué, o el issue donde se sigue. Sin eso, se borra.
- No dejar código comentado como "documentación". Para eso está el historial de git.

## Decisiones de arquitectura

Para decisiones que alguien preguntará dentro de seis meses ("¿por qué se usó esto?"): elegir una tecnología, cambiar la estructura, descartar una alternativa.

- Un archivo corto por decisión en `docs/decisiones/`, numerado (`0001-titulo.md`).
- Contenido: contexto, decisión tomada, alternativas descartadas y consecuencias.
- Una decisión que cambia no se borra: se marca como reemplazada y se enlaza la nueva.
- No documentar decisiones menores; si cabe en un comentario, va en un comentario.

## Archivos para agentes (`AGENTS.md`, `CLAUDE.md`)

- Cortos y concretos: stack, comandos para compilar, probar y formatear, estructura y reglas propias del proyecto.
- No repetir lo que dicen las skills globales ni el README; enlazar o referenciar.
- Se actualizan cuando cambian los comandos o las convenciones del proyecto.
- Solo reglas que un agente necesita para trabajar bien. Las instrucciones de un solo uso van en la tarea, no aquí.

## Cuándo actualizar qué

| Cambia... | Se actualiza... |
|---|---|
| Instalación, requisitos o uso | README |
| Algo visible para el usuario | CHANGELOG |
| Una API pública | Su documentación en el código |
| Una decisión de arquitectura | Una decisión en `docs/decisiones/` |
| Comandos o convenciones del proyecto | `AGENTS.md` o `CLAUDE.md` |
| Una versión publicada | CHANGELOG y notas de la release |

## Antes de dar por terminada la documentación

1. Los comandos y los enlaces funcionan.
2. No hay secciones vacías, texto de plantilla ni datos inventados.
3. No quedó nada obsoleto que contradiga el cambio.
4. Si se pudo probar la instalación desde cero, se probó; si no, se dice en el informe.
