---
name: buenas-practicas-web
description: Reglas para proyectos web (sitios, apps con componentes, interfaces en webview): HTML semántico, CSS con tokens, accesibilidad, rendimiento y seguridad. Usar al escribir, modificar o revisar HTML, CSS o código de interfaz en TypeScript/JavaScript.
---

# Buenas prácticas web

Complementa a `buenas-practicas`: las señales de tamaño y las excepciones se heredan de allí. Si hay contradicción en tamaños o estructura, manda el `buenas-practicas.md`, `AGENTS.md` o `CLAUDE.md` del proyecto. Para el aspecto visual (colores, tipografía, espaciado), manda el `STYLE.md` o la skill de estilo que defina el proyecto; este skill no define diseño, define cómo se construye.

No cubre interfaces nativas móviles (React Native/Expo). Para ellas aplican `buenas-practicas`, `pruebas` y la guía de estilo del proyecto.

## Estructura de archivos

- Los tamaños de componente y de archivo son los de `buenas-practicas`. Si un componente crece mucho, se parte en componentes con nombre propio.
- Archivo CSS: uno por componente o por sección de la página.
- Una página solo compone componentes; no contiene lógica ni estilos largos.

## HTML

- Usar etiquetas por su significado: `header`, `nav`, `main`, `section`, `article`, `footer`, `button`, `a`. No usar `div` clicables.
- Un solo `h1` por página y los títulos en orden, sin saltar niveles.
- Botón para acciones, enlace para navegar. Nunca al revés.
- Toda imagen lleva `alt` (vacío solo si es decorativa) y dimensiones definidas para evitar saltos de diseño.
- Formularios: cada campo con su `label`, tipo de input correcto y mensajes de error claros junto al campo.

## CSS

- Todos los colores, tamaños de letra, espaciados y radios salen de variables CSS (tokens) definidas en un solo lugar. Prohibido repetir valores sueltos.
- Nombres de clase por lo que son, no por cómo se ven (`tarjeta-proyecto`, no `caja-azul`).
- Estilos acotados al componente. Evitar selectores globales y `!important`.
- Diseño móvil primero; ampliar con `min-width`. Probar a 360 px, tablet y escritorio.
- Layout con flex y grid; no posicionamiento absoluto para acomodar contenido normal.
- Si el proyecto tiene tema claro y oscuro, resolverlo desde los tokens, sin duplicar estilos.
- Respetar `prefers-reduced-motion`: animaciones cortas y solo las que aportan.

## Componentes y estado (React u otro framework de componentes)

- Un componente, una función visible. Lógica en hooks o módulos propios, visual en el componente.
- El estado vive lo más cerca posible de donde se usa. Subirlo solo cuando dos piezas reales lo necesiten.
- No duplicar estado que se puede calcular a partir de otro.
- En TypeScript, sin `any`. Tipos explícitos en props y en datos que vienen de fuera, validados antes de usarse.
- Efectos solo para sincronizar con el exterior; si se puede calcular al renderizar, no es un efecto.
- Listas con claves estables (id real, no el índice).
- No añadir librerías para algo que se resuelve con unas pocas líneas. Las dependencias nuevas siguen las reglas de `seguridad` (sección Dependencias).

## Accesibilidad

- Todo se puede usar solo con teclado, con foco visible y orden lógico.
- Contraste suficiente entre texto y fondo (mínimo 4.5:1 en texto normal).
- Elementos interactivos con zona táctil de al menos 44 px.
- La información nunca depende solo del color.
- Usar atributos ARIA solo cuando el HTML semántico no alcanza.

## Rendimiento

- Imágenes en formato moderno (WebP/AVIF/SVG), con tamaño adecuado y carga diferida las que están fuera de pantalla.
- Cargar bajo demanda las rutas y piezas pesadas.
- Evitar renders innecesarios solo cuando se mide un problema real; no optimizar por adelantado.
- Fuentes: pocas familias y pocos pesos, con carga que no bloquee el texto.

## Seguridad

Las reglas de seguridad de interfaz (HTML con datos externos, secretos, validación, enlaces externos y webview) están en `seguridad`. Aplicarlas al escribir código de interfaz.

## Errores y estados

- Toda pantalla que carga datos contempla tres estados: cargando, error y vacío, además del normal.
- Un error se muestra con un mensaje comprensible y una acción posible.

## Antes de dar por terminado

Aplicar `revision-final` y, además:

1. Ejecutar la comprobación de tipos si el proyecto la tiene.
2. Probar en móvil y escritorio, y en ambos temas si existen.
3. Recorrer la interfaz solo con teclado.
