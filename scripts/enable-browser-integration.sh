#!/usr/bin/env bash
set -euo pipefail

# Enables Ferrum Files as the browser/desktop file chooser and "Show in folder" handler:
# - Default handler for inode/directory
# - D-Bus service org.freedesktop.FileManager1 ("Show in folder")
# - XDG Desktop Portal backend org.freedesktop.impl.portal.desktop.ferrum (FileChooser)
# - ~/.config/xdg-desktop-portal/portals.conf routing FileChooser to Ferrum with desktop fallback

FERRUM_BIN=""
if [ -x "${XDG_BIN_HOME:-$HOME/.local/bin}/ferrum" ]; then
  FERRUM_BIN="${XDG_BIN_HOME:-$HOME/.local/bin}/ferrum"
elif command -v ferrum >/dev/null 2>&1; then
  FERRUM_BIN="$(command -v ferrum)"
elif [ -x "/usr/bin/ferrum" ]; then
  FERRUM_BIN="/usr/bin/ferrum"
else
  echo "Error: no se encontró el binario 'ferrum'. Instálalo primero con install.sh o el .deb." >&2
  exit 1
fi

DATA_DIR="${XDG_DATA_HOME:-$HOME/.local/share}"
CONFIG_DIR="${XDG_CONFIG_HOME:-$HOME/.config}"
DBUS_SERVICES_DIR="${DATA_DIR}/dbus-1/services"
PORTAL_DATA_DIR="${DATA_DIR}/xdg-desktop-portal/portals"
PORTAL_CFG_DIR="${CONFIG_DIR}/xdg-desktop-portal"

mkdir -p "$DBUS_SERVICES_DIR" "$PORTAL_DATA_DIR" "$PORTAL_CFG_DIR"

echo "==> Usando binario: ${FERRUM_BIN}"

# 1. Default folder handler
if command -v xdg-mime >/dev/null 2>&1; then
  xdg-mime default ferrum-files.desktop inode/directory || true
  echo "==> Manejador predeterminado para carpetas: $(xdg-mime query default inode/directory 2>/dev/null || echo 'configurado')"
fi

# 2. D-Bus FileManager1 ("Mostrar en carpeta" desde Chrome, Firefox, Electron, etc.)
cat > "${DBUS_SERVICES_DIR}/org.freedesktop.FileManager1.service" <<EOF
[D-BUS Service]
Name=org.freedesktop.FileManager1
Exec=${FERRUM_BIN} --daemon
EOF

# 3. D-Bus portal backend (OpenFile / SaveFile / SaveFiles)
cat > "${DBUS_SERVICES_DIR}/org.freedesktop.impl.portal.desktop.ferrum.service" <<EOF
[D-BUS Service]
Name=org.freedesktop.impl.portal.desktop.ferrum
Exec=${FERRUM_BIN} --portal
EOF

# 4. User-level portal descriptor
cat > "${PORTAL_DATA_DIR}/ferrum.portal" <<'EOF'
[portal]
DBusName=org.freedesktop.impl.portal.desktop.ferrum
Interfaces=org.freedesktop.impl.portal.FileChooser
UseIn=KDE;GNOME;XFCE;Hyprland;Sway;wlroots;LXQt;Cinnamon;MATE
EOF

# 5. Route FileChooser to Ferrum with desktop fallback
FALLBACK_PORTAL="gtk"
case "${XDG_CURRENT_DESKTOP:-}" in
  *KDE*|*kde*)
    FALLBACK_PORTAL="kde"
    ;;
esac

PORTALS_CONF="${PORTAL_CFG_DIR}/portals.conf"
if [ -f "$PORTALS_CONF" ] && [ ! -f "${PORTALS_CONF}.bak" ]; then
  cp "$PORTALS_CONF" "${PORTALS_CONF}.bak"
fi

cat > "$PORTALS_CONF" <<EOF
[preferred]
default=${FALLBACK_PORTAL}
org.freedesktop.impl.portal.FileChooser=ferrum;${FALLBACK_PORTAL};
EOF

if [ "$FALLBACK_PORTAL" = "kde" ]; then
  cat >> "$PORTALS_CONF" <<'EOF'
org.freedesktop.impl.portal.Settings=kde;gtk;
org.freedesktop.impl.portal.Secret=kwallet
EOF
fi

# 6. Restart xdg-desktop-portal to pick up changes (best effort)
if command -v systemctl >/dev/null 2>&1; then
  systemctl --user restart xdg-desktop-portal >/dev/null 2>&1 || true
fi

echo ""
echo "Integración con navegadores configurada:"
echo "  - D-Bus FileManager1: ${DBUS_SERVICES_DIR}/org.freedesktop.FileManager1.service"
echo "  - Portal FileChooser: ${DBUS_SERVICES_DIR}/org.freedesktop.impl.portal.desktop.ferrum.service"
echo "  - Preferencia portal: ${PORTALS_CONF} (FileChooser=ferrum;${FALLBACK_PORTAL};)"
echo ""
if [ ! -f "/usr/share/xdg-desktop-portal/portals/ferrum.portal" ]; then
  echo "Nota importante (xdg-desktop-portal 1.20+):"
  echo "  xdg-desktop-portal busca archivos .portal en /usr/share/xdg-desktop-portal/portals/."
  echo "  Para que Chrome/Firefox carguen el selector Ferrum de forma garantizada en todo el sistema,"
  echo "  instala el paquete .deb (que incluye /usr/share/xdg-desktop-portal/portals/ferrum.portal):"
  echo "    sudo apt install ./ferrum-files_0.1.0-beta.10_amd64.deb"
  echo "  O copia manualmente el descriptor:"
  echo "    sudo cp ${PORTAL_DATA_DIR}/ferrum.portal /usr/share/xdg-desktop-portal/portals/"
fi
echo ""
echo "Tip para Firefox en X11:"
echo "  En about:config activa: widget.use-xdg-desktop-portal.file-picker = 1"
echo ""
echo "Para revertir estos cambios ejecuta: bash scripts/disable-browser-integration.sh"
