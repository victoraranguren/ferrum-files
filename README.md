# Ferrum Files

Explorador de archivos nativo para Linux construido en **Rust + Tauri v2**, diseñado para combinar la productividad de **Dolphin** con una interfaz limpia al estilo **Windows 11**, análisis visual de espacio por tipo de archivo y un limpiador inteligente para desarrolladores.

> **Instalación paso a paso (paquete `.deb`, script local sin `sudo` o compilación desde fuente):** consulta [INSTALL.md](./INSTALL.md).

## Características principales

### 1. Propiedades de carpeta y distribución de peso por tipo de archivo
- **Escaneo paralelo en Rust (`jwalk` + `rayon`)**: calcula el peso total, cantidad de archivos/carpetas y tiempo de análisis en milisegundos.
- **Gráfico interactivo por categoría**: Videos, Imágenes, Audio, Documentos, Código, Build y Deps (`target`, `node_modules`, `.next`, `dist`, etc.), Comprimidos, Binarios e ISOs y Otros.
- **Drill-down al hacer clic**: haz clic en cualquier categoría o segmento del gráfico para listar exactamente los archivos más pesados de ese tipo dentro de la carpeta y moverlos a la papelera.
- **Top archivos y subcarpetas más pesados**: identifica al instante qué subcarpeta o archivo está consumiendo tu disco.
- **Modo Peso inline**: muestra barras proporcionales de peso recursivo directamente en la columna de tamaño del explorador.

### 2. Limpiador inteligente del PC
- **Cachés del sistema y Papelera**: mide `~/.local/share/Trash`, miniaturas del escritorio, cachés de Cargo, npm, Bun, pnpm y Descargas.
- **Cazador de Dev Bloat regenerable**: detecta `target/` (validando `Cargo.toml`), `node_modules/` (validando `package.json`), `.next/`, `dist/`, `__pycache__/`, `.venv/` y `.gradle/`, indicando cuántos días lleva sin actividad cada proyecto.
- **Archivos grandes y olvidados**: filtro configurable (50 MB, 100 MB, 250 MB, 500 MB, 1 GB).
- **Duplicados reales con `BLAKE3`**: pipeline paralelo en 3 etapas (tamaño exacto, hash parcial cabeza + cola, hash criptográfico completo) con selección rápida para conservar una copia y limpiar las redundantes.
- **Borrado seguro por defecto**: todo pasa por confirmación y se envía primero a la **Papelera estándar de Linux (Freedesktop Trash)**, con opción explícita de borrado permanente cuando necesites liberar espacio al instante.

### 3. Experiencia diaria Dolphin + Windows 11
- Pestañas múltiples (`Ctrl + T`, `Ctrl + W`, clic central para cerrar).
- Vista Dividida (`F3`) con acción directa de mover elementos al otro panel.
- Barra de comandos superior, panel lateral deslizable/redimensionable (persistido por vista), breadcrumbs editables (`Ctrl + L`) y vista Inicio con tarjetas de discos y barras de capacidad.
- Filtro instantáneo en la carpeta actual y búsqueda profunda paralela en subcarpetas (`Enter` en la barra de búsqueda).
- Integración nativa con el escritorio Linux: abrir archivos con tus apps del sistema (`xdg-open`), abrir terminal en la carpeta actual (`F4`, detecta `konsole`, `kitty`, `alacritty`, `wezterm`, etc.), lanzamiento directo por ruta (`ferrum /ruta`), **menú global nativo en KDE Plasma (`com.canonical.dbusmenu`)** y **montaje/desmontaje de SSDs, HDDs y unidades USB con UDisks2**.
- **Zoom nativo y tamaño de letra independientes**: zoom real del motor WebKit (75% a 150%, `Ctrl + / - / 0` o `Ctrl + rueda`), tamaño de letra de 11px a 20px con presets, persistidos automáticamente y accesibles desde la barra superior y la barra de estado.
- Modo claro y oscuro limpios, además de **Temas, fondos ilustrados / personalizados y transparencia ajustable** al estilo Warp.
- Deshacer (`Ctrl + Z`) para renombrados y movimientos.

## Instalación rápida (Linux)

### Instalador universal (`.deb` o `.tar.xz` automático)

