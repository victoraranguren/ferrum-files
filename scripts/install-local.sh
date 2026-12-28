#!/usr/bin/env bash
set -euo pipefail

# Local user-level installer for Ferrum Files on Linux (no sudo required).
# Builds the frontend + optimized Rust binary and integrates it into your
# desktop application launcher (~/.local/bin, ~/.local/share/applications, icons).

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BIN_DIR="${XDG_BIN_HOME:-$HOME/.local/bin}"
DATA_DIR="${XDG_DATA_HOME:-$HOME/.local/share}"
APPS_DIR="$DATA_DIR/applications"
ICONS_DIR="$DATA_DIR/icons/hicolor"

echo "==> [1/4] Verificando dependencias de compilación..."
if ! command -v cargo >/dev/null 2>&1; then
  echo "Error: no se encontró 'cargo'. Instala Rust desde https://rustup.rs" >&2
  exit 1
fi

if command -v bun >/dev/null 2>&1; then
  PKG_MGR="bun"
elif command -v npm >/dev/null 2>&1; then
  PKG_MGR="npm"
else
  echo "Error: instala Bun (https://bun.sh) o Node.js/npm para compilar la interfaz." >&2
  exit 1
fi

if ! pkg-config --exists webkit2gtk-4.1 gtk+-3.0 2>/dev/null; then
  echo "Aviso: no se detectó webkit2gtk-4.1 o gtk+-3.0 vía pkg-config." >&2
  echo "En Debian/Ubuntu instala: sudo apt install libwebkit2gtk-4.1-dev libgtk-3-dev libayatana-appindicator3-dev librsvg2-dev patchelf" >&2
fi

cd "$ROOT_DIR"

echo "==> [2/4] Instalando dependencias frontend y compilando UI ($PKG_MGR)..."
if [ ! -d "$ROOT_DIR/node_modules" ]; then
  if [ "$PKG_MGR" = "bun" ]; then
    bun install
  else
    npm install
  fi
fi

if [ "$PKG_MGR" = "bun" ]; then
  bun run build
else
  npm run build
fi

echo "==> [3/4] Compilando binario nativo optimizado en Rust (release)..."
cargo build --release --bin ferrum --features custom-protocol --manifest-path "$ROOT_DIR/src-tauri/Cargo.toml"

BINARY_SRC="$ROOT_DIR/src-tauri/target/release/ferrum"
if [ ! -f "$BINARY_SRC" ]; then
  echo "Error: no se generó el binario esperado en $BINARY_SRC" >&2
  exit 1
fi

if command -v strings >/dev/null 2>&1 && ! strings "$BINARY_SRC" | grep -q "/assets/index-"; then
  echo "Error: el binario compilado no contiene los assets embebidos del frontend (falta feature custom-protocol)." >&2
  exit 1
fi

echo "==> [4/4] Instalando binario, íconos y lanzador de escritorio..."
mkdir -p "$BIN_DIR" "$APPS_DIR" \
  "$ICONS_DIR/32x32/apps" \
  "$ICONS_DIR/128x128/apps" \
  "$ICONS_DIR/256x256/apps" \
  "$ICONS_DIR/512x512/apps"

install -m 755 "$BINARY_SRC" "$BIN_DIR/ferrum"
rm -f "$BIN_DIR/ferrum-files"
install -m 644 "$ROOT_DIR/src-tauri/icons/32x32.png" "$ICONS_DIR/32x32/apps/ferrum-files.png"
install -m 644 "$ROOT_DIR/src-tauri/icons/128x128.png" "$ICONS_DIR/128x128/apps/ferrum-files.png"
install -m 644 "$ROOT_DIR/src-tauri/icons/128x128@2x.png" "$ICONS_DIR/256x256/apps/ferrum-files.png"
install -m 644 "$ROOT_DIR/src-tauri/icons/icon.png" "$ICONS_DIR/512x512/apps/ferrum-files.png"

cat > "$APPS_DIR/ferrum-files.desktop" <<EOF
[Desktop Entry]
Type=Application
Version=1.0
Name=Ferrum Files
GenericName=File Manager
GenericName[es]=Explorador de archivos
Comment=Explorador de archivos y limpiador inteligente de disco en Rust
Exec=$BIN_DIR/ferrum %U
Icon=ferrum-files
Terminal=false
Categories=System;FileTools;FileManager;Utility;
MimeType=inode/directory;
Keywords=files;explorer;dolphin;cleaner;disk;storage;rust;
StartupNotify=true
StartupWMClass=ferrum
EOF

if command -v update-desktop-database >/dev/null 2>&1; then
  update-desktop-database "$APPS_DIR" >/dev/null 2>&1 || true
fi

if command -v gtk-update-icon-cache >/dev/null 2>&1; then
  gtk-update-icon-cache -f -t "$ICONS_DIR" >/dev/null 2>&1 || true
fi

if command -v kbuildsycoca6 >/dev/null 2>&1; then
  kbuildsycoca6 >/dev/null 2>&1 || true
elif command -v kbuildsycoca5 >/dev/null 2>&1; then
  kbuildsycoca5 >/dev/null 2>&1 || true
fi

echo ""
echo "Ferrum Files instalado correctamente:"
echo "  Comando:   $BIN_DIR/ferrum"
echo "  Lanzador:  $APPS_DIR/ferrum-files.desktop"
echo ""
if [[ ":$PATH:" != *":$BIN_DIR:"* ]]; then
  echo "Nota: agrega '$BIN_DIR' a tu PATH para ejecutar 'ferrum' desde cualquier terminal:"
  echo "  export PATH=\"\$HOME/.local/bin:\$PATH\""
else
  echo "Ya puedes abrirlo desde el menú de aplicaciones o ejecutando: ferrum"
fi
