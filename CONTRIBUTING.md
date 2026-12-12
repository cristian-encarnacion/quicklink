# Contribuir a QuickLink

Gracias por tu interés en contribuir a **QuickLink**. Esta guía resume las normas técnicas y el flujo de trabajo del repositorio.

## Principios de arquitectura y código

1. **Solo Rust en el backend:** toda la lógica de negocio, persistencia y acceso al sistema vive en `src-tauri/src/`. No introduzcas servidores Node.js ni lógica de negocio en los handlers IPC.
2. **Monolito Modular por Dominios + Capa de Aplicación Única:**
   - `domains/`: modelos, reglas puras y traits de puertos sin dependencias hacia infraestructura.
   - `application/`: única capa que orquesta casos de uso (`AppUseCases`).
   - `infrastructure/`: adaptadores concretos (persistencia JSON, rutas, Linux).
   - `presentation/`: comandos `#[tauri::command]` delgados que delegan en `Arc<dyn AppUseCases>`.
3. **Principios SOLID y tamaño de archivos:** mantén responsabilidades únicas (SRP), invierte dependencias hacia interfaces/traits (DIP), evita código muerto y procura que ningún archivo supere las **400 líneas**.
4. **Sistema de diseño JetBrains Islands:** la interfaz usa Tailwind CSS v4 y los tokens de `src/index.css` con iconos vectoriales (`lucide-react`), sin emojis en la interfaz ni píldoras decorativas.

## Requisitos de desarrollo

- Rust estable + Cargo
- Node.js (`>= 22.22.2`) y `npm`
- Dependencias de sistema de [Tauri 2](https://v2.tauri.app/start/prerequisites/)

```bash
npm install
npm run tauri dev
```

## Flujo de contribución

1. Haz un fork del repositorio y crea una rama desde `main`:
   ```bash
   git switch -c feat/descripcion-breve
   # o
   git switch -c fix/descripcion-breve
   ```
2. Realiza cambios atómicos y claros. Si modificas comportamiento, rutas o arquitectura, actualiza `README.md`, `CHANGELOG.md` y `docs/arquitectura.md`.
3. Ejecuta las comprobaciones locales antes de abrir tu Pull Request:
   ```bash
   npm test
   npm run lint
   npm run build
   cd src-tauri && cargo test
   cd src-tauri && cargo fmt --check
   ```
4. Abre un Pull Request describiendo el problema resuelto, los cambios realizados y las pruebas ejecutadas.

## Versionado

La versión fuente vive en `package.json`. `src-tauri/tauri.conf.json` la lee automáticamente y `npm run build` valida que `src-tauri/Cargo.toml` esté sincronizado mediante `scripts/sync-version.mjs`. Para actualizar versión:

```bash
npm version <nueva-version>
```

## Código de conducta

Mantén un trato respetuoso, constructivo y técnico en issues, discusiones y revisiones de código.
