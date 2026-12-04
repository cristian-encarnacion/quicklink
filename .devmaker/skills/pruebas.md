---
name: pruebas
description: Estrategia y reglas de pruebas automáticas: qué probar, cómo organizarlas y cuándo escribirlas. Usar al añadir funcionalidad, corregir un bug o cuando se pida crear o mejorar pruebas.
---

# Pruebas

Las pruebas dicen si el código hace lo que debe y protegen de romperlo al cambiarlo. Una prueba que falla por cualquier cosa, o que nadie lee, no sirve: mejor pocas pruebas que digan algo importante.

Antes de escribir pruebas, buscar en el proyecto qué herramienta usa y cómo se ejecutan (`AGENTS.md`, `CLAUDE.md`, `package.json`, `Cargo.toml`). Si no hay ninguna, proponer una mínima y decirlo en el informe.

## Qué probar primero

- Lógica de negocio y reglas: cálculos, validaciones, transformaciones. Son baratas de probar y valen mucho.
- Cada bug corregido: escribir primero una prueba que falle por ese bug, después corregirlo. Así no vuelve.
- Todo lo que entra y sale del sistema: lectura y escritura de archivos, JSON dañado, respuestas de red, datos inválidos.
- Los flujos principales de punta a punta, pocos y clave: abrir la app, crear un elemento, guardar, cerrar, reabrir y comprobar que sigue ahí.
- No probar: detalles internos de implementación, estilos visuales exactos, librerías de terceros, getters triviales.

## Forma de una prueba

- Pirámide: muchas pruebas unitarias rápidas, algunas de integración entre piezas y pocas de extremo a extremo.
- Nombres legibles que describan el comportamiento: "rechaza un nombre vacío", no "test1".
- Tres pasos claros: preparar, actuar, comprobar. Una idea por prueba.
- Independencia: ninguna prueba depende de que otra corra antes. Cada una crea sus propios datos.
- Determinismo: sin fechas reales, azar, red real ni esperas fijas. Inyectar el reloj y los datos aleatorios.
- Dobles de prueba solo en los bordes (disco, red, sistema). No simular la lógica propia: si una prueba necesita simular medio proyecto, el diseño es el problema.

## Por tecnología

Las indicaciones para Rust, React con TypeScript, Tauri, API HTTP, SQL y migraciones, móvil con React Native/Expo y archivos JSON están en la referencia incluida al final de esta skill. Leer solo la sección de la tecnología que use el proyecto. Si usa otra, aplican los principios generales y se dice en el informe qué no se pudo cubrir.

## Antes de dar algo por terminado

1. Ejecutar la suite completa, no solo las pruebas nuevas.
2. Si la prueba nace de un bug, comprobar que falla sin la corrección y pasa con ella.
3. Nunca desactivar ni marcar como ignorada una prueba para que pase. Si falla y no se sabe por qué, se dice en el informe.
4. La cobertura sirve para encontrar zonas sin probar, no como objetivo. No perseguir un porcentaje.
5. En el informe: qué se probó, qué no y por qué.

Si el proyecto no tiene pruebas, no se inventa una infraestructura grande: se añade la mínima para la parte que se toca.

---

## Referencia: `references/por-tecnologia.md`

# Pruebas por tecnología

Leer solo la sección que corresponda al proyecto. La estrategia general está en la sección principal de esta skill.

## Rust

- Pruebas unitarias junto a la lógica pura; pruebas de integración en su carpeta. Usar directorios temporales para los archivos.

## React y TypeScript

- Probar lo que ve y hace el usuario (textos, roles, eventos), no la estructura interna. Los hooks se prueban por su comportamiento.

## Tauri

- La lógica vive en Rust y se prueba ahí; los comandos son capas finas, así que se prueba el servicio que llaman. Las pruebas con la app real son pocas y se marcan como lentas.

## API HTTP

- Probar el contrato antes que la implementación: entrada válida, entrada inválida, campos que faltan y tipos incorrectos.
- Cubrir códigos de estado, forma única de error, autenticación, permisos e idempotencia cuando exista.
- Usar un servidor de pruebas o dobles en el borde; nunca depender de una red real ni de servicios de terceros.
- Probar los límites: tamaño de cuerpo, tiempo de espera y tasa de peticiones.

## SQL y migraciones

- Probar cada migración en una base vacía y en una copia con datos representativos, nunca contra producción.
- Comprobar que la migración se puede deshacer, o que existe una razón escrita para no hacerlo.
- Probar restricciones (claves foráneas, únicos, obligatorios) y las consultas críticas con datos límite.
- Verificar el conteo y una muestra de datos después de migrar.

## Móvil (React Native/Expo)

- Probar la lógica y los hooks con pruebas unitarias; los componentes con una librería de testing, por lo que ve y hace el usuario.
- Los flujos críticos se prueban en emulador o dispositivo, pocos y marcados como lentos.
- No depender de la red real, del reloj ni de permisos del dispositivo: inyectarlos o simularlos en el borde.

## Persistencia en archivos JSON

- Probar archivo ausente, archivo dañado, escritura interrumpida (temporal que queda) y migración de versión de esquema.