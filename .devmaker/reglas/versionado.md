# Regla

Cada cambio debe ajustar la versión en el archivo de versión del stack del proyecto (`package.json`, `Cargo.toml`, `pyproject.toml` u otro) según SemVer (MAJOR.MINOR.PATCH). La versión se define en un solo lugar y se propaga desde ahí.

- **PATCH** (1.0.0 → 1.0.1): corrección de errores sin cambios de funcionalidad.
- **MINOR** (1.0.0 → 1.1.0): funcionalidad nueva compatible con lo anterior.
- **MAJOR** (1.0.0 → 2.0.0): cambios incompatibles en la API o en el comportamiento público.

Mientras el proyecto esté en `0.x.y`, los cambios incompatibles suben MINOR. Un cambio que no toque el comportamiento del proyecto (solo documentación o formato) no requiere cambiar la versión, pero debe indicarse en el resumen.