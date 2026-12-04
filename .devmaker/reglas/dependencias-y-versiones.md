# Regla

Usa `pnpm` como gestor de paquetes por defecto. No mezcles gestores: si el proyecto ya usa `npm` o `yarn`, respeta su lockfile y no introduzcas otro.

En `devDependencies`, fija versiones exactas: sin `^` ni `~`. En `dependencies`, sigue el criterio del proyecto, pero el lockfile es la referencia y debe estar en el repositorio.

Antes de añadir o actualizar una dependencia:

- Comprueba que no se resuelve con lo que ya hay.
- Revisa que esté mantenida y que su licencia sea compatible.
- Pasa la auditoría del ecosistema (`pnpm audit`) cuando cambies dependencias.
- Elimina las que queden sin uso.

No actualices dependencias fuera del alcance del cambio, salvo una corrección de seguridad.