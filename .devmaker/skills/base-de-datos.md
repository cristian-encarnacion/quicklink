---
name: base-de-datos
description: Reglas para modelar, migrar y operar bases de datos en cualquier motor: esquemas versionados, migraciones reversibles, índices, transacciones, respaldos probados y datos de prueba separados. Usar al crear tablas, cambiar esquemas, escribir consultas de datos o preparar copias de seguridad.
---

# Base de datos

Esta skill no depende de un motor concreto. Lo que cambia entre motores (sintaxis, tipos, herramientas) va en referencias aparte. Para la seguridad de las consultas (parametrizarlas, permisos de la cuenta de la aplicación) remite a `seguridad`. Para las pruebas de migraciones y consultas remite a `pruebas`.

## Antes de tocar nada

- Revisar el esquema actual y las migraciones existentes. Nunca cambiar una migración que ya se aplicó en algún entorno.
- Buscar en el proyecto `AGENTS.md`, `CLAUDE.md` o `CONTRIBUTING.md` por convenciones de nombres y de migraciones.

## Modelado

- Cada dato tiene un solo dueño. Si dos tablas guardan lo mismo, una de las dos está de más.
- Claves primarias estables. No usar datos que cambian (un correo, un nombre) como clave.
- Tipos según lo que representan: dinero en enteros o decimal exacto; fechas en UTC; textos en UTF-8.
- Restricciones en la base de datos, no solo en la aplicación: claves foráneas, valores obligatorios, valores únicos y rangos válidos.
- Nombres en singular o plural según la convención del proyecto, y el mismo en todo el esquema.

## Migraciones

- Cada cambio de esquema es una migración nueva, versionada y con orden fijo.
- Toda migración tiene una forma de deshacerse, o una razón escrita para no tenerla.
- Los cambios que bloquean tablas grandes se hacen en pasos: añadir la columna, rellenar los datos, cambiar la aplicación y luego quitar lo viejo.
- Una migración no depende de la aplicación en un estado concreto. Debe funcionar en una base de datos vacía y en una con datos.
- Probar cada migración en una copia con datos parecidos a producción antes de aplicarla.

## Índices

- Un índice por cada consulta frecuente que filtra u ordena. Comprobar con el plan de ejecución antes de añadir uno.
- Los índices cuestan escritura y espacio. Un índice que nadie usa se quita.

## Transacciones y consistencia

- Un cambio que toca varias tablas va en una transacción.
- Las transacciones son cortas. No se espera a un servicio externo dentro de una transacción.
- Las escrituras concurrentes sobre el mismo dato tienen una estrategia explícita: bloqueo, versión o restricción única. No se confía en el orden de llegada.

## Consultas

- Consultas parametrizadas siempre (`seguridad`).
- Nunca traer todas las filas sin límite. Paginación en cualquier listado.
- Una consulta lenta se mide antes de optimizarla.

## Borrado

- Decidir por dato si el borrado es físico o lógico. Si es lógico, las consultas filtran por el estado de borrado en todas partes.
- Los plazos y el borrado de datos personales, también en los respaldos, siguen lo que dice `privacidad-datos`.

## Respaldos

- Hay respaldos automáticos y una copia fuera del mismo servidor.
- Un respaldo que nunca se ha restaurado no cuenta. Hay una prueba de restauración periódica y anotada.
- El tiempo de recuperación y la pérdida máxima de datos aceptable se escriben antes de que haga falta.

## Datos de prueba

- Los datos de prueba nunca son datos reales de personas.
- Un script o una herramienta crea el conjunto de datos de prueba, en lugar de copiarlo a mano.

## Antes de dar algo por terminado

1. La migración se ha probado en una copia y se puede deshacer, o se ha escrito por qué no.
2. Las restricciones están en la base de datos.
3. Las consultas nuevas tienen índice, paginación y parámetros.
4. Las transacciones cubren lo que debe ser atómico y no esperan a servicios externos.
5. Las pruebas de `pruebas` cubren la migración y las consultas críticas.
6. Se aplica `revision-final`.

Referencias incluidas al final de esta skill: migraciones, y respaldos y restauración.

---

## Referencia: `references/migraciones.md`

# Migraciones: lista de comprobación

## Antes de escribirla

- ¿Qué tablas grandes toca? Si son grandes, el cambio se hace en varios pasos.
- ¿La aplicación actual sigue funcionando con el esquema nuevo? Si no, hay que desplegar en el orden correcto.
- ¿Hay datos que transformar? Se transforman en la migración, con prueba.

## Patrones seguros

- Añadir columna: primero como opcional, luego se rellena, luego se vuelve obligatoria cuando ya no hay nulos.
- Renombrar: crear la columna nueva, copiar datos, cambiar la aplicación para leer ambas, luego quitar la vieja. Nunca renombrar en un solo paso.
- Quitar columna: primero dejar de usarla en la aplicación, desplegar, y solo después quitarla en una migración.
- Cambiar tipo: crear la columna nueva con el tipo correcto, migrar datos y cambiar la lectura.

## Después de aplicarla

- Verificar el conteo de filas y una muestra de datos.
- Anotar la migración y su resultado en el registro de cambios del proyecto.
- Si falla a medio camino, la base de datos debe quedar en un estado conocido y documentado.

---

## Referencia: `references/respaldos.md`

# Respaldos y restauración

## Qué respaldar

- Todos los datos que no se pueden regenerar.
- La configuración del motor (usuarios, permisos, extensiones) junto con los datos.
- Las migraciones y el esquema viven en el repositorio; el respaldo no sustituye al control de versiones.

## Frecuencia y retención

- Escribir la frecuencia de respaldo y la retención por tipo de dato.
- Mantener varias copias en el tiempo, no solo la última, para poder volver atrás de un error que tarda en notarse.

## Prueba de restauración

- Al menos una vez por periodo definido, restaurar una copia en un entorno aparte.
- Comprobar que la aplicación arranca con esa copia y que los datos cuadran con lo esperado.
- Anotar el tiempo que tardó y cualquier problema encontrado.

## Objetivos

- Objetivo de tiempo de recuperación: cuánto tarda volver a operar.
- Objetivo de punto de recuperación: cuántos datos recientes se pueden perder.
- Estos dos números se escriben en el proyecto antes de un incidente.

## Protección de las copias

- Cifradas en reposo y en tránsito.
- Acceso restringido a quien necesita restaurarlas.
- Las copias contienen datos personales: se tratan con el mismo cuidado que la base de datos original.