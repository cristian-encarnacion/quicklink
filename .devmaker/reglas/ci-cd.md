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
- Reserva los builds pesados (empaquetado de la app) para `main` y tags; en los pull requests basta con tipos, pruebas y lint.
- Los secretos van en `secrets`, nunca escritos en el YAML ni en los logs.
- Nombra los jobs por lo que hacen: `lint`, `test`, `build`, `deploy`.

## Revisión de código

La revisión de CodeRabbit no se dispara desde el workflow. Se configura con `reviews.auto_review` en `.coderabbit.yaml`, como indica la regla `CodeRabbit`.