Descarga el último release desde [GitHub Releases](https://github.com/victoraranguren/ferrum-files/releases), valida `SHA-256`, instala el `.deb` en Debian/Ubuntu o extrae el `.tar.xz` portable en otras distros Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/victoraranguren/ferrum-files/main/install.sh | bash
```

Para instalar sin `sudo` usando el `.tar.xz` portable en `~/.local/bin/ferrum`:

```bash
curl -fsSL https://raw.githubusercontent.com/victoraranguren/ferrum-files/main/install.sh | bash -s -- --user
```

### Descarga directa (Beta `v0.1.0-beta.10`)

- **Debian / Ubuntu:** [`ferrum-files_0.1.0-beta.10_amd64.deb`](https://github.com/victoraranguren/ferrum-files/releases/download/v0.1.0-beta.10/ferrum-files_0.1.0-beta.10_amd64.deb)
- **Linux genérico (Fedora, Arch, etc.):** [`ferrum-files_0.1.0-beta.10_linux_x86_64.tar.xz`](https://github.com/victoraranguren/ferrum-files/releases/download/v0.1.0-beta.10/ferrum-files_0.1.0-beta.10_linux_x86_64.tar.xz)

### Integración con navegadores (Portal `FileChooser` y "Mostrar en carpeta")

Ferrum Files es compatible con navegadores (Chrome, Chromium, Brave, Firefox y apps Electron) para **subir archivos**, **guardar archivos**, **seleccionar carpetas**, **mostrar descargas en carpeta (`org.freedesktop.FileManager1`)**, **pegar archivos desde `Ctrl+C` (`text/uri-list`)** y **arrastrar/soltar archivos externos**.

```bash
# Activar integración con navegadores y carpetas
bash scripts/enable-browser-integration.sh

# Revertir en cualquier momento
bash scripts/disable-browser-integration.sh
```

### Compilar desde código fuente (sin `sudo`)

```bash
git clone https://github.com/victoraranguren/ferrum-files.git
cd ferrum-files
bash scripts/install-local.sh
```

Esto compila el binario optimizado en Rust e instala el comando `ferrum` en `~/.local/bin` junto al lanzador de tu menú de aplicaciones (sin requerir `sudo`). Para dependencias por distribución, compilación de `.deb` o resolución de problemas, lee [INSTALL.md](./INSTALL.md).

## Web del repositorio (`web/`)

La carpeta [`web/`](./web) contiene la landing bilingüe (EN/ES) en **Next.js 15 (App Router)** con demo interactiva del explorador, Propiedades y Limpiador, además de enlaces directos a los releases y al instalador universal. Para desplegarla en Vercel, importa el repo y configura **Root Directory** como `web`.

## Atajos de teclado

| Atajo | Acción |
| --- | --- |
| `Alt + P` | Mostrar u ocultar panel de vista previa |
| `Alt + Enter` | Abrir Propiedades y distribución de peso |
| `F3` | Activar o desactivar Vista Dividida |
| `F4` | Abrir terminal en la carpeta actual |
| `F2` | Renombrar elemento seleccionado |
| `F5` | Actualizar carpeta actual |
| `Ctrl + T` / `Ctrl + W` | Nueva pestaña / Cerrar pestaña |
| `Ctrl + L` | Editar ruta en la barra de direcciones |
| `Ctrl + F` | Enfocar filtro y búsqueda |
| `Ctrl + H` | Mostrar u ocultar archivos ocultos |
| `Ctrl + C` / `X` / `V` | Copiar, cortar y pegar |
| `Ctrl + Z` | Deshacer último renombrado o movimiento |
| `Supr` | Mover selección a la papelera |
| `Ctrl + +` / `-` / `0` | Aumentar, reducir o restablecer zoom (también `Ctrl + rueda`) |
| `Alt + Izq / Der / Arriba` | Atrás, adelante y subir nivel |

## Arquitectura

El proyecto sigue **Screaming Architecture + Scope Rule** tanto en el motor Rust como en la interfaz React/TypeScript:

```text
src-tauri/src/
├── core/              # FerrumError y estado global (pila Undo)
├── shared/            # Clasificación de tipos de archivo y utilidades de rutas
├── filesystem/        # Listado, CRUD, arranque CLI, papelera XDG, terminal y búsqueda
├── folder_analyzer/   # Análisis paralelo de peso por categoría, drill-down y Modo Peso
└── pc_cleaner/        # Dev Bloat, duplicados BLAKE3, archivos grandes y cachés

src/
├── core/              # IPC tipado con Zod, tema dark/light, zoom/tipografía y estilos base
├── shared/            # Tipos compartidos, formateadores, ModalDialog y ConfirmTrashDialog
└── features/
    ├── explorer/          # Pestañas, CommandBar, Breadcrumbs, Sidebar, Split View
    ├── folder-properties/ # Gráfico donut, desglose por tipo y top pesados
    └── pc-cleaner/        # Vistas de Cachés, Dev Bloat, Grandes y Duplicados
```

## Desarrollo y pruebas

```bash
# Ejecutar en modo desarrollo
bun run tauri:dev

# Verificar TypeScript, build frontend y pruebas unitarias
bun run build
bun run test

# Verificar backend Rust (tests + clippy estricto)
cargo test --manifest-path src-tauri/Cargo.toml
cargo clippy --manifest-path src-tauri/Cargo.toml -- -D warnings

# Generar paquete instalador .deb
bun run tauri:build:deb
```

## Licencia

Distribuido bajo licencia **MIT**. Consulta [LICENSE](./LICENSE) para más detalles.
