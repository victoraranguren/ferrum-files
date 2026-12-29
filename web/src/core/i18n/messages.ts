export type Locale = "en" | "es";

export interface SiteMessages {
  nav: {
    demo: string;
    features: string;
    install: string;
    shortcuts: string;
    github: string;
    switchToLight: string;
    switchToDark: string;
    languageLabel: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    quickInstallLabel: string;
    copyCommandAria: string;
    metrics: {
      binaryLabel: string;
      debLabel: string;
      telemetryLabel: string;
      licenseLabel: string;
    };
  };
  demo: {
    eyebrow: string;
    title: string;
    description: string;
    hint: string;
    modes: {
      explorer: string;
      properties: string;
      cleaner: string;
    };
    explorer: {
      placesTitle: string;
      drivesTitle: string;
      weightMode: string;
      splitView: string;
      openProperties: string;
      colName: string;
      colType: string;
      colSize: string;
      colModified: string;
      itemsLabel: string;
      selectedLabel: string;
      weightHint: string;
      splitTitle: string;
      splitMoveAction: string;
      splitMovedToast: string;
    };
    properties: {
      folderTitle: string;
      scannedIn: string;
      filesLabel: string;
      foldersLabel: string;
      categoryHint: string;
      allCategories: string;
      heaviestFiles: string;
      sendToTrash: string;
      restored: string;
      freedLabel: string;
      resetDemo: string;
    };
    cleaner: {
      subtitle: string;
      tabs: {
        devBloat: string;
        duplicates: string;
        caches: string;
      };
      reclaimable: string;
      selectedCount: string;
      cleanAction: string;
      cleanedNotice: string;
      resetAction: string;
      inactiveDays: string;
      copiesLabel: string;
      blake3Note: string;
      safeBadge: string;
      reviewBadge: string;
    };
  };
  features: {
    eyebrow: string;
    title: string;
    description: string;
    items: Array<{
      id: string;
      title: string;
      summary: string;
      detail: string;
    }>;
    stackTitle: string;
    stackSubtitle: string;
    modules: Array<{
      path: string;
      role: string;
    }>;
  };
  install: {
    eyebrow: string;
    title: string;
    description: string;
    tabs: {
      deb: string;
      script: string;
      source: string;
      deps: string;
    };
    debTitle: string;
    debNote: string;
    debDownloadBtn: string;
    debUninstallNote: string;
    scriptTitle: string;
    scriptNote: string;
    scriptSteps: string[];
    sourceTitle: string;
    sourceNote: string;
    depsTitle: string;
    depsNote: string;
    cliTitle: string;
    cliSubtitle: string;
    cliExamples: Array<{
      cmd: string;
      desc: string;
    }>;
    kdeNoteTitle: string;
    kdeNoteBody: string;
    copyAriaPrefix: string;
    copiedText: string;
    copyFailedText: string;
  };
  shortcuts: {
    eyebrow: string;
    title: string;
    description: string;
    groups: Array<{
      title: string;
      items: Array<{
        keys: string[];
        action: string;
      }>;
    }>;
  };
  footer: {
    tagline: string;
    repoLink: string;
    releasesLink: string;
    issuesLink: string;
    installLink: string;
    builtBy: string;
    licenseNote: string;
  };
}

