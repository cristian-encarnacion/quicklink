# Sistema de diseño: Monocromo Técnico

> Sistema visual oscuro, monocromático y de alto contraste para aplicaciones técnicas, paneles de control y herramientas de desarrollo.
> La jerarquía se construye con capas de gris sobre fondo casi negro. Los colores se reservan para estados semánticos.

---

## 1. Principios

1. **Jerarquía por capas de gris.** La separación entre elementos sale de escalar la luminosidad de las superficies, desde el fondo raíz hasta los controles activos. No se usan sombras pesadas ni gradientes llamativos.
2. **Contraste invertido en la acción principal.** El botón primario es casi blanco con texto oscuro. No hay botones saturados.
3. **Color solo para significado.** Verde, ámbar, rojo, azul cielo y violeta se usan solo para éxito, advertencia, error o eliminación, diffs y tipo de archivo.
4. **Legibilidad técnica.** Sans geométrica para la interfaz. Monoespaciada con cifras tabulares para rutas, códigos, contadores y registros.

---

## 2. Color

### 2.1 Superficies y fondos

| Uso | Color |
|---|---|
| Fondo raíz y editores | `#09090b` |
| Barras estructurales y navegación | `#0b0b0e` |
| Columnas laterales y pestañas inactivas | `#0d0d10` / `#0d0d11` |
| Tarjetas, contenedores y modales | `#111114` |
| Controles secundarios y botones base | `#141418` / `#17171c` |
| Elementos elevados y pestañas activas | `#18181d` / `#1a1a20` / `#1c1c23` / `#222229` |
| Overlay de modales | Negro al 75 % de opacidad, con desenfoque sutil |

### 2.2 Bordes y divisores

| Uso | Color |
|---|---|
| Divisor sutil de listas | `#1c1c22` / `#1e1e25` / `#1f1f26` |
| Borde de paneles y tarjetas | `#232329` |
| Borde de inputs y botones secundarios | `#27272f` |
| Borde de énfasis o estado activo | `#32323a` / `#32323d` / `#383846` |
| Barra de desplazamiento | `#27272e` en reposo, `#3a3a44` al pasar el cursor. Grosor de 7 px |

### 2.3 Texto

| Uso | Color |
|---|---|
| Principal y títulos | `#f4f4f5` |
| Lectura y formularios | `#e4e4e7` / `#d4d4d8` |
| Secundario y subtítulos | `#a1a1aa` |
| Tenue, rutas auxiliares y placeholders | `#71717a` |
| Deshabilitado o separadores | `#52525b` |

### 2.4 Estados semánticos

| Estado | Texto | Fondo y borde |
|---|---|---|
| Éxito, activo, adiciones | `#6ee7b7` / `#34d399` | Fondo oscuro verde al 30 %, borde verde oscuro sutil |
| Advertencia, en curso, carpetas | `#fcd34d` / `#fbbf24` | Fondo oscuro ámbar al 30 %, borde ámbar tenue |
| Error, peligro, eliminación | `#fecaca` / `#fca5a5` / `#f87171` | Fondo rojo oscuro al 30–50 %, borde rojo oscuro al 60 % |
| Documento Markdown | `#a78bfa` (violeta) | — |
| Encabezado de comparación | `#38bdf8` (azul cielo) | — |

---

## 3. Contraste medido

Valores recalculados con la fórmula WCAG 2.x sobre los colores del sistema.

| Par | Ratio | Resultado |
|---|---|---|
| Primario `#09090b` sobre `#f4f4f5` | 18.10:1 | Cumple |
| Texto principal `#f4f4f5` sobre `#09090b` | 18.10:1 | Cumple |
| Lectura `#e4e4e7` sobre `#111114` | 14.85:1 | Cumple |
| Secundario `#a1a1aa` sobre `#111114` | 7.35:1 | Cumple |
| Éxito `#6ee7b7` sobre `#111114` | 12.37:1 | Cumple |
| Advertencia `#fcd34d` sobre `#111114` | 13.07:1 | Cumple |
| Error `#fca5a5` sobre `#111114` | 9.93:1 | Cumple |
| Violeta `#a78bfa` sobre `#111114` | 6.93:1 | Cumple |
| Azul cielo `#38bdf8` sobre `#111114` | 8.80:1 | Cumple |
| Tenue `#71717a` sobre `#111114` | 3.90:1 | **No cumple** para texto de 12 px. Usar `#a1a1aa` |
| Tenue `#71717a` sobre `#09090b` | 4.12:1 | **No cumple** para texto normal (4.5:1) |
| Deshabilitado `#52525b` sobre `#09090b` | 2.57:1 | Solo válido para estado deshabilitado, que no necesita cumplir |

