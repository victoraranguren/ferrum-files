#!/usr/bin/env bash
set -euo pipefail

BIN_DIR="${XDG_BIN_HOME:-$HOME/.local/bin}"
DATA_DIR="${XDG_DATA_HOME:-$HOME/.local/share}"
APPS_DIR="$DATA_DIR/applications"
ICONS_DIR="$DATA_DIR/icons/hicolor"

rm -f "$BIN_DIR/ferrum"
rm -f "$BIN_DIR/ferrum-files"
rm -f "$APPS_DIR/ferrum-files.desktop"
rm -f "$ICONS_DIR/32x32/apps/ferrum-files.png"
rm -f "$ICONS_DIR/128x128/apps/ferrum-files.png"
rm -f "$ICONS_DIR/256x256/apps/ferrum-files.png"
rm -f "$ICONS_DIR/512x512/apps/ferrum-files.png"
rm -f "$ICONS_DIR/32x32/apps/ferrum.png"
rm -f "$ICONS_DIR/128x128/apps/ferrum.png"
rm -f "$ICONS_DIR/256x256/apps/ferrum.png"
rm -f "$ICONS_DIR/512x512/apps/ferrum.png"

if command -v update-desktop-database >/dev/null 2>&1; then
  update-desktop-database "$APPS_DIR" >/dev/null 2>&1 || true
fi

if command -v kbuildsycoca6 >/dev/null 2>&1; then
  kbuildsycoca6 >/dev/null 2>&1 || true
elif command -v kbuildsycoca5 >/dev/null 2>&1; then
  kbuildsycoca5 >/dev/null 2>&1 || true
fi

echo "Ferrum Files desinstalado de $BIN_DIR y del menú de aplicaciones."