export const MESSAGES: Record<Locale, SiteMessages> = {
  en: {
    nav: {
      demo: "Interactive demo",
      features: "Architecture",
      install: "Install",
      shortcuts: "Shortcuts",
      github: "GitHub",
      switchToLight: "Switch to light theme",
      switchToDark: "Switch to dark theme",
      languageLabel: "Switch site language",
    },
    hero: {
      eyebrow: "Linux native file manager in Rust + Tauri v2",
      title: "Dolphin speed and power, Windows 11 clarity, built-in disk intelligence.",
      subtitle:
        "Ferrum Files brings multi-tab navigation, Split View, parallel folder weight distribution by file type, and a safe developer PC cleaner into one 4.7 MB native Linux binary.",
      primaryCta: "Download .deb (v0.1.0-beta.10)",
      secondaryCta: "GitHub Releases",
      quickInstallLabel: "Universal Linux installer (.deb or .tar.xz), launches as",
      copyCommandAria: "Copy quick install command",
      metrics: {
        binaryLabel: "Stripped Rust binary",
        debLabel: "Debian/Ubuntu package",
        telemetryLabel: "Telemetry or cloud calls",
        licenseLabel: "Open source license",
      },
    },
    demo: {
      eyebrow: "Live browser preview",
      title: "Explore the real workflow before installing.",
      description:
        "Switch between the Explorer with inline Weight Mode, the Folder Properties category donut with click drill-down, and the PC Cleaner for Dev Bloat and BLAKE3 duplicates.",
      hint: "Interactive simulation of a real ~/Projects Linux workspace. Click folders, slices, or cleanup checkboxes.",
      modes: {
        explorer: "Explorer + Weight Mode",
        properties: "Folder Properties",
        cleaner: "PC Cleaner",
      },
      explorer: {
        placesTitle: "Places",
        drivesTitle: "Drives",
        weightMode: "Weight Mode",
        splitView: "Split View (F3)",
        openProperties: "Properties (Alt+Enter)",
        colName: "Name",
        colType: "Type",
        colSize: "Size",
        colModified: "Modified",
        itemsLabel: "items",
        selectedLabel: "selected",
        weightHint: "Inline recursive folder bars computed in parallel with jwalk + rayon.",
        splitTitle: "Right pane: /mnt/archive/backups",
        splitMoveAction: "Move selection to right pane",
        splitMovedToast: "Moved to /mnt/archive/backups (Ctrl+Z supported in desktop app).",
      },
      properties: {
        folderTitle: "Properties: ~/Projects",
        scannedIn: "Scanned in 42 ms",
        filesLabel: "Files",
        foldersLabel: "Folders",
        categoryHint: "Click any slice or category row to filter the heaviest files of that type.",
        allCategories: "All categories",
        heaviestFiles: "Heaviest files",
        sendToTrash: "Trash",
        restored: "Sent to Freedesktop Trash",
        freedLabel: "Freed in simulation",
        resetDemo: "Reset demo",
      },
      cleaner: {
        subtitle:
          "All deletions route through confirmation and Freedesktop Trash by default. Permanent delete is opt-in only.",
        tabs: {
          devBloat: "Dev Bloat",
          duplicates: "BLAKE3 Duplicates",
          caches: "System Caches",
        },
        reclaimable: "Selected to reclaim",
        selectedCount: "selected",
        cleanAction: "Move selected to Trash",
        cleanedNotice: "reclaimed safely in Trash.",
        resetAction: "Restore items",
        inactiveDays: "days inactive",
        copiesLabel: "identical copies",
        blake3Note: "3-stage pipeline: exact size, head+tail partial hash, full BLAKE3 cryptographic hash.",
        safeBadge: "Safe to regenerate",
        reviewBadge: "Review before cleaning",
      },
    },
    features: {
      eyebrow: "Engineering & Architecture",
      title: "Designed for developers who hate hunting down full disks.",
      description:
        "No Electron bloat, no grey-on-grey washed-out lists. Every heavy filesystem scan runs on multi-core Rust worker threads while the UI stays instant.",
      items: [
        {
          id: "weight",
          title: "Folder weight distribution by file type",
          summary:
            "Open Properties (Alt+Enter) on any folder to inspect an interactive donut chart across Videos, Images, Audio, Documents, Code, Build/Deps, Archives, and Binaries.",
          detail:
            "Click any category to drill down into the exact heaviest files of that type and send them to Trash in one click.",
        },
        {
          id: "devbloat",
          title: "Smart Dev Bloat hunter",
          summary:
            "Detects regenerable Rust target/, node_modules/, .next/, dist/, __pycache__/, .venv/, and .gradle/ directories while validating manifest files like Cargo.toml or package.json.",
          detail:
            "Shows how many days each project has been inactive so you clean forgotten builds first without touching active work.",
        },
        {
          id: "blake3",
          title: "Exact duplicate finder powered by BLAKE3",
          summary:
            "Groups files by exact byte size, filters with head+tail partial hashes, and confirms true byte-identical duplicates with parallel BLAKE3 hashing.",
          detail:
            "One-click smart selection keeps one canonical copy and marks redundant copies for Freedesktop Trash.",
        },
        {
          id: "dolphin",
          title: "Dolphin ergonomics with Windows 11 clarity",
          summary:
            "Multi-tab browsing, Split View (F3) with cross-pane move, editable breadcrumbs (Ctrl+L), recursive search, Undo stack (Ctrl+Z), and F4 terminal detection.",
          detail:
            "Detects Konsole, Kitty, Alacritty, WezTerm, Ghostty, and GNOME Terminal automatically in the current folder.",
        },
        {
          id: "appearance",
          title: "Independent native WebKit zoom and font scale",
          summary:
            "Adjust real WebKitGTK zoom from 75% to 150% (Ctrl + / - / 0 or Ctrl + scroll) independently from typography scale (11px to 20px).",
          detail:
            "Pure white listing canvas in light mode and deep obsidian canvas in dark mode, with zero muddy grey surfaces.",
        },
        {
          id: "safety",
          title: "Freedesktop Trash first, CLI and KDE ready",
          summary:
            "Launches straight from your terminal with ferrum, ferrum ., or ferrum ~/Downloads, and registers MimeType=inode/directory for KDE Plasma Open With.",
          detail:
            "Every destructive cleanup confirms first and defaults to the standard Linux Trash specification.",
        },
      ],
      stackTitle: "Clean Rust + Tauri v2 module boundaries",
      stackSubtitle:
        "Both backend and frontend follow Screaming Architecture and the Scope Rule, with strict Zod validation at every IPC boundary.",
      modules: [
        {
          path: "src-tauri/src/filesystem/",
          role: "Directory listing, CRUD, CLI startup URI decoding, XDG Trash, terminal launcher, Undo stack",
        },
        {
          path: "src-tauri/src/folder_analyzer/",
          role: "Parallel jwalk + rayon folder breakdown, category drill-down, inline Weight Mode sizes",
        },
        {
          path: "src-tauri/src/pc_cleaner/",
          role: "Dev Bloat validation, 3-stage BLAKE3 duplicate detector, large files, system & package caches",
        },
        {
          path: "src/features/{explorer,folder-properties,pc-cleaner}/",
          role: "React 19 + TypeScript strict UI with Zod-validated IPC and independent appearance controls",
        },
      ],
    },
    install: {
      eyebrow: "Installation",
      title: "Up and running in under a minute on Linux.",
      description:
        "Install the official .deb package on Debian/Ubuntu derivatives, run the zero-sudo local installer on any Linux distro, or build directly from source.",
      tabs: {
        deb: "Universal install.sh",
        script: "Debian / Ubuntu (.deb)",
        source: "Generic Linux (.tar.xz)",
        deps: "Build from source",
      },
      debTitle: "One-line universal installer (auto-detects .deb or .tar.xz)",
      debNote:
        "Downloads the latest release from GitHub, verifies SHA-256, installs the .deb via apt on Debian/Ubuntu, or extracts the .tar.xz into ~/.local/bin/ferrum on Fedora, Arch, and any other Linux distro.",
      debDownloadBtn: "Download .deb directly",
      debUninstallNote: "Pass --user to install without sudo via .tar.xz on any distro",
      scriptTitle: "Install from official Debian package (.deb)",
      scriptNote:
        "Download the prebuilt .deb directly from GitHub Releases and install with apt so WebKitGTK and GTK3 dependencies resolve automatically.",
      scriptSteps: [
        "Installs the stripped native binary at /usr/bin/ferrum.",
        "Installs 32px to 512px icons and full KDE/GNOME folder integration.",
        "Declares MimeType=inode/directory for Open With -> Ferrum Files.",
        "Uninstall anytime with: sudo apt remove ferrum-files",
      ],
      sourceTitle: "Portable tarball (.tar.xz) for Fedora, Arch, and other distros",
      sourceNote:
        "Download the prebuilt Linux x86_64 archive and copy bin/ferrum to ~/.local/bin along with icons and the desktop entry.",
      depsTitle: "Compile from source and package your own .deb",
      depsNote:
        "Requires Rust 1.82+, Bun or Node.js, and WebKitGTK 4.1 development libraries on your distro.",
      cliTitle: "Launch directly from your terminal",
      cliSubtitle: "The installed binary command is simply ferrum.",
      cliExamples: [
        { cmd: "ferrum", desc: "Open Home view with drives and quick places" },
        { cmd: "ferrum .", desc: "Open the current working directory directly" },
        { cmd: "ferrum ~/Downloads", desc: "Jump straight to any folder path" },
      ],
      kdeNoteTitle: "KDE Plasma integration",
      kdeNoteBody:
        "Because the desktop launcher declares MimeType=inode/directory, you can right-click any folder and pick Open With -> Ferrum Files, or set it as your default file manager in System Settings.",
      copyAriaPrefix: "Copy command:",
      copiedText: "Copied",
      copyFailedText: "Copy failed",
    },
    shortcuts: {
      eyebrow: "Keyboard first",
      title: "Every daily file operation at your fingertips.",
      description:
        "Muscle memory carried over from Dolphin and modern desktop explorers, with instant zoom and view toggles.",
      groups: [
        {
          title: "Navigation & Tabs",
          items: [
            { keys: ["Ctrl", "T"], action: "Open new tab" },
            { keys: ["Ctrl", "W"], action: "Close active tab" },
            { keys: ["Ctrl", "L"], action: "Focus editable address bar" },
            { keys: ["Ctrl", "F"], action: "Filter current folder or deep search" },
            { keys: ["Alt", "Left / Right / Up"], action: "Back, forward, and parent directory" },
          ],
        },
        {
          title: "Power Views & Terminal",
          items: [
            { keys: ["Alt", "Enter"], action: "Open Folder Properties & weight distribution" },
            { keys: ["F3"], action: "Toggle Split View" },
            { keys: ["F4"], action: "Open system terminal in current folder" },
            { keys: ["Ctrl", "H"], action: "Show or hide dotfiles" },
            { keys: ["F5"], action: "Refresh active pane" },
          ],
        },
        {
          title: "File Operations & Zoom",
          items: [
            { keys: ["F2"], action: "Rename selected item" },
            { keys: ["Ctrl", "C / X / V"], action: "Copy, cut, and paste items" },
            { keys: ["Ctrl", "Z"], action: "Undo last rename or move" },
            { keys: ["Del"], action: "Move selection to Freedesktop Trash" },
            { keys: ["Ctrl", "+ / - / 0"], action: "Native WebKit zoom (also Ctrl + wheel)" },
          ],
        },
      ],
    },
    footer: {
      tagline:
        "Native Linux file manager, folder weight analyzer, and safe developer PC cleaner built with Rust and Tauri v2.",
      repoLink: "Repository",
      releasesLink: "Releases (.deb)",
      issuesLink: "Issues",
      installLink: "Install guide",
      builtBy: "Built by",
      licenseNote: "Released under the MIT License.",
    },
  },
  es: {
    nav: {
      demo: "Demo interactiva",
      features: "Arquitectura",
      install: "Instalar",
      shortcuts: "Atajos",
      github: "GitHub",
      switchToLight: "Cambiar a tema claro",
      switchToDark: "Cambiar a tema oscuro",
      languageLabel: "Cambiar idioma del sitio",
    },
    hero: {
      eyebrow: "Explorador nativo para Linux en Rust + Tauri v2",
      title: "Productividad de Dolphin, claridad de Windows 11 e inteligencia de disco integrada.",
      subtitle:
        "Ferrum Files reúne pestañas, Vista Dividida, distribución visual de peso por tipo de archivo y un limpiador seguro para desarrolladores en un binario nativo de 4.7 MB.",
      primaryCta: "Descargar .deb (v0.1.0-beta.10)",
      secondaryCta: "GitHub Releases",
      quickInstallLabel: "Instalador universal Linux (.deb o .tar.xz), se ejecuta con",
      copyCommandAria: "Copiar comando de instalación rápida",
      metrics: {
        binaryLabel: "Binario Rust optimizado",
        debLabel: "Paquete Debian/Ubuntu",
        telemetryLabel: "Telemetría o llamadas externas",
        licenseLabel: "Licencia libre",
      },
    },
    demo: {
      eyebrow: "Vista previa interactiva",
      title: "Prueba el flujo real desde el navegador antes de instalar.",
      description:
        "Alterna entre el Explorador con Modo Peso inline, Propiedades de carpeta con gráfico por categoría y drill-down al hacer clic, y el Limpiador de Dev Bloat y duplicados BLAKE3.",
      hint: "Simulación interactiva de un espacio ~/Projects en Linux. Haz clic en carpetas, segmentos del gráfico o casillas de limpieza.",
      modes: {
        explorer: "Explorador + Modo Peso",
        properties: "Propiedades de carpeta",
        cleaner: "Limpiador PC",
      },
      explorer: {
        placesTitle: "Lugares",
        drivesTitle: "Unidades",
        weightMode: "Modo Peso",
        splitView: "Vista Dividida (F3)",
        openProperties: "Propiedades (Alt+Enter)",
        colName: "Nombre",
        colType: "Tipo",
        colSize: "Tamaño",
        colModified: "Modificado",
        itemsLabel: "elementos",
        selectedLabel: "seleccionado",
        weightHint: "Barras proporcionales recursivas calculadas en paralelo con jwalk + rayon.",
        splitTitle: "Panel derecho: /mnt/archive/backups",
        splitMoveAction: "Mover selección al panel derecho",
        splitMovedToast: "Movido a /mnt/archive/backups (con soporte de Ctrl+Z en la app).",
      },
      properties: {
        folderTitle: "Propiedades: ~/Projects",
        scannedIn: "Escaneado en 42 ms",
        filesLabel: "Archivos",
        foldersLabel: "Carpetas",
        categoryHint: "Haz clic en un segmento o categoría para listar los archivos más pesados de ese tipo.",
        allCategories: "Todas las categorías",
        heaviestFiles: "Archivos más pesados",
        sendToTrash: "Papelera",
        restored: "Enviado a la Papelera Freedesktop",
        freedLabel: "Liberado en simulación",
        resetDemo: "Reiniciar demo",
      },
      cleaner: {
        subtitle:
          "Todo borrado pasa primero por confirmación y la Papelera estándar de Linux. El borrado permanente siempre es opcional.",
        tabs: {
          devBloat: "Dev Bloat",
          duplicates: "Duplicados BLAKE3",
          caches: "Cachés del sistema",
        },
        reclaimable: "Seleccionado para liberar",
        selectedCount: "seleccionados",
        cleanAction: "Enviar selección a Papelera",
        cleanedNotice: "liberados de forma segura en la Papelera.",
        resetAction: "Restaurar elementos",
        inactiveDays: "días sin actividad",
        copiesLabel: "copias idénticas",
        blake3Note: "Pipeline en 3 etapas: tamaño exacto, hash parcial cabeza+cola y hash criptográfico BLAKE3 completo.",
        safeBadge: "Regenerable sin riesgo",
        reviewBadge: "Revisar antes de limpiar",
      },
    },
    features: {
      eyebrow: "Ingeniería y Arquitectura",
      title: "Hecho para desarrolladores cansados de perseguir gigabytes perdidos.",
      description:
        "Sin peso de Electron ni listados grises lavados. Cada escaneo pesado corre en hilos paralelos de Rust mientras la interfaz responde al instante.",
      items: [
        {
          id: "weight",
          title: "Distribución de peso por tipo de archivo",
          summary:
            "Abre Propiedades (Alt+Enter) en cualquier carpeta para ver un gráfico interactivo entre Videos, Imágenes, Audio, Documentos, Código, Build/Deps, Comprimidos y Binarios.",
          detail:
            "Haz clic en cualquier categoría para ver los archivos exactos más pesados de ese tipo y enviarlos a la Papelera en un clic.",
        },
        {
          id: "devbloat",
          title: "Cazador inteligente de Dev Bloat",
          summary:
            "Detecta carpetas regenerables como target/, node_modules/, .next/, dist/, __pycache__/, .venv/ y .gradle/ validando manifiestos reales (Cargo.toml, package.json).",
          detail:
            "Indica cuántos días lleva inactivo cada proyecto para que limpies compilaciones olvidadas sin tocar lo que estás usando hoy.",
        },
        {
          id: "blake3",
          title: "Duplicados reales verificados con BLAKE3",
          summary:
            "Agrupa por tamaño exacto, descarta rápido con hash parcial cabeza+cola y confirma copias idénticas byte a byte con BLAKE3 en paralelo.",
          detail:
            "Selección rápida para conservar una copia canónica y enviar solo las redundantes a la Papelera.",
        },
        {
          id: "dolphin",
          title: "Ergonomía de Dolphin con orden visual de Windows 11",
          summary:
            "Pestañas múltiples, Vista Dividida (F3) con movimiento entre paneles, breadcrumbs editables (Ctrl+L), búsqueda profunda, Deshacer (Ctrl+Z) y terminal con F4.",
          detail:
            "Detecta automáticamente Konsole, Kitty, Alacritty, WezTerm, Ghostty y GNOME Terminal en la carpeta actual.",
        },
        {
          id: "appearance",
          title: "Zoom nativo WebKit y tamaño de letra independientes",
          summary:
            "Controla el zoom real del motor WebKitGTK entre 75% y 150% (Ctrl + / - / 0 o Ctrl + rueda) por separado del tamaño de fuente (11px a 20px).",
          detail:
            "Lienzo blanco puro en tema claro y negro obsidiana limpio en tema oscuro, sin fondos grises opacos sobre tus archivos.",
        },
        {
          id: "safety",
          title: "Papelera Freedesktop primero, listo para CLI y KDE",
          summary:
            "Lánzalo desde cualquier terminal con ferrum, ferrum . o ferrum ~/Descargas, y ábrelo desde el menú Abrir con de KDE Plasma gracias a MimeType=inode/directory.",
          detail:
            "Toda acción destructiva pide confirmación y envía por defecto a la Papelera estándar de Linux.",
        },
      ],
      stackTitle: "Arquitectura modular en Rust + Tauri v2",
      stackSubtitle:
        "Backend y frontend siguen Screaming Architecture y la Scope Rule, con validación estricta de contratos IPC mediante Zod.",
      modules: [
        {
          path: "src-tauri/src/filesystem/",
          role: "Listado, CRUD, arranque CLI/URI, Papelera XDG, terminal del sistema y pila Undo",
        },
        {
          path: "src-tauri/src/folder_analyzer/",
          role: "Análisis paralelo con jwalk + rayon por categoría, drill-down y tamaños del Modo Peso",
        },
        {
          path: "src-tauri/src/pc_cleaner/",
          role: "Detección validada de Dev Bloat, duplicados BLAKE3 en 3 etapas, archivos grandes y cachés",
        },
        {
          path: "src/features/{explorer,folder-properties,pc-cleaner}/",
          role: "UI en React 19 + TypeScript estricto con IPC validado por Zod y controles de zoom/letra",
        },
      ],
    },
    install: {
      eyebrow: "Instalación",
      title: "Listo para usar en Linux en menos de un minuto.",
      description:
        "Instala el paquete oficial .deb en Debian/Ubuntu, ejecuta el script local sin sudo en cualquier distro Linux o compila directamente desde el código fuente.",
      tabs: {
        deb: "install.sh universal",
        script: "Debian / Ubuntu (.deb)",
        source: "Linux genérico (.tar.xz)",
        deps: "Compilar desde fuente",
      },
      debTitle: "Instalador universal en una línea (detecta .deb o .tar.xz)",
      debNote:
        "Descarga el último release desde GitHub, valida SHA-256, instala el .deb con apt en Debian/Ubuntu o extrae el .tar.xz en ~/.local/bin/ferrum en Fedora, Arch y cualquier otra distro.",
      debDownloadBtn: "Descargar .deb directo",
      debUninstallNote: "Usa --user para instalar sin sudo con .tar.xz en cualquier distro",
      scriptTitle: "Instalar desde el paquete oficial Debian (.deb)",
      scriptNote:
        "Descarga el .deb precompilado desde GitHub Releases e instálalo con apt para resolver automáticamente WebKitGTK y GTK3.",
      scriptSteps: [
        "Instala el binario nativo optimizado en /usr/bin/ferrum.",
        "Instala íconos de 32px a 512px e integración con carpetas en KDE/GNOME.",
        "Declara MimeType=inode/directory para Abrir con -> Ferrum Files.",
        "Desinstala cuando quieras con: sudo apt remove ferrum-files",
      ],
      sourceTitle: "Archivo portable (.tar.xz) para Fedora, Arch y otras distros",
      sourceNote:
        "Descarga el paquete Linux x86_64 precompilado y extrae bin/ferrum junto a los íconos y el lanzador en ~/.local.",
      depsTitle: "Compilar desde código fuente o generar tu propio .deb",
      depsNote:
        "Requiere Rust 1.82+, Bun o Node.js y las librerías de desarrollo de WebKitGTK 4.1.",
      cliTitle: "Ábrelo directo desde la terminal",
      cliSubtitle: "El comando instalado es simplemente ferrum.",
      cliExamples: [
        { cmd: "ferrum", desc: "Abre la vista Inicio con discos y accesos rápidos" },
        { cmd: "ferrum .", desc: "Abre directamente la carpeta actual" },
        { cmd: "ferrum ~/Descargas", desc: "Salta directo a cualquier ruta" },
      ],
      kdeNoteTitle: "Integración nativa con KDE Plasma",
      kdeNoteBody:
        "Al incluir MimeType=inode/directory en el lanzador, puedes hacer clic derecho en cualquier carpeta y elegir Abrir con -> Ferrum Files, o definirlo como gestor predeterminado.",
      copyAriaPrefix: "Copiar comando:",
      copiedText: "Copiado",
      copyFailedText: "Error al copiar",
    },
    shortcuts: {
      eyebrow: "Teclado primero",
      title: "Cada acción diaria al alcance de tus dedos.",
      description:
        "Atajos heredados de Dolphin y los exploradores modernos, sumando zoom nativo y vistas rápidas.",
      groups: [
        {
          title: "Navegación y Pestañas",
          items: [
            { keys: ["Ctrl", "T"], action: "Abrir nueva pestaña" },
            { keys: ["Ctrl", "W"], action: "Cerrar pestaña activa" },
            { keys: ["Ctrl", "L"], action: "Editar ruta en la barra de direcciones" },
            { keys: ["Ctrl", "F"], action: "Filtrar carpeta actual o búsqueda profunda" },
            { keys: ["Alt", "Izq / Der / Arriba"], action: "Atrás, adelante y subir nivel" },
          ],
        },
        {
          title: "Vistas Avanzadas y Terminal",
          items: [
            { keys: ["Alt", "Enter"], action: "Abrir Propiedades y distribución de peso" },
            { keys: ["F3"], action: "Activar o desactivar Vista Dividida" },
            { keys: ["F4"], action: "Abrir terminal del sistema en la carpeta actual" },
            { keys: ["Ctrl", "H"], action: "Mostrar u ocultar archivos ocultos" },
            { keys: ["F5"], action: "Actualizar panel activo" },
          ],
        },
        {
          title: "Operaciones y Zoom",
          items: [
            { keys: ["F2"], action: "Renombrar elemento seleccionado" },
            { keys: ["Ctrl", "C / X / V"], action: "Copiar, cortar y pegar elementos" },
            { keys: ["Ctrl", "Z"], action: "Deshacer último renombrado o movimiento" },
            { keys: ["Supr"], action: "Enviar selección a la Papelera Freedesktop" },
            { keys: ["Ctrl", "+ / - / 0"], action: "Zoom nativo WebKit (también Ctrl + rueda)" },
          ],
        },
      ],
    },
    footer: {
      tagline:
        "Explorador nativo para Linux, analizador de peso por carpeta y limpiador seguro para desarrolladores hecho en Rust y Tauri v2.",
      repoLink: "Repositorio",
      releasesLink: "Releases (.deb)",
      issuesLink: "Issues",
      installLink: "Guía de instalación",
      builtBy: "Creado por",
      licenseNote: "Distribuido bajo licencia MIT.",
    },
  },
};
