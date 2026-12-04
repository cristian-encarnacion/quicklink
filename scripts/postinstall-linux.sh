#!/bin/sh
# Script de postinstalación para QuickLink en Linux.
# Ejecutar como root después de instalar el .rpm o .deb para que el ícono
# y el acceso al menú de aplicaciones se vean correctamente.
#
#   sudo sh scripts/postinstall-linux.sh
#
# También puede ejecutarse directamente en cada distro:
#   sudo chmod 644 /usr/share/icons/hicolor/*/apps/quicklink.png
#   sudo gtk-update-icon-cache /usr/share/icons/hicolor
#   sudo update-desktop-database /usr/share/applications

set -e

echo "Asegurando permisos de lectura en los íconos..."
chmod 644 /usr/share/icons/hicolor/*/apps/quicklink.png 2>/dev/null || true

echo "Actualizando caché de íconos..."
gtk-update-icon-cache /usr/share/icons/hicolor 2>/dev/null || true

echo "Actualizando base de datos de accesos directos (.desktop)..."
update-desktop-database /usr/share/applications 2>/dev/null || true

echo "Listo. Cierre y vuelva a abrir el menú de aplicaciones para ver el ícono de QuickLink."
