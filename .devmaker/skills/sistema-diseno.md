---
name: sistema-diseno
description: Reglas para crear y mantener un sistema de diseño: tokens, componentes compartidos, temas, versionado y documentación. Usar al definir colores, tipografía, espaciado, componentes reutilizables o al cambiar la identidad visual de un proyecto.
---

# Sistema de diseño

Un sistema de diseño evita que cada pantalla invente sus colores, espacios y botones. No es una librería de componentes por moda: es el contrato visual y de comportamiento que comparten las interfaces del proyecto.

## Cuándo no aplicar

- Si el proyecto es una página única sin componentes compartidos, bastan los tokens básicos.
- Si el proyecto ya tiene un sistema y solo se usa, aplicar sus reglas; esta skill es para crearlo o cambiarlo.
- Si el proyecto define su propio sistema en `STYLE.md` o una skill de estilo, manda ese.
- El aspecto concreto lo decide el diseño; esta skill dice cómo construirlo y mantenerlo.

## Tokens

- Los tokens son la única fuente de color, tipografía, espaciado, radios, sombras y duración de animación. Un valor suelto en un componente es un error.
- Nombrar por función, no por apariencia: `color-texto-suave`, no `gris-claro`.
- Separar tokens primitivos (la paleta cruda) de tokens semánticos (lo que usa la interfaz). Los componentes usan los semánticos.
- Cada token tiene un valor por tema. El modo oscuro no es una copia con colores invertidos, sino un conjunto de valores revisado.
- Los tokens se definen en un solo archivo o formato y se exportan a las plataformas que los necesiten. No duplicar la paleta en cada app.
- Cambiar un token es un cambio del sistema: se revisa su impacto en todas las pantallas.

## Componentes

- Un componente del sistema tiene una responsabilidad, una API pequeña y estados documentados: normal, hover, foco, activo, deshabilitado, carga y error.
- Los componentes no conocen la lógica de negocio ni llaman a la red. Reciben datos y emiten eventos.
- Los tamaños, espacios y colores salen de tokens; no de valores mágicos.
- La accesibilidad es parte del componente: foco visible, etiqueta, rol, contraste y navegación por teclado.
- No crear un componente nuevo por cada variación visual menor. Usar variantes y tamaños declarados.
- Un componente compartido se prueba una vez y se usa en todas partes; no se copia y se modifica en cada pantalla.

## Temas

- Todo componente debe verse bien en cada tema soportado. Probar los dos, no asumir.
- El tema se aplica desde un proveedor único; no se pasa el color por props en cascada.
- Respetar la preferencia del sistema y permitir cambiarla si el proyecto lo ofrece.
- No mezclar tokens de un tema con valores del otro.

## Documentación

- Cada token y componente tiene una descripción corta: para qué sirve y cuándo no usarlo.
- La documentación muestra el componente en sus estados y variantes, con código de ejemplo.
- Los cambios que rompen la API del componente se anuncian y se versionan.
- La documentación vive junto al código o en el lugar que el proyecto ya use; no en un documento aparte que se desactualiza.

## Versionado

- El sistema tiene versión. Un cambio visual que rompe la apariencia esperada sube la versión menor o mayor según el proyecto.
- Un cambio incompatible de la API de un componente sube la versión mayor.
- Las apps fijan la versión del sistema que usan; no consumen siempre lo último sin revisar.

## Antes de dar algo por terminado

1. No hay colores, espacios ni tipografías fuera de tokens.
2. Cada componente nuevo tiene estados y accesibilidad.
3. Los dos temas se ven bien.
4. La documentación del cambio está actualizada.
5. Se aplica `buenas-practicas-web` o `movil` según la plataforma.
6. Se aplica `revision-final`.
