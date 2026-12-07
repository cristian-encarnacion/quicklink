---
name: movil
description: Reglas para apps móviles con React Native y Expo: navegación, pantallas, estado, permisos, almacenamiento local, builds, tiendas y pruebas en dispositivo. Usar al crear o cambiar una app móvil, configurar Expo, preparar un build o publicar en App Store o Google Play.
---

# Móvil

Una app móvil se juzga en el dispositivo: si tarda en abrir, gasta batería, pide permisos sin explicar o se rompe sin red, el resto da igual. Esta skill cubre el ciclo completo con React Native y Expo; los principios generales de código están en `buenas-practicas` y los de pruebas en `pruebas`.

## Cuándo no aplicar

- Apps de escritorio (usar `escritorio`) o interfaces web (usar `buenas-practicas-web`).
- Si el proyecto usa Flutter, Swift o Kotlin, aplican las reglas generales; la configuración concreta depende de su stack.
- Si el proyecto define su propio flujo en `AGENTS.md`, `CLAUDE.md` o `CONTRIBUTING.md`, manda ese.

## Estructura

- Organizar por funcionalidad, no por tipo de archivo: cada carpeta agrupa pantalla, componentes, hooks y servicios de esa funcionalidad.
- Separar la lógica de la pantalla. La pantalla compone; los hooks y servicios hacen el trabajo y se pueden probar sin renderizar.
- Un componente por archivo. Los componentes compartidos viven en una carpeta común con nombre propio, no en `utils`.
- El acceso a red, almacenamiento y permisos va detrás de un módulo del proyecto. La pantalla no llama directamente al SDK del dispositivo.
- No duplicar la lógica entre iOS y Android. Si algo difiere, aislarlo en un archivo por plataforma.

## Navegación y estado

- Usar el enrutador que ya tenga el proyecto (Expo Router o React Navigation); no mezclar dos.
- Las rutas llevan nombre estable y parámetros tipados. No pasar objetos grandes por parámetros; pasar un identificador y leer del almacén.
- El estado del servidor y el estado local son cosas distintas. El del servidor se cachea y se invalida; el local se guarda solo si debe sobrevivir a cerrar la app.
- No guardar estado derivado. Si se puede calcular, se calcula.
- Toda pantalla debe funcionar en los estados: cargando, vacío, con datos y con error. No dejar el error para el final.

## Interfaz

- Respetar las guías de la plataforma: navegación, botón atrás de Android, gestos de iOS y áreas seguras.
- Tocar objetivos de al menos 44×44 puntos. Texto legible sin zoom y con el tamaño de letra del sistema.
- Modo claro y oscuro si el proyecto los ofrece. No hardcodear colores: usar los tokens del proyecto.
- Manejar el teclado: la pantalla no debe quedar tapada por el campo activo; cerrar el teclado al enviar.
- Las listas largas usan listas virtualizadas; no renderizar cientos de elementos de golpe.
- No bloquear la interfaz con trabajo pesado. Lo lento va fuera del hilo de render.

## Permisos y datos del dispositivo

- Pedir el permiso cuando se necesita y explicar para qué, justo antes. No pedir todos al abrir.
- Si el usuario lo niega, la app sigue funcionando en lo posible y ofrece cómo activarlo en ajustes.
- Acceder a cámara, ubicación, contactos o archivos solo si la funcionalidad lo exige; declarar el uso en la configuración de la app.
- Los datos sensibles se guardan en el almacenamiento seguro del sistema (Keychain/Keystore), no en texto plano.
- No registrar en logs datos personales, tokens ni contenido del usuario.

## Red y modo sin conexión

- Toda llamada de red puede fallar o tardar. Mostrar error, permitir reintentar y no dejar la pantalla en carga infinita.
- Tiempo de espera y cancelación explícitos. Al salir de la pantalla, cancelar lo que ya no se usa.
- Si la app debe funcionar sin red, seguir `offline-first`; no improvisar una cola de escritura dentro de la pantalla.
- Las imágenes y respuestas se cachean según lo que el proyecto necesite; no cachear todo por defecto.

## Configuración y builds

- Las claves y URLs por entorno viven en la configuración del build (`app.config.ts` o variables de entorno), nunca en el código.
- Fijar la versión de la app y el número de build. Subir ambos en cada publicación; el número de build nunca se repite.
- Un build de producción no lleva herramientas de desarrollo, ni menús de depuración, ni `console.log`.
- Probar el build real en un dispositivo antes de publicar, no solo en el simulador.
- Actualizaciones OTA: solo para cambios de JavaScript compatibles con la versión nativa publicada. Un cambio nativo exige build y revisión nueva.

## Tiendas

- Revisar las políticas de la tienda antes de publicar: privacidad, permisos, contenido y compras.
- La ficha necesita descripción, capturas, icono, política de privacidad y clasificación por edad.
- Declarar el uso de datos y el seguimiento con exactitud. Una declaración falsa provoca el rechazo.
- Probar la instalación desde una compilación interna antes de enviar a revisión.
- Guardar las credenciales de firma fuera del repositorio y con respaldo.

## Pruebas

- Probar la lógica y los hooks con pruebas unitarias.
- Probar los componentes por lo que ve y hace el usuario.
- Los flujos críticos se prueban en emulador o dispositivo, pocos y marcados como lentos.
- No depender del reloj, la red ni los permisos reales: inyectarlos o simularlos en el borde.

## Antes de dar algo por terminado

1. La app abre sin red y muestra un error útil.
2. Cada pantalla cubre carga, vacío, datos y error.
3. Los permisos se piden con contexto y la app sigue usable si se niegan.
4. No hay secretos ni datos personales en el código ni en los logs.
5. El build de producción arranca en un dispositivo real.
6. Versión y número de build actualizados.
7. Se aplica `revision-final`.
