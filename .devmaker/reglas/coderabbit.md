# Regla

Todo repositorio debe tener `.coderabbit.yaml` en la raíz, versionado con el código.

Contenido mínimo:

```yaml
reviews:
  auto_review:
    enabled: false
```

- `auto_review.enabled: false` desactiva la revisión automática. La revisión se pide explícitamente desde el último job del workflow de CI con `@coderabbitai review`.
- El archivo va en la raíz del repositorio, no dentro de `.github/`.
- No pongas secretos ni tokens en el archivo.
- Si el proyecto necesita configuración extra (idioma, rutas excluidas, reglas), añádela sin volver a activar `auto_review`.
- Si el repositorio aún no tiene workflow de CI, crea el archivo igual; la petición explícita se añade cuando exista el workflow (ver regla `CI/CD`).