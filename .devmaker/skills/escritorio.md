---
name: escritorio
description: Reglas para apps de escritorio multiplataforma (Windows, Linux, macOS): capa por sistema, rutas, permisos mínimos, persistencia en archivos, ventanas, empaquetado y verificación en cada sistema. Usar al crear o modificar una app de escritorio, sin importar el framework.
---

# Escritorio

Esta skill describe lo que debe cumplir cualquier app de escritorio que funcione igual en Windows, Linux y macOS. No depende de un framework. Si el proyecto usa una tecnología concreta, la referencia incluida al final de esta skill dice cómo aplicar estas reglas en ella (hoy existe una referencia de Tauri). Si usa otro framework, aplican las reglas generales; añade una referencia específica cuando exista.

Para lo transversal, remite a otras skills: la seguridad a `seguridad`, las pruebas a `pruebas`, la interfaz a `buenas-practicas-web` y al estilo que define el proyecto, los tamaños a `buenas-practicas` y el cierre a `revision-final`.

## Antes de tocar nada

- Buscar en el proyecto `AGENTS.md`, `CLAUDE.md` o `CONTRIBUTING.md`. Si definen la estructura, mandan.
- Revisar qué tecnología usa el proyecto y leer solo su referencia, si existe.

## Principio

La lógica decide y ejecuta en la parte nativa. La interfaz pinta y pide. Ninguna regla de negocio vive en la capa de interfaz.

## Capa por sistema

- Todo lo que cambia entre Windows, Linux y macOS vive en un módulo propio, con una interfaz común y una implementación por sistema.
- El resto del código llama a la interfaz común y nunca pregunta en qué sistema corre.
- Abrir carpetas, el inicio automático, las diferencias de rutas y permisos y la gestión de procesos van en esa capa.

## Rutas

