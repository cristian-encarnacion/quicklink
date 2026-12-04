# 0003 - Objetivo Linux multidistro

- Estado: aceptada
- Fecha: 2026-11-16

## Contexto

QuickLink gestiona AppImages, un formato común en Linux, y debe poder distribuirse y ejecutarse en distintas familias de distribuciones.

## Decisión

Orientar la aplicación a **Linux** con distribución en paquetes **`.AppImage`, `.deb` y `.rpm`**. El código específico de sistema se aísla en una capa de plataforma.

## Alternativas consideradas

- **Soporte solo para una distro:** reduce pruebas iniciales pero limita el alcance del producto.
- **Soporte Windows/macOS ahora:** fuera del alcance actual de gestión de AppImages.

## Consecuencias

- Se debe probar el comportamiento (incluido WebKitGTK) en las distros objetivo de cada paquete.
- El paquete `.rpm` declarará `fuse-libs` como dependencia (rebanada R8) para soportar el arranque alternativo sin FUSE.
- La arquitectura prepara una interfaz de plataforma común aunque hoy solo exista la implementación Linux.
