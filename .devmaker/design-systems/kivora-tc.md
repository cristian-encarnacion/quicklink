# Sistema de diseño: Estilo de apps propias

> Base: sistema Kivora TC y maqueta "Escritorio Fedora Kivora". Aplica a web, escritorio, móvil y CLI.
> Los valores marcados **(propuesta)** no vienen de la maqueta: hay que confirmarlos.
> Regla central: el mismo color, con el mismo nombre de token, en todas las plataformas. Cambiar un token cambia todas.

---

## 1. Principios

1. **Tokens siempre.** Ningún color, radio, duración o fuente suelta en un componente.
2. **Un solo sistema, varias plataformas.** Cambia el tamaño y el movimiento según la plataforma; no cambian los colores ni los nombres.
3. **Estado sin depender del color.** Todo estado va con texto o símbolo (●, ◐, ✖).
4. **Movimiento con función.** Nada dura más de 0.7 s. La app funciona igual sin movimiento.
5. **Sin marca ajena.** Las apps propias no usan el nombre, el icono ni la mascota de Kivora.

---

## 2. Plataformas

| Plataforma | Tokens | Qué cambia |
|---|---|---|
| Web | `tokens.css` | Breakpoints de 760 px y 1000 px, desplazamiento normal, foco visible |
| Escritorio (Tauri/React u otro) | `tokens.css` | Ventanas propias, barra de título, dock o barra de tareas, animación de ventanas |
| Móvil (iOS, Android o multiplataforma) | `tokens.json` convertido a la plataforma | Navegación inferior, zonas táctiles grandes, sin hover, gestos |
| CLI | `tokens.json` convertido a ANSI | Sin fuente propia, sin animaciones salvo un indicador, respeta `NO_COLOR` |

---

## 3. Marca e iconos

- **Nombre e icono:** cada app tiene los suyos. "Kivora" no aparece en el nombre, el icono ni el título principal de una app propia.
- **Mascota:** el gato morado es de la marca Kivora. No se usa en iconos de apps propias.
- **Lenguaje del icono:**
  - Cuadrado redondeado (radio 30 sobre lienzo de 120).
  - Fondo carbón `#1c1b22` o acento `#8b6cf6`.
  - Símbolo propio en blanco con contorno.
  - Sombra desplazada `#6e6e78` (4 px abajo y a la derecha).
  - Sin texto dentro.

| Plataforma | Formato |
|---|---|
| Web | Favicon de 32 px sin detalles finos. Icono de 180 px para iOS (cuadrado, sin radio). |
| Escritorio | Tamaños que pide cada sistema, con el mismo símbolo. |
| iOS | 1024×1024, sin transparencia, sin esquinas redondeadas (el sistema las aplica). |
| Android | Icono adaptativo: fondo `#1c1b22`, símbolo dentro del 66 % central. |
| CLI | Sin icono. Símbolo propio en `accent-fill` al inicio de la salida. |

Si el nombre o el símbolo no están definidos, preguntar antes de diseñar el icono.

---

## 4. Color

### 4.1 Tokens

| Token | Claro | Oscuro | Uso |
|---|---|---|---|
| `bg` | `#f4f2ff` | `#1c1b22` | Fondo de la app |
| `surface` | `#ffffff` | `#2a2933` | Barras, paneles, navegación |
| `surface-2` | `#ebe8fb` | `#34333f` | Tarjetas, barra de título |
| `fg` | `#1c1b22` | `#ffffff` | Texto principal |
| `muted` | `#55535f` | `#b9b6c9` | Texto secundario |
| `line` | `#d6d2ea` | `#3d3c49` | Bordes |
| `accent` | `#5b3fd1` | `#8b6cf6` | Texto de acento |
| `accent-fill` | `#8b6cf6` | `#8b6cf6` | Iconos, barras, selección, foco |
| `accent-solid` | `#5b3fd1` | `#8b6cf6` | Fondo de botones con texto |
| `on-accent` | `#ffffff` | `#1c1b22` | Texto sobre `accent-solid` |
| `ok` | `#13875a` | `#6fe3a4` | Correcto, publicado |
| `warn` | `#9a6a00` | `#ffd166` | Atención, en progreso |
| `danger` | `#c23a63` | `#ff6b8a` | Error, bloqueado, cerrar |

### 4.2 Contraste medido

Valores recalculados con la fórmula WCAG 2.x.

