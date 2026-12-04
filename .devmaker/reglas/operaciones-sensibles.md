# Regla

Antes de ejecutar una operación sensible, pide confirmación explícita al usuario. No la ejecutes por iniciativa propia aunque parezca parte del flujo.

Operaciones que requieren confirmación:

- `git push`, `git merge`, `git tag` y cualquier reescritura de historial.
- Desplegar a un entorno compartido o a producción.
- Migraciones destructivas (borrar tablas, columnas o datos), semillas que sobrescriben y restauraciones de respaldo.
- Borrado masivo de archivos, registros o recursos.
- Rotar o revocar secretos, claves o tokens.
- Llamadas a APIs de pago, envíos masivos de correo o mensajes.
- Cambiar permisos, reglas de firewall o configuración de facturación.

Reglas:

- Explica qué vas a hacer, sobre qué y cómo revertirlo.
- Confirma una sola vez por operación y con el alcance exacto.
- No agrupes varias operaciones sensibles en una sola confirmación.
- Si la operación ya se confirmó y el alcance cambia, vuelve a pedir confirmación.
- Si no hay forma de revertir, dilo antes.

El detalle de Git está en la skill `git-github`; el de despliegue, en `despliegue`; el de datos, en `base-de-datos`.