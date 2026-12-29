# Guía de instalación de Ferrum Files

Esta guía explica cómo instalar, usar, actualizar y desinstalar **Ferrum Files** en Linux (KDE Plasma, GNOME, XFCE y otros escritorios X11/Wayland).

---

## Opción 1: Instalador universal (recomendado)

Detecta automáticamente si estás en Debian/Ubuntu (instala el `.deb` con `apt`) u otra distro Linux (extrae el `.tar.xz` en `~/.local/bin/ferrum`), valida `SHA-256` e incluye pre-releases beta:

```bash
curl -fsSL https://raw.githubusercontent.com/victoraranguren/ferrum-files/main/install.sh | bash
```

Para instalar sin `sudo` en cualquier distro Linux (modo `.tar.xz` portable):

```bash
curl -fsSL https://raw.githubusercontent.com/victoraranguren/ferrum-files/main/install.sh | bash -s -- --user
```

Para fijar una versión concreta (por ejemplo `v0.1.0-beta.1`):

```bash
curl -fsSL https://raw.githubusercontent.com/victoraranguren/ferrum-files/main/install.sh | bash -s -- --version v0.1.0-beta.1
```

---

## Opción 2: Descarga directa de `.deb` o `.tar.xz` (GitHub Releases)

Desde [GitHub Releases](https://github.com/victoraranguren/ferrum-files/releases):

**Debian, Ubuntu, Linux Mint, Pop!_OS (`.deb`):**

```bash
curl -fLO "https://github.com/victoraranguren/ferrum-files/releases/download/v0.1.0-beta.10/ferrum-files_0.1.0-beta.10_amd64.deb"
sudo apt install "./ferrum-files_0.1.0-beta.10_amd64.deb"
```

**Fedora, Arch y otras distros Linux (`.tar.xz`):**

```bash
curl -fLO "https://github.com/victoraranguren/ferrum-files/releases/download/v0.1.0-beta.10/ferrum-files_0.1.0-beta.10_linux_x86_64.tar.xz"
tar -xJf "ferrum-files_0.1.0-beta.10_linux_x86_64.tar.xz"
cp -r ferrum-files/bin/* ~/.local/bin/
cp -r ferrum-files/share/* ~/.local/share/
```

Una vez instalado:
- Aparece automáticamente en tu menú de aplicaciones como **Ferrum Files**.
- También puedes abrirlo desde la terminal ejecutando `ferrum` o `ferrum /ruta/a/tu/carpeta`.

Para desinstalar la versión `.deb`:

```bash
sudo apt remove ferrum-files
```

---

## Opción 2: Instalar desde código fuente (script automático, sin `sudo`)

Ideal si clonas el repositorio en tu máquina y quieres compilar el binario optimizado e integrarlo en tu menú de aplicaciones de usuario (`~/.local/bin` y `~/.local/share/applications`).

### 1. Instalar dependencias del sistema

**Debian / Ubuntu / Linux Mint / Pop!_OS:**

```bash
sudo apt update
sudo apt install -y \
  build-essential curl file pkg-config libssl-dev \
  libwebkit2gtk-4.1-dev libgtk-3-dev \
  libayatana-appindicator3-dev librsvg2-dev patchelf
```

**Fedora / RHEL:**

```bash
sudo dnf install -y \
  gcc-c++ pkg-config openssl-devel \
  webkit2gtk4.1-devel gtk3-devel \
  libappindicator-gtk3-devel librsvg2-devel patchelf
```

**Arch Linux / Manjaro / EndeavourOS:**

```bash
sudo pacman -S --needed \
  base-devel curl wget file openssl appmenu-gtk-module \
  gtk3 libappindicator-gtk3 librsvg webkit2gtk-4.1
```

### 2. Instalar Rust y Bun (o Node.js)

- **Rust** (`>= 1.82`):
  ```bash
  curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
  ```
- **Bun** (recomendado) o **Node.js 20+ (`npm`)**:
  ```bash
  curl -fsSL https://bun.sh/install | bash
  ```

### 3. Clonar e instalar en un comando

```bash
git clone https://github.com/victoraranguren/ferrum-files.git
cd ferrum-files
bash scripts/install-local.sh
```

Qué hace `scripts/install-local.sh`:
1. Instala las dependencias de frontend (detecta automáticamente `bun` o `npm`) y compila la interfaz optimizada.
2. Compila el motor en Rust con perfil `release` (`LTO`, binario optimizado y sin símbolos de depuración).
3. Copia el ejecutable a `~/.local/bin/ferrum`.
4. Instala los íconos multiresolución (`32x32`, `128x128`, `256x256`, `512x512`) y el acceso directo `~/.local/share/applications/ferrum-files.desktop`.
5. Actualiza la caché de aplicaciones del escritorio (`update-desktop-database` y `kbuildsycoca6` en KDE Plasma).

> **Nota sobre `$PATH`:** Si al escribir `ferrum` en tu terminal dice *command not found*, agrega esta línea a tu `~/.bashrc` o `~/.zshrc` y recarga tu shell:
> ```bash
> export PATH="$HOME/.local/bin:$PATH"
> ```

---

## Opción 3: Compilar tu propio paquete `.deb`

Si quieres generar el paquete `.deb` redistribuible:

```bash
bun install        # o: npm install
bun run tauri:build:deb
```

El instalador quedará en:

```text
src-tauri/target/release/bundle/deb/Ferrum Files_0.1.0_amd64.deb
```

---

## Opción 4: Modo desarrollo (con hot reload)

```bash
bun install        # o: npm install
bun run tauri:dev
```

---

## Uso diario e integración con KDE Plasma / terminal

### Abrir carpetas desde la terminal

```bash
# Abrir en la vista Inicio (unidades y accesos rápidos)
ferrum

# Abrir directamente en la carpeta actual
ferrum .

# Abrir una ruta específica
ferrum ~/Descargas
```

### Abrir carpetas con Ferrum Files desde KDE Plasma / Dolphin

Al incluir `MimeType=inode/directory;` en el archivo `.desktop`, puedes hacer clic derecho sobre cualquier carpeta en KDE y elegir **Abrir con -> Ferrum Files**.

Si quieres usarlo como gestor predeterminado en KDE Plasma:
1. Abre **Preferencias del sistema -> Aplicaciones predeterminadas**.
2. En **Gestor de archivos**, selecciona **Ferrum Files**.

---

## Actualizar una instalación local

```bash
cd ferrum-files
git pull
bash scripts/install-local.sh
```

## Desinstalar la instalación local

```bash
cd ferrum-files
bash scripts/uninstall-local.sh
```

---

## Solución de problemas frecuentes

### Error de `cargo-platform` en versiones de Rust anteriores a 1.97
El archivo `src-tauri/Cargo.lock` ya fija una versión compatible con Rust 1.82+. Si regeneras el lockfile con `cargo update` y ves un aviso de `rustc`, ejecuta:

```bash
cargo update --manifest-path src-tauri/Cargo.toml cargo-platform --precise 0.3.2
```

### Pantalla en blanco o parpadeo con GPU NVIDIA en Wayland
WebKitGTK puede requerir desactivar el compositor DMABUF en algunos drivers NVIDIA bajo Wayland:

```bash
WEBKIT_DISABLE_DMABUF_RENDERER=1 ferrum
```