| Par | Ratio | Resultado |
|---|---|---|
| `fg` sobre `bg` (claro) | 15.45:1 | Cumple |
| `fg` sobre `bg` (oscuro) | 17.08:1 | Cumple |
| `muted` sobre `bg` (claro) | 6.81:1 | Cumple |
| `muted` sobre `surface-2` (claro) | 6.26:1 | Cumple |
| `muted` sobre `surface` (oscuro) | 7.24:1 | Cumple |
| `on-accent` (blanco) sobre `accent-solid` (claro) | 6.83:1 | Cumple |
| `on-accent` (carbón) sobre `accent-solid` (oscuro) | 4.53:1 | Cumple |
| `accent-fill` `#8b6cf6` sobre blanco | 3.77:1 | **No cumple** para texto. Usar `accent-solid` |
| `ok` sobre `surface` (claro) | 4.52:1 | Cumple (en el límite) |
| `danger` sobre `surface` (claro) | 5.15:1 | Cumple |
| `warn` sobre `surface` (claro) | 4.73:1 | Cumple |
| `warn` sobre `surface-2` (claro) | 3.94:1 | **No cumple** para texto. Oscurecer el texto antes de dar el estado por bueno |
| `warn` sobre `surface-2` (oscuro) | 8.61:1 | Cumple |
| `danger` sobre `surface-2` (oscuro) | 4.57:1 | Cumple |

**Reglas de uso:**
- Botones con texto: siempre `accent-solid` + `on-accent`. Nunca `accent-fill` con texto blanco.
- `accent-fill` solo para iconos, barras, selección y foco.
- Estados sobre `surface-2`: revisar el contraste (ver tabla).

---

## 5. Tipografía

| Familia | Uso | Restricciones |
|---|---|---|
| **Lilita One** | Títulos y cifras grandes | Sin negritas |
| **Outfit** (400, 500, 700) | Interfaz y texto | Cifras en tablas con cifras tabulares |
| **Caveat** | Notas cortas y etiquetas de sección | Nunca párrafos de más de una línea |
| **JetBrains Mono** | Código y terminal | — |

### Escala

| Nivel | Web y escritorio (maqueta) | Móvil **(propuesta)** |
|---|---|---|
| Portada / título de pantalla | 92 px | 32 px |
| Sección | 44 px | 22 px |
| Título de tarjeta | 22 px | — |
| Texto | 16 px | 16 px (mínimo en campos, para evitar zoom en iOS) |
| Etiqueta | 13 px | 13 px |

### Empaquetado
- Web, escritorio y móvil: fuentes empaquetadas con el proyecto. Una app de escritorio o móvil no depende de internet.
- Licencias SIL OFL: se descargan de Google Fonts.
- CLI: la fuente la define el terminal del usuario. Recomendar JetBrains Mono en la documentación, sin forzarla.

---

## 6. Forma y elevación

| Token | Valor | Uso |
|---|---|---|
| `radius` | 22 px | Tarjetas, ventanas |
| `radius-sm` | 14 px | Dock, elementos internos |
| `radius-xs` | 10 px | Elementos pequeños |
| `pill` | 999 px | Botones primarios, etiquetas de estado |

---

## 7. Movimiento

**Curva general:** `cubic-bezier(0.2, 0.8, 0.2, 1)`. Salidas con ease-in. Solo se animan `transform` y `opacity`. Ninguna animación dura más de 0.7 s.

### 7.1 Web y escritorio

| Qué | Duración | Movimiento |
|---|---|---|
| Abrir ventana | 0.24 s | Escala 0.97 y 10 px abajo, a su sitio |
| Cerrar ventana | 0.2 s (ease-in) | Escala 0.94, 14 px abajo, opacidad 0 |
| Vista de actividades | 0.22 s | Opacidad |
| Elementos al entrar | 0.32 s | Escala de 0.9, escalonado 50 ms |
| Dock al abrir una app | 0.5 s | Rebote de 9 px |
| Barras de gráfico | 0.7 s | Crecen desde abajo, escalonadas 70 ms |
| Valor que cambia | 0.35 s | Pulso 0.9 → 1.06 → 1 |
| Notificación | 0.3 s | Sube 14 px; se oculta a los 3.2 s |
| Cursor sobre icono o tarjeta | 0.15 s | Sube 3 px |

### 7.2 Móvil **(propuesta)**
- Transiciones de pantalla y hojas: 0.25 a 0.3 s, sin rebote.

### 7.3 CLI
- Sin animaciones. Solo un indicador de progreso, y solo si la salida es un terminal interactivo. Se detiene al terminar.

### 7.4 Reducción de movimiento
- **Web y escritorio:** `prefers-reduced-motion` o el ajuste propio "Animaciones" desactivado (clase `no-motion` en `body`).
- **Móvil:** "Reducir movimiento" del sistema.
- Sin movimiento, la app debe funcionar igual.

---

## 8. Modo oscuro

| Plataforma | Comportamiento |
|---|---|
| Web y escritorio | `data-theme="dark"` o `data-theme="light"` en `<html>`. Sin atributo, sigue al sistema. |
| Móvil | Sigue al sistema con los mismos tokens. |
| CLI | Sigue el fondo del terminal. No cambia el fondo. |

Nunca invertir colores a mano: todo sale de los tokens.

---

## 9. Componentes

### 9.1 Comunes (ajustar tamaño por plataforma)

