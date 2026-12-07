# Sistema de diseño oscuro

Un sistema para herramientas de flujo, edición y paneles de propiedades. Se basa en superficies casi negras, acento lila y bordes finos. Todo sale de los tokens de la sección 1.

Base oscura Tema claro derivado Inter · JetBrains Mono

01

## Color

Neutros con un matiz mínimo, un solo acento y colores de estado que nunca sustituyen al texto.

### Fondo

--bg · #161616

### Superficie

--surface · #1c1c1c

### Superficie 2

--surface-2 · #242424

### Línea

--line · #333333

### Acento

--accent · #b06cf0

### Acento suave

--accent-soft · 16 %

### Correcto

--ok · #5fd39b

### Atención

--warn · #f2c15c

### Error

--danger · #ff6b8a

El texto sobre el acento usa --on-accent, un morado casi negro, nunca blanco puro. El acento fuerte para botones es --accent-strong, que cumple contraste con su texto.

02

## Tipografía

Inter para interfaz y texto. JetBrains Mono para valores, código y coordenadas. Las cifras que se alinean usan números tabulares.

Título · 40 px · 700

# Planifica tu base

Sección · 24 px · 600

## Bloques y propiedades

Título de tarjeta · 16 px · 600

### Left Container

Texto · 15 px · 400

Cada nodo define su contenido y sus animaciones. Los cambios se aplican al bloque seleccionado.

Etiqueta · 12 px · 600 · mayúsculasContenido · Automatización

Valor · 14 px · Monoease-in 2.5s · int · true

03

## Espaciado, radios y elevación

Escala de 4 px. Los radios van de 6 a 14 px, y las píldoras solo en botones y etiquetas.

### Espaciado

s1 · 4

s2 · 8

s3 · 12

s4 · 16

s5 · 24

s6 · 40

### Radios

sm · 6

md · 10

lg · 14

pill

04

## Componentes

Cada componente toma sus colores de los tokens. Los estados de foco, activo y deshabilitado se mantienen iguales en todos.

### Botones

### Etiquetas y estados

Fade | Ease In 3+ Automatización int text_type

● Publicado ◐ En progreso ✖ Bloqueado

### Controles

Identificador

CSS

id type

### Árbol de capas

Header Section⌄

Navigation›

Left Container⌄

Heading 1›

Paragraph

Button

### Efecto

Ease In**2.5s**

Ease Out**0s**

### Generador de código

CSS

JavaScript

Navigation

Left Container

Right Container

H1 Heading 1

Paragraph

Contenido

We provide the best service powered by AI, making your work…

Fade | Ease In3+ Automatización

Button

100 %

05

## Editor y bloques

Los paneles de editor y de bloques usan la misma cabecera, borde y superficie que el resto del sistema.

Editor de código

```
/* Cabecera */
div.signature > table {
  border-collapse: collapse;
  color: thin solid #d4bfff;
}
```

Bloque4 campos

idint

typetext_type

contentvarchar

visibletrue

06

## Tokens

Cada color y radio debe salir de un token. Los valores claros se derivan con los mismos nombres.

| Token | Oscuro | Claro | Uso |
| --- | --- | --- | --- |
| --bg | #161616 | #f4f3f6 | Fondo de la app |
| --surface | #1c1c1c | #ffffff | Paneles y tarjetas |
| --surface-2 | #242424 | #eeedf1 | Filas, entradas, selección |
| --line | #333333 | #d8d5df | Bordes y separadores |
| --fg | #f2f2f2 | #1d1b22 | Texto principal |
| --muted | #a3a3a3 | #5c5966 | Texto secundario y etiquetas |
| --accent | #b06cf0 | #7a3fd0 | Texto de acento, iconos, foco |
| --accent-strong | #9b4fe6 | #6a2fc0 | Fondo de botón primario |

07

## Movimiento

Curva única cubic-bezier(0.2, 0.8, 0.2, 1). Solo se animan transformación y opacidad. Nada supera 0.3 s en controles. Con reducción de movimiento activa, todo cambia de forma instantánea.