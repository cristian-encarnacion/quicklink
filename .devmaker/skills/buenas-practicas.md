---
name: buenas-practicas
description: Reglas de código limpio para cualquier proyecto: archivos y funciones pequeños, una responsabilidad por archivo, nombres claros y sin sobreingeniería. Usar al escribir, modificar, refactorizar o revisar código.
---

# Buenas prácticas

Antes de escribir código, busca en el proyecto un `buenas-practicas.md`, `AGENTS.md` o `CLAUDE.md`. Si existen, mandan sobre este skill en cualquier punto donde se contradigan.

## Señales de tamaño (orientativas)

- Archivo: alrededor de 150 líneas de código.
- Función: alrededor de 30 líneas y 4 parámetros.
- Componente de interfaz (solo si el proyecto tiene interfaz): alrededor de 120 líneas.
- Si algo pasa una señal, revisar si tiene más de una responsabilidad. Si la tiene, se divide en piezas con nombre propio. Si no la tiene y el tamaño se justifica, se deja y se explica en el informe. Nunca se comprime ni se quitan saltos de línea para esquivar el número.

### Excepciones

Las señales no aplican a código generado, archivos de configuración, datos de prueba, migraciones ni lockfiles. Los tests sí deben ser legibles, pero pueden pasar de 150 líneas si cada caso es corto y claro.

### Código existente

Las señales se aplican a lo que se crea o se toca. No refactorizar archivos que ya las superan salvo que se pida. Si un archivo que hay que modificar ya excede la señal, evitar hacerlo crecer: poner la lógica nueva en un archivo aparte.

## Una responsabilidad por archivo

- Un archivo hace una sola cosa. Separar la lógica, la interfaz y el acceso a datos o al sistema.
- Organizar por funcionalidad (por ejemplo `pagos/`, `usuarios/`), no por tipo de archivo.
- Evitar carpetas cajón de sastre como `utils` o `helpers`. Si una función no tiene casa, el nombre de la carpeta debe decir qué hace.
- Los archivos de entrada (`main`, `index`, `lib`) solo conectan piezas; no contienen lógica.

## Simplicidad

- Empezar por lo más simple que funcione. No crear abstracciones, configuraciones ni capas "por si acaso".
- Una abstracción nueva se justifica cuando ya hay dos usos reales.
- Borrar el código muerto en lugar de comentarlo.
- Si una tarea parece pedir mucha estructura, proponer la versión pequeña primero.

## Nombres y comentarios

- Nombres que dicen qué es o qué hace; sin abreviaturas crípticas.
- Seguir el idioma, el estilo y las convenciones que el proyecto ya usa.
- Las reglas de comentarios y de documentación están en `documentacion`.

## Errores

- Nunca tragarse un error en silencio. Devolverlo, registrarlo o mostrarlo con un mensaje claro.

## Cambios

- Cambios pequeños y enfocados en lo pedido. No reformatear ni renombrar lo que no se toca.
- Mantener la coherencia con el código existente antes que imponer un estilo nuevo.

## Antes de dar por terminado

1. Comprobar que lo creado o modificado no superó las señales de tamaño.
2. Aplicar `revision-final`, que cubre formato, pruebas y resumen.
