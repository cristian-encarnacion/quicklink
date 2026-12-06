# Regla

Los workflows de CI/CD se crean solo cuando el proyecto los necesita. Por lo general no hacen falta; no los agregues por defecto ni dentro de un cambio que no tenga relación.

## Cuándo crearlos

- El proyecto se publica o despliega con frecuencia.
- Hay que verificar lint, tipos, pruebas o build en cada pull request.
- Se necesita repetir una comprobación que hoy se hace a mano.

## Cómo crearlos

- Un workflow por propósito: uno de CI (lint, tipos, pruebas, build) y otro de despliegue. No un archivo que lo haga todo.
- Disparadores explícitos: `pull_request`, `push` a `main` y `workflow_dispatch` cuando haga falta.
- Fija la versión de cada action (`actions/checkout@v4` o su SHA) y declara `permissions` mínimos.
- Cachea dependencias y evita jobs duplicados.
- Los secretos van en `secrets`, nunca escritos en el YAML ni en los logs.
- Nombra los jobs por lo que hacen: `lint`, `test`, `build`, `deploy`.

## Último job obligatorio: CodeRabbit

Todo workflow de pull request termina con este job, que pide la revisión de CodeRabbit:

```yaml
  coderabbit:
    needs: test
    runs-on: ubuntu-latest
    permissions:
      pull-requests: write
    steps:
      - name: Pedir revisión a CodeRabbit
        run: gh pr comment "${{ github.event.pull_request.number }}" --repo "${{ github.repository }}" --body "@coderabbitai review"
        env:
          GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

- `needs: test` debe apuntar al job de pruebas real del workflow. Si se llama distinto, ajusta el nombre.
- El job solo tiene sentido en `pull_request`. Si el workflow también corre en `push`, añade `if: github.event_name == "pull_request"`.
- No cambies el cuerpo del comentario: CodeRabbit se activa con `@coderabbitai review`.
- No hace falta `actions/checkout` en este job: `--repo "${{ github.repository }}"` indica a `gh` sobre qué repositorio comentar y evita el error `fatal: not a git repository` en un workspace sin checkout.
El contenido mínimo de `.coderabbit.yaml` está en la regla `CodeRabbit`.