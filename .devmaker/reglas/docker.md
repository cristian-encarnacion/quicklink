# Regla

Docker se configura solo cuando el proyecto lo requiere. No lo agregues por defecto ni dentro de un cambio que no tenga relación.

## Cuándo lo requiere

- Tiene API, base de datos, workers o servicios que deben reproducirse igual en local y en producción.
- Necesita levantar varios servicios juntos (aplicación, base de datos, caché).
- El despliegue o la integración continua dependen de una imagen.
- Varias personas o entornos deben ejecutar el mismo stack sin instalar todo a mano.

No lo requiere un sitio estático, una app de escritorio que no empaqueta servicios, una biblioteca ni un script suelto.

## Qué debe cumplir

- Un servicio por contenedor. La aplicación y la base de datos van en imágenes y contenedores separados.
- Imagen base fijada por versión, nunca `latest`.
- Build multi-etapa: compilar en una etapa y copiar solo lo necesario a la imagen final.
- La imagen final no lleva herramientas de compilación ni dependencias de desarrollo.
- Ejecutar como usuario no root.
- Sin secretos en el `Dockerfile`, en `ARG` ni en `ENV`. Van por variables de entorno o por el gestor de secretos del entorno.
- `.dockerignore` obligatorio.
- `HEALTHCHECK` cuando el servicio lo permita.
- Los datos persistentes viven en volúmenes, nunca dentro de la imagen.
- En local, `compose.yaml` con volúmenes para datos y configuración por entorno.
- `.env` no se versiona; `.env.example` sí.

## Verificación mínima

- `docker compose config` es válido.
- `docker build` termina sin secretos en la imagen.
- El contenedor arranca como usuario no root y el healthcheck responde.

Las plantillas, los ejemplos por stack y la lista de comprobación completa están en la skill `convenciones-proyecto` (referencia de Docker). Esta regla decide cuándo hace falta y el mínimo; la skill explica cómo hacerlo.