**Regla:** el texto tenue `#71717a` solo sirve para contenido no esencial de tamaño grande, o como placeholder con la etiqueta visible. El texto de trabajo usa `#a1a1aa` como mínimo.

---

## 4. Tipografía

### 4.1 Familias

| Familia | Uso | Pesos |
|---|---|---|
| **Plus Jakarta Sans** | Interfaz | 400, 500, 600, 700 (respaldo: sans-serif del sistema) |
| **JetBrains Mono** | Código, rutas y datos | 400, 500, 600 (respaldo: monoespaciada del sistema) |

### 4.2 Escala

| Nivel | Tamaño | Peso y detalles |
|---|---|---|
| Título principal de vista | 30 px (`text-3xl`) | Semibold, tracking ajustado |
| Título de sección o modal | 18–20 px (`text-lg` / `text-xl`) | Semibold |
| Título de tarjeta | 16 px (`text-base`) | Semibold |
| Navegación y cuerpo de controles | 14–15 px (`text-sm` / `text-[15px]`) | — |
| Metadatos, rutas, ramas y badges | 12 px (`text-xs`) | Monoespaciada, cifras tabulares |
| Etiquetas compactas | 11 px (`text-[11px]`) | Monoespaciada |

---

## 5. Estructura y espaciado

| Elemento | Medida y estilo |
|---|---|
| Barra superior | Altura fija de 56 px, fondo `#0b0b0e`, borde inferior `#232329`. Ruta de navegación por migas de pan |
| Rail lateral de iconos | Ancho fijo de 64 px, fondo `#0b0b0e`, borde derecho `#232329`. Botones cuadrados de 44 × 44 px |
| Panel lateral secundario | Ancho fijo de 350 px, borde derecho `#232329` |
| Área principal | Fondo `#09090b`, margen interior de 24 a 32 px |

### Radios

| Uso | Radio |
|---|---|
| Tarjetas, paneles y modales | 12 px (`rounded-xl`) |
| Botones, campos y pestañas | 8 px (`rounded-lg`) |
| Acciones compactas y filas internas | 6 px (`rounded-md`) |
| Interruptores e indicadores circulares | Completo (`rounded-full`) |

---

## 6. Componentes

### 6.1 Botones

| Variante | Especificación |
|---|---|
| Primario | Fondo `#f4f4f5`, texto `#09090b`, semibold. Pasa a blanco puro al pasar el cursor. Opacidad 40–50 % si está deshabilitado |
| Secundario | Fondo `#141418`, borde `#27272f`, texto `#e4e4e7`. Se aclara ligeramente al pasar el cursor |
| Fantasma / cancelar | Fondo transparente, borde `#27272f`, texto `#d4d4d8` |
| Destructivo | Fondo rojo muy oscuro translúcido, borde rojo al 60 %, texto rojo claro |
| Icono de eliminar | Sin fondo en reposo, icono `#71717a` que pasa a rojo al pasar el cursor |

### 6.2 Campos de entrada

- Fondo `#09090b`, borde `#27272f`, texto `#f4f4f5`, placeholder `#71717a`, radio de 8 px.
- Al enfocar: borde `#71717a`. Sin halo de color ni contorno brillante.

### 6.3 Tarjetas y listas

- Fondo `#111114`, borde `#232329`, radio de 12 px, relleno interior de 20 px.
- Bloque de vista previa técnica: fondo `#0b0b0e`, borde `#1f1f26`, monoespaciada a 12 px, altura máxima contenida.

### 6.4 Modales y confirmación

- Ventana centrada sobre overlay translúcido con desenfoque.
- Ancho: `max-w-md` para confirmaciones, `max-w-lg` estándar, `max-w-2xl` para formularios amplios.
- Cabecera con borde inferior `#232329`: título, subtítulo opcional y botón de cierre a la derecha.
- Obligatorio: cierre con Escape, trampa de foco con Tab y retorno del foco al elemento anterior.
- **Toda acción destructiva** (eliminar, borrar, desinstalar) pide confirmación en un modal dedicado antes de ejecutarse.

---

## 7. Iconografía

- Iconos lineales uniformes.
- 14–16 px en controles.
- 20 px en la navegación principal.

---

## 8. Reglas de consistencia

- Esquema oscuro monocromático en toda la aplicación. No se introducen temas claros ni acentos de marca saturados.
- Evitar saltos de línea en botones de barras de herramientas y cabeceras.
- Cifras tabulares en contadores, tamaños, fechas y estadísticas.
- Color solo para estados, diffs y tipos de archivo.
- Si es un software para desktop, la ventana del software debe ser personalizada y con borders redondos (16px)

---
