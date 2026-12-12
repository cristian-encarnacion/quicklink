# Arquitectura de QuickLink

QuickLink implementa una arquitectura **Monolito Modular por Dominios + Capa de Aplicación Única** bajo principios **SOLID**, con el backend completo en **Rust** (sin servidor Node.js) y la interfaz de escritorio construida en React con **Tailwind CSS v4** y el sistema visual **JetBrains Islands (`Dark` / `Light`)**.

## Regla de dependencia (SOLID / DIP)

```text
presentation (Tauri IPC) ──▶ application (AppUseCases) ──▶ domains (Modelos, Reglas y Puertos)
                                                                     ▲
infrastructure (Paths, JSON Store, Adaptadores Linux) ───────────────┘
```

- `domains/` no importa nada de `application/`, `infrastructure/` ni `presentation/`.
- `application/` solo conoce los modelos, reglas y traits de `domains/`.
- `infrastructure/` implementa los traits definidos en `domains/` y conecta la aplicación en `infrastructure/bootstrap.rs`.
- `presentation/tauri_commands.rs` invoca exclusivamente `Arc<dyn AppUseCases>` y ejecuta operaciones pesadas de disco/procesos con `tauri::async_runtime::spawn_blocking`.

## Mapa de módulos

### Backend Rust (`src-tauri/src/`)

| Módulo | Responsabilidad |
|---|---|
| `domains/apps/model.rs` | Entidades y objetos de valor (`AppEntry`, `AppMetadata`, `IconAction`, `StoreData`, `StoreLoad`, `StoreStatus`). |
| `domains/apps/rules.rs` | Validación pura de nombres, `.AppImage` y ejecutables de Linux, detección mágica AppImage, extensiones de ícono e historial de versiones. |
| `domains/apps/ports.rs` | Traits segregados por responsabilidad (`AppStoreRepository`, `ManagedPathResolver`, `AppImageCopier`, `MetadataExtractor`, `IconStore`, `LauncherScriptWriter`, `DesktopEntryWriter`, `IntegrityChecker`, `SystemLauncher`). |
| `domains/categories/rules.rs` | Normalización, validación, deduplicación, renombrado y eliminación de categorías. |
| `application/mod.rs` | Trait `AppUseCases` y fachada `QuickLinkApplication`. |
| `application/dto.rs` | DTOs de entrada de la capa de aplicación (`UpdateAppCommand`). |
| `application/use_cases/*` | Un archivo por caso de uso (`get_store_status`, `list_apps`, `list_categories`, `add_category`, `rename_category`, `delete_category`, `import_app`, `open_app`, `update_app`, `update_app_version`, `update_app_categories`, `delete_app`). |
| `infrastructure/bootstrap.rs` | Raíz de composición que instancia e inyecta los adaptadores Linux en `Arc<dyn AppUseCases>`. |
| `infrastructure/paths.rs` | Resolución de directorios administrados y confinamiento léxico/canónico (`ensure_managed_path`). |
| `infrastructure/store/json_store.rs` | Carga tolerante, escritura atómica (`.tmp` + `sync_all` + `rename`) y recuperación automática desde `.bak`. |
| `infrastructure/linux/*` | Adaptadores de sistema: copia atómica, extracción SquashFS, íconos, SHA-256, script Bash sin FUSE, archivo `.desktop` y lanzador `gio`. |
| `presentation/tauri_commands.rs` | Adaptadores `#[tauri::command]` delgados sin lógica de negocio. |

### Frontend (`src/`)

| Módulo | Responsabilidad |
|---|---|
| `src/index.css` | Tokens **JetBrains Islands Dark / Islands Light**, tipografía (`Plus Jakarta Sans` + `JetBrains Mono`) y clases `.dm-island` / `.dm-tabular`. |
| `src/shell/` | Contenedores y primitivas (`TopBar`, `Rail`, `IslaPanel`, `IslaCabecera`, `ModalBase`, `ToastNotificacion`). |
| `src/domains/apps/` | Tabla alineada de aplicaciones (`AppListIsland`), modal de edición (`EditAppModal`), tipos y filtrado puro (`filterApps.ts`). |
| `src/domains/categories/` | Barra lateral de categorías (`ToolStripeCategories`) y modales de creación y edición (`CreateCategoryModal`, `EditCategoryModal`). |
| `src/application/` | Capa de aplicación única en cliente (`ports.ts`, `usePreferences.ts`, `useToast.ts`, `useAppCatalog.ts`, `useQuickLinkApp.ts`). |
| `src/lib/ipc.ts` | Adaptador único de llamadas `invoke` y diálogos nativos de Tauri. |
| `src/lib/i18n.ts` | Diccionario bilingüe español/inglés (`t(lang, key, params)`). |

## Flujos principales

1. **Importar (`import_app`):** valida `.AppImage` o ejecutable de Linux (ELF, script o archivo ejecutable) -> calcula SHA-256 -> copia atómica a `~/Applications/<id>[.AppImage]` -> extrae metadatos e ícono solo si tiene firma AppImage -> genera script `~/.config/quicklink/bin/<id>.sh` y `.desktop` en `~/.local/share/applications/` -> persiste el registro atómicamente.
2. **Abrir (`open_app`):** verifica confinamiento de rutas -> valida SHA-256 -> regenera script/acceso si faltan cabeceras `StartupNotify` -> ejecuta mediante `gio launch` con respaldo directo al script (con `--appimage-extract-and-run` solo en AppImages).
3. **Actualizar versión (`update_app_version`):** valida el nuevo `.AppImage` -> reemplaza atómicamente -> recalcula SHA-256 -> guarda la versión previa en `version_historial` -> actualiza metadatos conservando nombre, ícono y categorías del usuario.
4. **Editar (`update_app` / `update_app_categories`):** valida nombre y acción de ícono (`keep`, `reset`, `set`) -> actualiza `.desktop` y registro.
5. **Eliminar (`delete_app`):** valida que binario, script, `.desktop` e ícono pertenezcan a los directorios administrados y que el `.desktop` corresponda al `id` -> borra los archivos -> actualiza el registro.
