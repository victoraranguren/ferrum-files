#!/usr/bin/env bash
set -euo pipefail

# Universal Linux installer for Ferrum Files
# - Auto-detects Debian/Ubuntu (.deb via apt) vs other Linux distros (.tar.xz into ~/.local)
# - Supports latest stable or beta pre-releases from GitHub Releases
# - Verifies SHA-256 checksums before installing
#
# Usage:
#   curl -fsSL https://raw.githubusercontent.com/victoraranguren/ferrum-files/main/install.sh | bash
#   curl -fsSL https://raw.githubusercontent.com/victoraranguren/ferrum-files/main/install.sh | bash -s -- --user
#   curl -fsSL https://raw.githubusercontent.com/victoraranguren/ferrum-files/main/install.sh | bash -s -- --version v0.1.0-beta.1

REPO="victoraranguren/ferrum-files"
FORCE_MODE="auto"   # auto | deb | tar
REQUESTED_VERSION=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --user|--tar)
      FORCE_MODE="tar"
      shift
      ;;
    --deb)
      FORCE_MODE="deb"
      shift
      ;;
    --version|-v)
      REQUESTED_VERSION="${2:-}"
      shift 2
      ;;
    --help|-h)
      cat <<'HELP'
Ferrum Files - Universal Linux Installer

Usage:
  install.sh [--user | --tar | --deb] [--version <tag>]

Options:
  --user, --tar       Install portable .tar.xz to ~/.local/bin/ferrum (no sudo)
  --deb               Force Debian/Ubuntu .deb installation (uses sudo apt)
  --version <tag>     Install a specific GitHub release tag (e.g. v0.1.0-beta.1)
  -h, --help          Show this help message
HELP
      exit 0
      ;;
    *)
      echo "Unknown option: $1 (use --help)" >&2
      exit 1
      ;;
  esac
done

OS="$(uname -s)"
ARCH="$(uname -m)"

if [[ "$OS" != "Linux" ]]; then
  echo "Error: Ferrum Files currently targets Linux (detected: $OS)." >&2
  exit 1
fi

case "$ARCH" in
  x86_64|amd64)
    DEB_ARCH="amd64"
    TAR_ARCH="x86_64"
    ;;
  *)
    echo "Error: prebuilt binaries are currently available for x86_64/amd64 (detected: $ARCH)." >&2
    echo "You can compile from source with: bash scripts/install-local.sh" >&2
    exit 1
    ;;
esac

if ! command -v curl >/dev/null 2>&1; then
  echo "Error: 'curl' is required to download Ferrum Files." >&2
  exit 1
fi

