---
name: backend
description: Reglas para servicios, APIs y procesos de servidor en cualquier lenguaje: contratos, validación en la entrada, errores con formato único, idempotencia, configuración por entorno, límites de tasa y logs. Usar al crear o cambiar endpoints, servicios, workers o integraciones de servidor.
---

# Backend

Esta skill no depende de un lenguaje ni de un framework. Dice qué debe cumplir cualquier servicio que atiende peticiones o procesa trabajos en segundo plano. Para lo transversal, remite a las otras skills: la autenticación y las consultas parametrizadas están en `seguridad`, las pruebas en `pruebas` y los despliegues en `despliegue`.

## Antes de tocar nada

- Buscar en el proyecto `AGENTS.md`, `CLAUDE.md` o `CONTRIBUTING.md`. Si definen contratos, formatos o convenciones, mandan.
- Revisar si ya existe un contrato (documento de la API, esquema, cliente generado). Cambiarlo sin mirar lo existente rompe a quien lo usa.

## Contratos

- Cada endpoint o mensaje tiene una entrada y una salida definidas con un esquema. Lo que no está en el esquema no se acepta ni se devuelve.
- Las respuestas tienen la misma forma en todos los endpoints. Nunca se devuelve un objeto distinto según el caso sin un campo que lo indique.
- Los cambios son compatibles hacia atrás por defecto: añadir campos opcionales sí; quitar o renombrar campos, no. Un cambio incompatible va en una versión nueva de la API.
- Los nombres de campos y rutas siguen una sola convención en todo el proyecto.

## Validación en la entrada

- Las reglas de validación (dónde validar, qué validar, listas de valores permitidos) están en `seguridad`.
- Lo que fija esta skill es la respuesta: un valor inválido devuelve 400 con el formato de error de abajo y la lista de campos con problemas.

## Errores

- Un formato de error único para todo el servicio: un código estable, un mensaje para el usuario y un identificador de la petición.
- Los códigos de estado HTTP (o su equivalente) reflejan la causa real: 400 para entrada inválida, 401 o 403 para acceso, 404 para lo que no existe, 409 para conflicto, 5xx solo para fallos del servidor.
- Nunca se devuelve una traza, una consulta ni una ruta interna al cliente. Esos detalles van al registro.

## Idempotencia

- Las operaciones que se pueden repetir (pagos, envíos, creación con clave externa) aceptan una clave de idempotencia. Repetir la misma petición con la misma clave devuelve el mismo resultado y no duplica el efecto.
- Los trabajos en segundo plano se diseñan para ejecutarse más de una vez sin dañar datos.

## Configuración por entorno

- La configuración vive fuera del código: variables de entorno o archivos que no se suben al repositorio.
- Los entornos y sus diferencias están en `despliegue`. El código es el mismo en todos; solo cambia la configuración.
- Valores por defecto seguros. Si falta un valor obligatorio, el servicio no arranca y dice cuál falta.
- Los secretos siguen las reglas de `seguridad` y de `despliegue`.

## Límites y protección

Los orígenes permitidos (CORS) y los secretos están en `seguridad`. Los límites de tamaño, de tiempo y de peticiones son responsabilidad de esta skill:

- Tamaño máximo de cuerpo, tiempo máximo de espera y límite de peticiones por cliente en los endpoints expuestos.
- Las operaciones costosas tienen límite de concurrencia.
- Ante sobrecarga, responder con un error claro y no caerse.

## Registros y observabilidad

- Registros estructurados: nivel, mensaje, identificador de la petición y datos útiles para diagnosticar.
- Los datos que no van a los registros los define `privacidad-datos`; los secretos, `seguridad`.
- Cada petición tiene un identificador que viaja en la respuesta y en los registros.
- Un servicio debe poder decir si está sano y si puede atender peticiones. Ver la referencia de operación incluida al final de esta skill.

## Antes de dar algo por terminado

1. Los contratos afectados están actualizados y son compatibles, o el cambio de versión está documentado.
2. Las entradas se validan en el punto de entrada.
3. Los errores siguen el formato único y no filtran detalles internos.
4. Las operaciones repetibles son idempotentes o tienen una razón escrita para no serlo.
5. Las pruebas de `pruebas` cubren los casos de error y no solo el caso correcto.
6. `romper-sistema` se ha usado en los endpoints nuevos o cambiados, si el cambio es importante.
7. Se aplica `revision-final`.

Referencias incluidas al final de esta skill: contratos y errores, y operación.

---

## Referencia: `references/contratos-y-errores.md`

# Contratos y errores

## Forma de un error

Todo error tiene, como mínimo:

- Un código estable que el cliente puede usar para decidir (por ejemplo `ENTRADA_INVALIDA`, `NO_ENCONTRADO`, `CONFLICTO`). El código no cambia aunque cambie el texto.
- Un mensaje claro para una persona, en el idioma que el producto use.
- Un identificador de la petición, para cruzarlo con los registros.
- Opcionalmente, una lista de campos con problemas, cuando la entrada es inválida.

## Casos habituales

- Entrada inválida: 400, con la lista de campos y su motivo.
- Sin autenticación: 401. Sin permiso: 403. No distinguir entre "no existe" y "no tienes permiso" si eso revela información.
- Recurso inexistente: 404.
- Conflicto de estado o de versión: 409.
- Demasiadas peticiones: 429, con indicación de cuándo reintentar.
- Fallo interno: 500, con un mensaje genérico y el identificador. El detalle va solo al registro.

## Compatibilidad

- Añadir un campo opcional en la respuesta es compatible.
- Quitar, renombrar o cambiar el tipo de un campo no es compatible. Requiere nueva versión.
- Añadir un código de error nuevo es compatible solo si los clientes saben tratar códigos desconocidos.
- Documentar cada versión y su fecha de retirada.

## Fechas, números y textos

- Fechas en formato ISO 8601 y en UTC. La zona horaria se muestra en la interfaz, no se guarda como texto libre.
- Dinero en unidades enteras (por ejemplo centavos) o en un tipo decimal exacto. Nunca en coma flotante.
- Textos en UTF-8.

---

## Referencia: `references/operacion.md`

# Operación del servicio

## Salud

- Dos comprobaciones distintas:
  - Vivo: el proceso responde. No comprueba dependencias.
  - Listo: el servicio puede atender peticiones, con sus dependencias (base de datos, colas, servicios externos) disponibles.
- La comprobación de listo responde rápido y no hace trabajo pesado.

## Cierre ordenado

- Al recibir la señal de parada, dejar de aceptar peticiones nuevas, terminar las que están en curso y cerrar conexiones.
- Un trabajo a medio camino debe poder reanudarse o repetirse de forma segura (ver idempotencia en la sección principal de esta skill).

## Reintentos

- Solo reintentar fallos transitorios (tiempo de espera, conexión caída, 503).
- Reintentos con espera creciente y un límite. Nunca reintentos infinitos.
- No reintentar errores de entrada ni de permiso.

## Tiempo

- Guardar y comparar fechas en UTC.
- Ningún cálculo depende de la hora local del servidor.

## Métricas mínimas

- Número de peticiones, tiempos de respuesta y tasa de errores por endpoint.
- Tamaño de las colas de trabajo, si las hay.
- Una alerta por error sostenido, no por cada error aislado.

## Trabajos en segundo plano

- Cada trabajo tiene nombre, entrada definida, número máximo de reintentos y un destino para los que fallan definitivamente.
- Los fallos definitivos se registran y se pueden reprocesar a mano.