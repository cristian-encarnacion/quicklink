# Política de Seguridad

## Modelo de seguridad de QuickLink

QuickLink opera sobre archivos ejecutables y entradas del menú de escritorio del usuario en Linux, por lo que aplica controles defensivos en el backend Rust:

- **Confinamiento de rutas administradas:** toda operación de lectura, ejecución o borrado valida previamente mediante `ensure_managed_path` que las rutas pertenezcan a los directorios administrados (`~/Applications`, `~/.config/quicklink/bin`, `~/.config/quicklink/icons` y `~/.local/share/applications`), rechazando recorridos `..` o rutas externas.
- **Verificación de integridad SHA-256:** al importar o actualizar un `.AppImage` o ejecutable administrado se calcula su hash SHA-256 y se verifica antes de lanzar la aplicación. Si el archivo fue alterado o está corrupto, la ejecución se bloquea.
- **Escrituras atómicas y recuperación:** el registro (`quicklink-store.json`) y los binarios/scripts se escriben en archivos temporales, se sincronizan a disco (`sync_all`) y se reemplazan con `rename`, conservando un respaldo `.bak`.
- **Saneamiento de entradas y escapes:**
  - Nombres de aplicación validados contra caracteres de control, separadores de ruta y nombres reservados.
  - Extensiones de ícono limitadas a formatos gráficos permitidos (`png`, `svg`, `svgz`, `xpm`, `jpg`, `jpeg`, `webp`, `ico`, `bmp`).
  - Valores en archivos `.desktop` y scripts Bash escapados explícitamente para evitar inyección.

## Versiones soportadas

| Versión | Estado |
|---|---|
| `1.3.x` | Soportada |
| `< 1.3.0` | Sin soporte |

## Cómo reportar una vulnerabilidad

Si detectas una vulnerabilidad de seguridad (por ejemplo, escape de rutas administradas, inyección en `.desktop` o scripts de lanzamiento, o fallos en la verificación de integridad):

1. **No abras un issue público** con detalles explotables.
2. Envía un reporte privado a los mantenedores mediante **GitHub Security Advisories** ("Report a vulnerability" en la pestaña *Security* del repositorio) indicando:
   - Versión de QuickLink y distribución Linux utilizada.
   - Pasos exactos para reproducir el problema o prueba de concepto.
   - Impacto potencial y mitigación sugerida si la conoces.
3. Recibirás confirmación y seguimiento mientras se prepara una corrección antes de su divulgación pública.
