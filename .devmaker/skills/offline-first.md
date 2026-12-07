---
name: offline-first
description: Reglas para apps que funcionan sin red y sincronizan entre dispositivos o con un servidor: almacenamiento local, cola de escritura, conflictos, idempotencia, borrados y migraciones. Usar al diseñar o cambiar la sincronización, el modo sin conexión o el estado local de una app.
---

# Offline first

Sin red la app debe seguir siendo útil y no puede perder datos. La parte difícil no es guardar en local: es que dos copias cambien a la vez, que una escritura se repita y que un borrado “resucite” en otro dispositivo.

## Cuándo no aplicar

- Si la app siempre requiere red para funcionar, no hace falta esta skill; basta con manejar errores de red.
- Si el proyecto usa un motor de sincronización ya probado (por ejemplo, un backend con resolución de conflictos propia), aplicar sus reglas y no duplicar la lógica.
- Si el proyecto define su propio flujo en `AGENTS.md`, `CLAUDE.md` o `CONTRIBUTING.md`, manda ese.

## Modelo de datos

- La app escribe primero en local y después sincroniza. La interfaz nunca espera a la red para confirmar una acción.
- Cada registro lleva: identificador estable generado en el cliente, fecha de creación, fecha de modificación, versión y estado de sincronización.
- Los borrados son lógicos (marca de borrado), no físicos, hasta que todos los dispositivos lo hayan visto. Un borrado físico no se puede propagar.
- El identificador del cliente no depende del servidor. Si el servidor asigna otro, guardar la correspondencia.
- Los datos locales se guardan en una base de datos, no en un archivo grande reescrito entero. Si es un archivo, la escritura es atómica (temporal y renombrar).

## Sincronización

- La sincronización es incremental: enviar y pedir solo lo cambiado desde la última marca.
- Cada operación tiene un identificador único para que el servidor pueda descartar repetidos (idempotencia).
- La cola de escritura persiste entre cierres de la app. Si falla a mitad, se reintenta sin duplicar.
- Definir el orden: por ejemplo, subir cambios, bajar cambios, resolver y aplicar. No improvisar según el momento.
- Un elemento en conflicto no se borra ni se sobrescribe en silencio. Se resuelve con una regla explícita y, si no hay regla, se conserva la versión local y se avisa.
- La sincronización no bloquea la interfaz ni se lanza en cada pulsación. Agrupar y espaciar.
- Al volver la conexión, no sincronizar todo a la vez: paginar y limitar la concurrencia.

## Conflictos

- Elegir una regla por tipo de dato: gana el último cambio, gana el servidor, gana el cliente o se fusiona campo a campo.
- La regla se documenta y se prueba. “Ya se verá” no es una regla.
- Para texto largo o listas, fusionar por campo o por elemento, no por registro entero, cuando sea posible.
- Registrar los conflictos resueltos para poder investigar pérdidas.
- Si no se puede resolver automáticamente, mostrar al usuario las dos versiones y dejar elegir.

## Identidad y permisos

- La sesión y los permisos se cachean lo justo para funcionar sin red; al volver, se revalidan.
- Un cambio hecho sin red no debe saltarse permisos al subir. El servidor valida igual.
- Al cerrar sesión, borrar los datos locales del usuario y la cola pendiente, salvo que se indique lo contrario.

## Migraciones locales

- La base local tiene versión de esquema y migraciones probadas desde una base vacía y desde la versión anterior.
- Una migración no puede perder la cola de escritura pendiente.
- Si la migración falla, la app no arranca a medias: se conserva la base anterior y se informa.

## Pruebas

- Probar sin red, con red intermitente y con red lenta.
- Probar dos dispositivos que editan el mismo registro.
- Probar cerrar la app a mitad de una escritura y volver a abrir.
- Probar que una operación repetida no duplica datos.
- Probar que un borrado no reaparece al sincronizar.
- Probar la migración desde la versión anterior con datos y con cola pendiente.

## Antes de dar algo por terminado

1. La app arranca y es usable sin red.
2. Las escrituras pendientes sobreviven al cierre.
3. Las operaciones repetidas no duplican.
4. Los conflictos tienen regla y prueba.
5. Los borrados se propagan sin resucitar.
6. La migración local conserva los datos y la cola.
7. Se aplica `revision-final`.
