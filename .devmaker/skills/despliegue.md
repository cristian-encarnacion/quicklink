---
name: despliegue
description: Reglas para llevar código a entornos de prueba y producción: configuración y secretos por entorno, integración continua, despliegues reversibles, comprobaciones de salud y registro de incidentes. Usar al preparar un despliegue, configurar un entorno o automatizar una publicación.
---

# Despliegue y entornos

Esta skill no depende de una plataforma. Describe cómo se llevan cambios desde el repositorio hasta cada entorno de forma repetible y reversible. Los secretos siguen las reglas de `seguridad`; las pruebas que corren antes de desplegar, las de `pruebas`; y la revisión final, `revision-final`.

## Entornos

- Mínimo tres: desarrollo (local), pruebas (equivalente a producción, con datos falsos) y producción.
- El mismo artefacto se promueve de un entorno a otro. No se recompila para producción.
- Cada entorno tiene su propia base de datos, sus propias credenciales y sus propias claves. Nunca se comparten.
- Un entorno de pruebas que no se parece a producción es una fuente de falsa seguridad. Las diferencias se anotan.

## Configuración y secretos

- La configuración que cambia entre entornos vive fuera del código.
- Las reglas de secretos están en `seguridad`. Aquí se exige que la rotación esté documentada y probada: es un procedimiento normal, no una emergencia.

## Integración continua

- Cada cambio pasa por las mismas comprobaciones automáticas: formato, análisis estático, pruebas y compilación para cada sistema destino.
- Si una comprobación falla, el cambio no avanza. No se salta una comprobación para desplegar.
- Los artefactos son reproducibles: la misma entrada produce el mismo resultado.

## Despliegue

- Antes de publicar: la versión está anotada, el registro de cambios está actualizado y las migraciones están probadas (`base-de-datos`).
- Despliegues graduales cuando el servicio lo permite: una parte de los usuarios primero, luego el resto.
- Cada despliegue tiene un plan de vuelta atrás escrito antes de empezar.
- Los cambios que no se pueden revertir (quitar datos, cambiar formatos guardados) se separan en su propio despliegue y se confirman antes.

## Comprobaciones después de desplegar

- Comprobación de salud y de listo, como indica la referencia de operación de la skill `backend`.
- Una prueba de humo: el flujo principal funciona de punta a punta.
- Vigilar errores y tiempos de respuesta durante un periodo definido.

## Vuelta atrás

- Volver a la versión anterior debe ser un paso documentado y probado.
- Si la vuelta atrás implica migraciones, debe existir un camino para cada una (ver `base-de-datos`).
- Decidir antes quién tiene permiso para volver atrás y en qué casos.

## Registro de incidentes

- Cada incidente en producción tiene un registro breve: qué pasó, cuándo, cuánto duró, qué lo causó, cómo se resolvió y qué cambia para que no vuelva a pasar.
- El registro no busca culpables. Busca causas.
- Un incidente que se repite sin cambio en el proceso es un fallo del proceso.

## Antes de dar algo por terminado

1. Las comprobaciones automáticas pasan en el cambio final.
2. La configuración del entorno destino está completa y no tiene secretos en el repositorio.
3. El plan de vuelta atrás existe y se ha revisado.
4. La prueba de humo está definida.
5. Se aplica `revision-final`.

Referencias incluidas al final de esta skill: entornos y configuración, y registro de incidentes.

---

## Referencia: `references/entornos-y-configuracion.md`

# Entornos y configuración

## Tabla de entornos

Mantener en el proyecto una tabla con, por entorno:

- Propósito.
- Dónde corre y quién tiene acceso.
- Qué base de datos usa y de quién son sus datos.
- Cómo se despliega y cuánto tarda.
- Cuál es su diferencia con producción.

## Qué va en la configuración

- Direcciones de servicios externos y nombres de host.
- Niveles de registro.
- Límites (tamaños, tiempos, tasas).
- Banderas de funcionalidades, con un valor por defecto seguro.

## Qué nunca va en la configuración del repositorio

- Contraseñas, claves, tokens y certificados privados.
- Datos personales de ningún entorno.
- Rutas locales de una máquina concreta.

## Ejemplo de decisión

Una funcionalidad nueva se despliega apagada por defecto. Se enciende primero en pruebas, luego en un grupo pequeño de producción y, por último, para todos. Apagarla de nuevo es una configuración, no un despliegue.

---

## Referencia: `references/incidentes.md`

# Registro de incidentes

## Plantilla

- Título breve.
- Fecha y hora de inicio y de fin, en UTC.
- Impacto: qué usuarios o funciones se vieron afectados y en qué medida.
- Causa directa: lo que falló.
- Causa de fondo: por qué pudo fallar y por qué no se detectó antes.
- Cómo se resolvió, paso a paso.
- Acciones para evitar que vuelva a pasar, con dueño y fecha.

## Tono

- Sin culpables. Se describe qué pasó y qué condiciones lo permitieron.
- Los datos sensibles afectados se describen de forma general, sin copiar datos personales.

## Después

- Las acciones se revisan en la siguiente reunión de mantenimiento o al cerrar el ciclo.
- Si un tipo de incidente se repite, se revisa el proceso, no solo la solución puntual.