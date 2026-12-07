# Regla

Todo repositorio debe tener `.coderabbit.yaml` en la raíz, versionado con el código.

Contenido mínimo:

```yaml
reviews:
  auto_review:
    enabled: true
    auto_incremental_review: true
  review_status: true
```

- Deja la revisión automática encendida: CodeRabbit revisa al abrir el pull request y en cada push, sin depender de un job de CI.
- No dispares la revisión desde el workflow con `@coderabbitai review` usando `GITHUB_TOKEN`: el comentario lo publica `github-actions[bot]` y CodeRabbit no lo trata como una petición de usuario fiable.
- Si hace falta controlar cuándo se revisa, usa `reviews.auto_review.labels` o `description_keyword` en lugar de comentarios desde CI.
- El archivo va en la raíz del repositorio, no dentro de `.github/`.
- No pongas secretos ni tokens en el archivo.
- Si el proyecto necesita configuración extra (idioma, rutas excluidas, reglas), añádela manteniendo `auto_review.enabled: true`.
- Si el repositorio aún no tiene workflow de CI, crea el archivo igual; la revisión automática no necesita workflow.
