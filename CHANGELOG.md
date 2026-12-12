# Changelog

Formato basado en [Keep a Changelog](https://keepachangelog.com/es/1.1.0/).

## [1.3.0] - 2026-12-12

### Agregado

- Edición y eliminación de categorías desde la barra lateral (`rename_category`, `delete_category`, `EditCategoryModal`), propagando los cambios a las aplicaciones asignadas.
- Soporte para importar ejecutables de Linux (binarios ELF, scripts y archivos `.bin`/`.run`/`.sh` o sin extensión) además de `.AppImage`, detectando AppImages reales por cabecera antes de extraer metadatos o usar respaldo FUSE.
- Indicador de progreso en vivo y notificación persistente mientras se importa una aplicación.
- Diseño de icono oficial y favicon SVG/PNG adaptado al sistema visual **JetBrains Islands**.
- Documentación pública completa para repositorio abierto: `README.md`, `SECURITY.md`, `CONTRIBUTING.md`, `docs/arquitectura.md` y plantillas de issues y pull requests en `.github/`.
- Buscador global en tiempo real (`Ctrl+K`) y notificaciones toast semánticas en la interfaz.
- Separación explícita de hooks de aplicación en frontend (`ports.ts`, `usePreferences.ts`, `useToast.ts`, `useAppCatalog.ts`, `useQuickLinkApp.ts`).

### Cambiado

- Migración completa del backend Rust a una arquitectura **Monolito Modular por Dominios + Capa de Aplicación Única** (`domains/`, `application/`, `infrastructure/`, `presentation/`) aplicando principios SOLID e inversión de dependencias mediante `AppUseCases`.
- Rediseño integral de la interfaz con **Tailwind CSS v4** y el sistema **JetBrains Islands Dark / Islands Light** (`Plus Jakarta Sans` + `JetBrains Mono`, ventana `1200×720`, tabla alineada por columnas y modales con foco controlado).
- Todos los archivos fuente mantienen responsabilidades acotadas por debajo de 400 líneas.

### Eliminado

- Código, fuentes y assets sin uso (`LilitaOne-Regular.ttf`, `Outfit-Variable.ttf`, `vite.svg`, `tokens.css`, `app.css` y componentes heredados).

## [1.2.2] - 2026-12-06

### Cambiado

- Reglas, skills y design systems ajustados al proyecto.

### Corregido

- `engines.node` usa el rango admitido por jsdom 31 y se actualiza Vite a 8.4.1.
- Se añaden `.coderabbit.yaml` y el job final de CodeRabbit.

## [1.2.1] - 2026-12-06

### Corregido

- El pipeline vuelve a ejecutar las pruebas del frontend con Node.js 24, compatible con Vitest 5 y jsdom 31.

## [1.2.0] - 2026-12-05

### Agregado

- Las categorías creadas por el usuario se guardan en el registro y sobreviven a reinicios, aunque todavía no estén asignadas a ninguna aplicación.
- Pruebas de filtrado, agregación de categorías, copia atómica y validación de nombres y rutas administradas.

### Cambiado

- Los comandos de importar, abrir, actualizar y eliminar se ejecutan fuera del hilo principal para no congelar la interfaz.
- Versión del proyecto actualizada a `1.2.0`.

## [1.1.0] - 2026-12-05

### Agregado

- Búsqueda y filtrado de aplicaciones por nombre o versión.
- Categorías por aplicación e historial de versiones.
- Verificación de integridad SHA-256 antes de abrir una aplicación.
- Interfaz bilingüe español/inglés con preferencia persistente.

## [1.0.0] - 2026-11-21

### Agregado

- Primera versión funcional de QuickLink (Tauri 2 + React + TypeScript + Rust) con importación, ejecución con respaldo sin FUSE 2, edición, actualización y eliminación segura de AppImages.
