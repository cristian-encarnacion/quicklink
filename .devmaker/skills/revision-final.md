---
name: revision-final
description: Lista de verificación antes de dar un trabajo por terminado, hacer commit o abrir un pull request: cambios enfocados, tamaño y estructura, seguridad, estilo, entornos, pruebas y resumen corto. Usar al terminar una tarea de código, antes de un commit, o cuando se pida revisar un cambio.
---

# Revisión final

Es la dueña del cierre de cualquier tarea de código: las otras skills de buenas prácticas remiten aquí. Hacer estos pasos en orden y solo contar como hecho lo que se verificó de verdad.

1. **Ver qué cambió.** Revisar el diff completo. Todo cambio debe estar relacionado con lo pedido. Quitar restos de depuración, código comentado y archivos que no corresponden.
2. **Tamaño y estructura.** Comprobar lo creado o modificado contra las señales de tamaño de `buenas-practicas`; si alguna se supera, justificarlo en el informe. Revisar también que cada archivo tiene una responsabilidad y que no hay sobreingeniería.
3. **Seguridad.** Si el cambio toca archivos, red, comandos del sistema, base de datos, comunicación entre procesos o datos de usuario, aplicar la skill `seguridad`. Si toca un modelo de IA, prompts, herramientas conectadas o datos enviados a un proveedor, aplicar `ia`. Buscar secretos en el diff antes de cualquier commit.
4. **Interfaz y estilo.** Si la interfaz es web o webview, aplicar `buenas-practicas-web` (construcción, móvil, escritorio, temas, teclado). Si es móvil nativo (React Native/Expo), aplicar `movil`, `buenas-practicas` y `pruebas`. Si hay tokens o componentes compartidos, aplicar `sistema-diseno`. Si hay varios idiomas, aplicar `i18n`. El estilo concreto lo define el proyecto (su guía de estilo o su skill de estilo).
5. **Entornos.** Si el cambio toca un servicio o una API, aplicar `backend`. Si toca tablas, esquemas, migraciones o consultas, aplicar `base-de-datos`. Si toca configuración, secretos, publicación o entornos, aplicar `despliegue`. Si toca una app de escritorio, aplicar `escritorio`. Si la app debe funcionar sin red o sincroniza, aplicar `offline-first`. Si toca dependencias, formato, `.gitignore` o Docker, aplicar `convenciones-proyecto`. Si el cambio está listo para publicarse, pasar `romper-sistema` por los puntos que toca.
6. **Documentación.** Si el cambio altera lo que el usuario o un desarrollador ve o usa (funciones, comandos, instalación, versión), actualizar README, CHANGELOG y demás según `documentacion`.
7. **Ejecutar.** Correr el formateador, el linter, la comprobación de tipos, la compilación y las pruebas que use el proyecto, y aplicar `pruebas` para cubrir lo que el cambio toca. Si algo falla, corregirlo o decirlo; no declararlo terminado.
8. **Commit (solo si se va a hacer).** Las reglas de commits, ramas y pull requests están en `git-github` y en las reglas globales de Dev Maker; aplicarlas si se hace uno.
9. **Informe.** Terminar con unas pocas líneas: qué cambió, qué se verificó y qué queda pendiente o dudoso.

Si no se pudo ejecutar o aplicar algo (no hay pruebas, falta una herramienta, no existe la skill de estilo o de entorno del proyecto), decirlo explícitamente en el informe en lugar de omitirlo.
