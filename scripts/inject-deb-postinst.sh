#!/bin/bash
# Inyecta un script postinst al paquete .deb de QuickLink para que el caché de
# íconos y la base de datos de .desktop se actualicen automáticamente tras
# `apt install` / `dpkg -i`.
#
# Uso (ejecutar después de `npm run tauri build`):
#   bash scripts/inject-deb-postinst.sh
#
# El nombre del .deb se descubre en el directorio de salida para no duplicar
# la versión: package.json sigue siendo la única fuente de verdad.
# Requiere: ar, tar (disponibles en la mayoría de distros).

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DEB_DIR="$ROOT/src-tauri/target/release/bundle/deb"

shopt -s nullglob
DEBS=("$DEB_DIR"/QuickLink_*_amd64.deb)
if [ ${#DEBS[@]} -eq 0 ]; then
  echo "No se encontró ningún .deb en $DEB_DIR. Ejecute primero 'npm run tauri build'."
  exit 1
fi
if [ ${#DEBS[@]} -gt 1 ]; then
  echo "Hay varios .deb en $DEB_DIR. Limpie los antiguos y vuelva a intentarlo."
  exit 1
fi
DEB="${DEBS[0]}"

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

cd "$TMP"

# Extraer el paquete .deb
ar x "$DEB"

# Extraer control.tar.gz y añadir postinst
mkdir -p control
tar -xzf control.tar.gz -C control

if [ ! -f control/control ]; then
  echo "El paquete no contiene un archivo de control válido."
  exit 1
fi

cat > control/postinst <<'EOF'
#!/bin/sh
set -e
chmod 644 /usr/share/icons/hicolor/*/apps/quicklink.png 2>/dev/null || true
gtk-update-icon-cache /usr/share/icons/hicolor 2>/dev/null || true
update-desktop-database /usr/share/applications 2>/dev/null || true
exit 0
EOF
chmod 755 control/postinst

# Reempaquetar control.tar.gz conservando todos los miembros originales
MEMBERS=(control postinst)
for file in md5sums conffiles triggers; do
  if [ -f "control/$file" ]; then
    MEMBERS+=("$file")
  fi
done
tar -czf control.tar.gz -C control "${MEMBERS[@]}"

# Reempaquetar el .deb
ar r "$DEB" debian-binary control.tar.gz data.tar.gz

echo "postinst inyectado en $DEB"