| Componente | Especificación |
|---|---|
| Botón primario | Píldora, fondo `accent-solid`, texto `on-accent`, 15 px, peso 600 (web y escritorio) |
| Botón secundario | Borde de 1.5 px en `fg`, fondo transparente |
| Tarjeta | Fondo `surface-2`, radio 22 px, relleno de 16 a 18 px |
| Interruptor | 44×24 px (web y escritorio); el de la plataforma (móvil) |
| Barra de progreso | 14 px de alto, borde de 2 px en `line` |
| Etiqueta de estado | Píldora de 12 px, peso 600, fondo del estado al 14 % de opacidad, con texto |
| Notificación | Abajo a la derecha, máximo 320 px (web y escritorio); banda superior o inferior (móvil) |
| Nota adhesiva | Caveat, rotación de -2°. Solo para notas, nunca para controles ni texto de trabajo |

### 9.2 Por plataforma

**Web**
- Cada campo con su etiqueta visible.
- Todos los botones con foco visible.

**Escritorio: ventanas**
- Radio 22 px y borde `line`. Enfocada: borde `accent-fill`.
- Barra de título de 40 px sobre `surface-2`, título centrado y arrastrable.
- Botones de ventana: círculos de 12 px de diámetro, a la derecha de la barra, en este orden: minimizar `warn`, maximizar `ok`, cerrar `danger`.
- Fondo y borde del botón son el mismo color (el del estado). No se usa un borde de otro color.
- Tamaños de referencia: principal 780×480; secundarias de 400 a 600 px de ancho.
- Maximizar no tapa el dock.
- Cerrar una ventana no cierra la app, salvo acción explícita.

**Escritorio: barra y dock**
- Barra superior de 34 px sobre `surface`.
- Dock de botones de 44 px con radio 14 px.
- App abierta: punto de 6 px en `accent-fill`. App activa: contorno de 2 px.

**Móvil**
- Navegación inferior con 3 a 5 destinos **(propuesta)**.
- Hojas desde abajo en lugar de ventanas emergentes.
- Zonas táctiles de al menos 44 pt (iOS) y 48 dp (Android).
- Sin hover.

**CLI**
- Prompt `usuario@maquina ~ $` en `accent`.
- Cada resultado en una línea, con su símbolo de estado y su color ANSI.
- Tablas con cifras alineadas.
- Sin cajas ni bordes decorativos grandes.

---

## 10. CLI: reglas

**Color y símbolos**
- Si `NO_COLOR` está definido, o la salida no es un terminal (tubería, archivo): sin color ni símbolos decorativos.
- Acento: 24 bits `#8b6cf6` si `COLORTERM` vale `truecolor`; si no, magenta (35).

| Estado | Truecolor | Fallback ANSI |
|---|---|---|
| `acento` | `#8b6cf6` | 35 (magenta) |
| `ok` | `#13875a` | 32 (verde) |
| `warn` | `#9a6a00` | 33 (amarillo) |
| `danger` | `#c23a63` | 31 (rojo) |
| `muted` | `#55535f` | 90 (gris) |

**Símbolos de estado:** ● publicado o correcto · ◐ en progreso · ✖ bloqueado o fallo.

**Salida**
- Una línea por resultado.
- Errores a `stderr`.
- Código de salida distinto de 0 si algo falla.
- Todo se puede usar con argumentos. Ningún paso obligatorio pide interacción.

---

## 11. Accesibilidad

| Requisito | Web y escritorio | Móvil | CLI |
|---|---|---|---|
| Foco visible | Contorno de 3 px en `accent-fill` | Foco del sistema | Foco del sistema |
| Texto mínimo | 13 px | 16 px para texto de trabajo | — |
| Contraste | Según la tabla de la sección 4.2 | Igual | Igual |
| Teclado | Todo usable solo con teclado, orden lógico | — | — |
| Lectores de pantalla | Controles con etiqueta; notificaciones con `aria-live` | Etiquetas del sistema | — |

---

## 12. Uso del sistema

**Para aplicar a un proyecto:**
1. Copiar `tokens.css` (web y escritorio) o `tokens.json` (móvil y CLI).
2. Los componentes usan solo tokens. Buscar colores o duraciones sueltos antes de dar algo por terminado.
3. Verificar por plataforma (ver sección 13).
4. Revisar el contraste de botones y estados con la tabla 4.2.
5. Aplicar también la skill de la plataforma: `buenas-practicas-web` (web), `escritorio` (escritorio), y `revision-final` al cerrar.

**Verificación por plataforma:**

| Plataforma | Comprobar |
|---|---|
| Web | A 360 px, 760 px y 1000 px o más; foco por teclado |
| Escritorio | Claro y oscuro; con y sin movimiento; solo teclado |
| Móvil | iOS y Android, con "Reducir movimiento" activado |
| CLI | Con `NO_COLOR`, redirigida a un archivo y en terminal |

---

## 13. Decisiones pendientes

Confirmar antes de fijar el sistema:

- [ ] Nombre e icono de cada app.
- [x] Posición de los botones de ventana: a la derecha, en forma de círculo (indicado por el usuario).
- [ ] Dock fijo o barra de tareas en escritorio.
- [ ] Destinos de la navegación móvil (3 a 5).
- [ ] Fuente recomendada para la documentación de la CLI.
- [ ] Escala tipográfica móvil (marcada como propuesta en la sección 5).