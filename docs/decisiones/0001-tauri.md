# 0001 - Usar Tauri 2 como framework de escritorio

- Estado: aceptada
- Fecha: 2026-11-16

## Contexto

QuickLink es una aplicación de escritorio para Linux que debe integrarse con el sistema de archivos, ejecutar AppImages y empaquetarse para distintas distribuciones.

## Decisión

Usar **Tauri 2 (estable)** con backend en Rust para la lógica y acceso al sistema, y un frontend web para la interfaz.

## Alternativas consideradas

- **Electron:** mayor huella y consumo de recursos; no necesario para el alcance actual.
- **GTK/Qt nativos:** mayor costo de desarrollo de UI frente a un stack web conocido para la interfaz.

## Consecuencias

- La lógica de negocio, acceso a archivos y operaciones del sistema se implementan en Rust.
- La interfaz se renderiza con tecnologías web dentro de WebKitGTK en Linux, lo que exige probar en las distros objetivo.
- Los permisos y capacidades se declaran explícitamente (modelo de Tauri 2).