# Resolve target tag (supports stable and beta pre-releases; /releases/latest skips pre-releases)
resolve_release_tag() {
  if [[ -n "$REQUESTED_VERSION" ]]; then
    echo "$REQUESTED_VERSION"
    return
  fi

  local api_url="https://api.github.com/repos/${REPO}/releases?per_page=10"
  local response
  response="$(curl -fsSL -H "Accept: application/vnd.github+json" "$api_url")"

  local tag
  tag="$(printf '%s\n' "$response" | grep -m1 '"tag_name"' | sed -E 's/.*"tag_name":[[:space:]]*"([^"]+)".*/\1/')"
  if [[ -z "$tag" ]]; then
    echo "Error: could not resolve a GitHub Release for ${REPO}." >&2
    exit 1
  fi
  echo "$tag"
}

TAG="$(resolve_release_tag)"
VERSION="${TAG#v}"

# Decide install strategy (.deb vs .tar.xz)
INSTALL_MODE="$FORCE_MODE"
if [[ "$INSTALL_MODE" == "auto" ]]; then
  if command -v dpkg >/dev/null 2>&1 && command -v apt-get >/dev/null 2>&1 && [[ -f /etc/debian_version ]]; then
    INSTALL_MODE="deb"
  else
    INSTALL_MODE="tar"
  fi
fi

TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

BASE_URL="https://github.com/${REPO}/releases/download/${TAG}"
CHECKSUMS_FILE="${TMP_DIR}/SHA256SUMS.txt"

verify_checksum() {
  local filename="$1"
  local filepath="$2"
  if curl -fsSL "${BASE_URL}/SHA256SUMS.txt" -o "$CHECKSUMS_FILE" 2>/dev/null; then
    local expected
    expected="$(grep " ${filename}\$" "$CHECKSUMS_FILE" | awk '{print $1}' | head -n1 || true)"
    if [[ -n "$expected" ]] && command -v sha256sum >/dev/null 2>&1; then
      local actual
      actual="$(sha256sum "$filepath" | awk '{print $1}')"
      if [[ "$actual" != "$expected" ]]; then
        echo "Error: SHA-256 mismatch for ${filename}!" >&2
        echo "  Expected: ${expected}" >&2
        echo "  Actual:   ${actual}" >&2
        exit 1
      fi
      echo "==> SHA-256 verified (${filename})"
    fi
  fi
}

echo "==> Installing Ferrum Files ${TAG} (mode: ${INSTALL_MODE}, arch: ${TAR_ARCH})"

if [[ "$INSTALL_MODE" == "deb" ]]; then
  ASSET="ferrum-files_${VERSION}_${DEB_ARCH}.deb"
  DEST="${TMP_DIR}/${ASSET}"

  echo "==> Downloading ${ASSET}..."
  curl -fL --progress-bar "${BASE_URL}/${ASSET}" -o "$DEST"
  verify_checksum "$ASSET" "$DEST"

  echo "==> Installing .deb package via apt..."
  if [[ "$(id -u)" -eq 0 ]]; then
    apt-get install -y "$DEST"
  elif command -v sudo >/dev/null 2>&1; then
    sudo apt-get install -y "$DEST"
  else
    echo "Notice: sudo not available, falling back to user-local .tar.xz install..."
    INSTALL_MODE="tar"
  fi
fi

if [[ "$INSTALL_MODE" == "tar" ]]; then
  if ! command -v tar >/dev/null 2>&1; then
    echo "Error: 'tar' is required to extract the release archive." >&2
    exit 1
  fi

  ASSET="ferrum-files_${VERSION}_linux_${TAR_ARCH}.tar.xz"
  DEST="${TMP_DIR}/${ASSET}"

  echo "==> Downloading ${ASSET}..."
  curl -fL --progress-bar "${BASE_URL}/${ASSET}" -o "$DEST"
  verify_checksum "$ASSET" "$DEST"

  echo "==> Extracting archive to ~/.local..."
  tar -xJf "$DEST" -C "$TMP_DIR"

  BIN_DIR="${XDG_BIN_HOME:-$HOME/.local/bin}"
  DATA_DIR="${XDG_DATA_HOME:-$HOME/.local/share}"
  APPS_DIR="${DATA_DIR}/applications"
  ICONS_DIR="${DATA_DIR}/icons/hicolor"

  mkdir -p "$BIN_DIR" "$APPS_DIR" \
    "${ICONS_DIR}/32x32/apps" \
    "${ICONS_DIR}/128x128/apps" \
    "${ICONS_DIR}/256x256/apps" \
    "${ICONS_DIR}/512x512/apps"

  STAGE="${TMP_DIR}/ferrum-files"
  install -m 755 "${STAGE}/bin/ferrum" "${BIN_DIR}/ferrum"
  install -m 644 "${STAGE}/share/icons/hicolor/32x32/apps/ferrum.png" "${ICONS_DIR}/32x32/apps/ferrum.png"
  install -m 644 "${STAGE}/share/icons/hicolor/128x128/apps/ferrum.png" "${ICONS_DIR}/128x128/apps/ferrum.png"
  install -m 644 "${STAGE}/share/icons/hicolor/256x256/apps/ferrum.png" "${ICONS_DIR}/256x256/apps/ferrum.png"
  install -m 644 "${STAGE}/share/icons/hicolor/512x512/apps/ferrum.png" "${ICONS_DIR}/512x512/apps/ferrum.png"

  sed "s|^Exec=ferrum|Exec=${BIN_DIR}/ferrum|" \
    "${STAGE}/share/applications/ferrum-files.desktop" \
    > "${APPS_DIR}/ferrum-files.desktop"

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

  if [[ ":${PATH}:" != *":${BIN_DIR}:"* ]]; then
    echo ""
    echo "Add '${BIN_DIR}' to your PATH to launch 'ferrum' from any terminal:"
    echo "  export PATH=\"\$HOME/.local/bin:\$PATH\""
  fi
fi

echo ""
echo "Ferrum Files ${TAG} installed successfully!"
echo "Launch from your application menu or run: ferrum"