- Las rutas se construyen con las herramientas del lenguaje para rutas, nunca uniendo texto con `/` o `\`.
- Las carpetas de datos y configuración se obtienen del sistema, nunca escritas a mano.
- Nunca asumir si el sistema distingue mayúsculas de minúsculas: Windows y macOS por defecto no, Linux sí.
- Los nombres que escribe el usuario se validan contra las reglas más estrictas (Windows): caracteres prohibidos, nombres reservados, espacios o puntos al final.

## Permisos

- Empezar sin permisos y añadir uno a uno. Cada parte de la app pide solo lo que necesita.
- La app escribe solo en su carpeta de datos o en una ubicación que el usuario eligió con un diálogo del sistema.
- Acceso a archivos, shell y red se limita a lo que la función necesita. Ver `seguridad`.

## Persistencia

- Un archivo por responsabilidad, en la carpeta de datos de la app.
- Un solo módulo lee y escribe. Ningún otro módulo toca archivos directamente.
- Escritura atómica: escribir a un temporal y renombrarlo.
- Si un archivo falta o está dañado, la app arranca con valores por defecto, avisa al usuario y no se cae.
- Cada archivo lleva una versión de esquema para poder migrar datos.

## Ventanas y ciclo de vida

- Cada ventana tiene su propia entrada y su propia funcionalidad.
- Las ventanas comparten el mismo estado; nunca hay estados paralelos.
- Si la app debe ser de instancia única, lanzar el programa otra vez solo enfoca la ventana existente.
- Cerrar una ventana no cierra la app por defecto. Salir es una acción explícita.

## Teclado y textos

- Los atajos se escriben con una tecla modificadora lógica y se muestran con el nombre propio de cada sistema (Ctrl en Windows y Linux, Cmd en macOS).
- Ninguna acción queda solo en un atajo. Siempre hay un botón o un menú.

## Empaquetado

- Cada instalador se genera en su propio sistema. Lo habitual es un flujo de integración continua con una máquina por sistema (ver `despliegue`).
- La versión de la app se define en un solo lugar y de ahí se propaga.
- La firma de código es un paso aparte. Se deja preparada la configuración aunque las credenciales lleguen después.

## Verificación

1. La app compila en los tres sistemas.
2. No hay código específico de un sistema fuera de su capa.
3. Ninguna ruta se construye con texto.
4. Cada parte de la app tiene solo los permisos que usa.
5. Un archivo de datos dañado no tumba la app.
6. Probado a mano, al menos lo esencial, en cada sistema, o marcado como no probado en el informe.

Aplicar también `revision-final`.

---

## Referencia: `references/tauri.md`

# Referencia Tauri 2 + Rust + React + TypeScript

Esta referencia pertenece a la skill `escritorio` y aplica solo si el proyecto usa este stack. Las reglas generales (capa por sistema, rutas, nombres, permisos, persistencia, ventanas, atajos y verificación) están en `escritorio`. Aquí solo va lo propio de Tauri.

## 1. El stack

| Capa | Tecnología | Rol |
|---|---|---|
| Shell | Tauri 2 | Ventanas, permisos, plugins, empaquetado |
| Backend | Rust | Toda la lógica, archivos, procesos y sistema |
| Frontend | React + TypeScript | Solo interfaz y estado visual |
| Persistencia | Archivos JSON | Datos de la app, sin base de datos salvo que el proyecto lo pida |

Regla de oro: el frontend pinta y pide; el backend decide y ejecuta. Ninguna lógica de negocio vive en React.

## 2. Estructura de carpetas

Dos mundos separados dentro del mismo repositorio:

- **Frontend (carpeta `src`):** una carpeta por funcionalidad (por ejemplo `pagos`, `usuarios`, `ajustes`), cada una con sus componentes, hooks y tipos. Una carpeta `compartido` para lo que usan varias. Una capa `api` donde vive toda llamada al backend.
- **Backend (carpeta `src-tauri/src`):** un módulo por responsabilidad, un módulo `almacenamiento` para leer y escribir archivos, un módulo `sistema` para todo lo que depende del sistema operativo, y un archivo de arranque pequeño que solo registra plugins y comandos.

Reglas de estructura:

- El archivo de arranque del backend nunca contiene lógica, solo ensamblado.
- Los comandos son capas finas: validan la entrada, llaman a un servicio y devuelven el resultado. La lógica va en el servicio, no en el comando.

## 3. Lo propio de Tauri en la capa por sistema

La regla de la capa por sistema está en `escritorio`. En Tauri:

- El módulo `sistema` elige su implementación por sistema en compilación.
- Las carpetas de datos y configuración se obtienen de la API de rutas de Tauri.
- Las rutas se construyen y comparan con los tipos de ruta de Rust.
- Si la app necesita abrir una terminal en una ruta o detectar programas instalados, esa lógica también va en `sistema`.

## 4. Comunicación frontend y backend

- Toda llamada al backend pasa por la capa `api` del frontend. Los componentes nunca invocan comandos directamente.
- Cada comando tiene su tipo de entrada y de salida en TypeScript, y esos tipos reflejan lo que devuelve Rust.
- Los errores del backend son un tipo propio, serializable, con un código y un mensaje. El frontend los muestra al usuario.
- Los comandos largos no bloquean la interfaz: se ejecutan de forma asíncrona.
- Para avisar de cambios entre ventanas o desde el backend se usan eventos de Tauri, con nombres definidos en un solo sitio.

## 5. Permisos en Tauri 2

- Los permisos son explícitos por ventana, definidos en los archivos de capacidades. Cada ventana recibe solo los que necesita.
- Las reglas de seguridad (validar en Rust, CSP, comandos expuestos, enlaces) están en `seguridad`, en su referencia de Tauri.

## 6. Plugins habituales

Se añade un plugin solo cuando el proyecto lo necesita, y siempre con sus permisos mínimos:

- Diálogos nativos (elegir carpeta o archivo).
- Portapapeles.
- Instancia única.
- Inicio automático.
- Apertura de archivos y carpetas con el programa por defecto del sistema.
- Actualizador, si la app debe actualizarse sola.

Para la instancia única, el plugin de Tauri cumple la regla de `escritorio`: lanzar el programa otra vez solo enfoca la ventana existente.

## 7. Interfaz y estilo

Aplicar `buenas-practicas-web` y el estilo que define el proyecto. En este stack, además: los componentes de React no llevan lógica de negocio y reciben datos y acciones por propiedades.

## 8. Empaquetado en Tauri

- Cada instalador se genera en su propio sistema, con una máquina por sistema en la integración continua (ver `despliegue`).
- Salidas por sistema: instalador para Windows, paquete de disco para macOS, y paquetes para Linux (deb, rpm y AppImage).
- Dependencias del sistema: en Linux, las bibliotecas del motor web del sistema; en Windows, el componente WebView2; en macOS, nada adicional.
- La firma de código es un paso aparte. En macOS es necesaria para que el sistema no bloquee la app; en Windows es recomendable. Se deja preparada la configuración aunque las credenciales se añadan después.

## 9. Verificación

Aplicar la verificación de `escritorio` y `revision-final`. Además, en Tauri, comprobar que los comandos expuestos son solo los que la interfaz necesita y que cada ventana tiene solo sus capacidades.