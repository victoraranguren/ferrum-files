#!/usr/bin/env bash
set -euo pipefail

# Reverts browser & desktop integration changes applied by enable-browser-integration.sh

DATA_DIR="${XDG_DATA_HOME:-$HOME/.local/share}"
CONFIG_DIR="${XDG_CONFIG_HOME:-$HOME/.config}"
DBUS_SERVICES_DIR="${DATA_DIR}/dbus-1/services"
PORTAL_DATA_DIR="${DATA_DIR}/xdg-desktop-portal/portals"
PORTALS_CONF="${CONFIG_DIR}/xdg-desktop-portal/portals.conf"

rm -f "${DBUS_SERVICES_DIR}/org.freedesktop.FileManager1.service"
rm -f "${DBUS_SERVICES_DIR}/org.freedesktop.impl.portal.desktop.ferrum.service"
rm -f "${PORTAL_DATA_DIR}/ferrum.portal"

if [ -f "${PORTALS_CONF}.bak" ]; then
  mv "${PORTALS_CONF}.bak" "$PORTALS_CONF"
else
  rm -f "$PORTALS_CONF"
fi

if command -v xdg-mime >/dev/null 2>&1; then
  if [ -f /usr/share/applications/org.kde.dolphin.desktop ]; then
    xdg-mime default org.kde.dolphin.desktop inode/directory || true
  elif [ -f /usr/share/applications/org.gnome.Nautilus.desktop ]; then
    xdg-mime default org.gnome.Nautilus.desktop inode/directory || true
  fi
fi

if command -v systemctl >/dev/null 2>&1; then
  systemctl --user restart xdg-desktop-portal >/dev/null 2>&1 || true
fi

echo "Integración de Ferrum Files con navegadores revertida."
