import type { Locale } from "@/core/i18n/messages";

export type DemoCategoryKey = "devBuild" | "video" | "code" | "archive" | "document";

export interface DemoFileItem {
  id: string;
  name: string;
  relativePath: string;
  isDir: boolean;
  bytes: number;
  category: DemoCategoryKey;
  typeLabel: Record<Locale, string>;
  modified: Record<Locale, string>;
}

export interface DemoHeavyFile {
  id: string;
  name: string;
  relativePath: string;
  bytes: number;
  category: DemoCategoryKey;
}

export interface DemoCleanerItem {
  id: string;
  kind: "devBloat" | "duplicates" | "caches";
  title: string;
  path: string;
  bytes: number;
  safe: boolean;
  meta: {
    inactiveDays?: number;
    copies?: number;
    manifest?: string;
    blake3Prefix?: string;
    detail?: Record<Locale, string>;
  };
}

export const DEMO_CATEGORY_META: Record<
  DemoCategoryKey,
  { color: string; label: Record<Locale, string> }
> = {
  devBuild: {
    color: "#f97316",
    label: { en: "Build & Deps", es: "Build y Deps" },
  },
  video: {
    color: "#8b5cf6",
    label: { en: "Videos", es: "Videos" },
  },
  code: {
    color: "#10b981",
    label: { en: "Source Code", es: "Código fuente" },
  },
  archive: {
    color: "#f59e0b",
    label: { en: "Archives & ISOs", es: "Comprimidos e ISOs" },
  },
  document: {
    color: "#0ea5e9",
    label: { en: "Documents", es: "Documentos" },
  },
};

const GB = 1024 ** 3;
const MB = 1024 ** 2;

export const INITIAL_EXPLORER_ITEMS: DemoFileItem[] = [
  {
    id: "dir-ferrum",
    name: "ferrum-files",
    relativePath: "~/Projects/ferrum-files",
    isDir: true,
    bytes: Math.round(4.6 * GB),
    category: "devBuild",
    typeLabel: { en: "Rust + Tauri project", es: "Proyecto Rust + Tauri" },
    modified: { en: "Today, 09:15", es: "Hoy, 09:15" },
  },
  {
    id: "dir-solana-indexer",
    name: "solana-rwa-indexer",
    relativePath: "~/Projects/solana-rwa-indexer",
    isDir: true,
    bytes: Math.round(14.8 * GB),
    category: "devBuild",
    typeLabel: { en: "Rust workspace", es: "Workspace Rust" },
    modified: { en: "38 days ago", es: "Hace 38 días" },
  },
  {
    id: "dir-demos",
    name: "screencasts-4k",
    relativePath: "~/Projects/screencasts-4k",
    isDir: true,
    bytes: Math.round(11.4 * GB),
    category: "video",
    typeLabel: { en: "Folder", es: "Carpeta" },
    modified: { en: "Yesterday", es: "Ayer" },
  },
  {
    id: "dir-dashboard",
    name: "analytics-web",
    relativePath: "~/Projects/analytics-web",
    isDir: true,
    bytes: Math.round(3.1 * GB),
    category: "code",
    typeLabel: { en: "Next.js project", es: "Proyecto Next.js" },
    modified: { en: "6 days ago", es: "Hace 6 días" },
  },
  {
    id: "file-debian-iso",
    name: "debian-13-kde-amd64.iso",
    relativePath: "~/Projects/debian-13-kde-amd64.iso",
    isDir: false,
    bytes: Math.round(3.7 * GB),
    category: "archive",
    typeLabel: { en: "Disk image", es: "Imagen ISO" },
    modified: { en: "19 days ago", es: "Hace 19 días" },
  },
  {
    id: "file-architecture",
    name: "architecture-specs.pdf",
    relativePath: "~/Projects/architecture-specs.pdf",
    isDir: false,
    bytes: Math.round(184 * MB),
    category: "document",
    typeLabel: { en: "PDF document", es: "Documento PDF" },
    modified: { en: "3 days ago", es: "Hace 3 días" },
  },
];

export const INITIAL_HEAVY_FILES: DemoHeavyFile[] = [
  {
    id: "hf-1",
    name: "libsolana_runtime.rlib",
    relativePath: "solana-rwa-indexer/target/debug/deps/libsolana_runtime.rlib",
    bytes: Math.round(6.8 * GB),
    category: "devBuild",
  },
  {
    id: "hf-2",
    name: "incremental-cache.bin",
    relativePath: "solana-rwa-indexer/target/debug/incremental/cache.bin",
    bytes: Math.round(5.4 * GB),
    category: "devBuild",
  },
  {
    id: "hf-3",
    name: "ferrum-release-walkthrough-4k.mkv",
    relativePath: "screencasts-4k/ferrum-release-walkthrough-4k.mkv",
    bytes: Math.round(6.9 * GB),
    category: "video",
  },
  {
    id: "hf-4",
    name: "kde-plasma-benchmark-raw.mp4",
    relativePath: "screencasts-4k/kde-plasma-benchmark-raw.mp4",
    bytes: Math.round(4.5 * GB),
    category: "video",
  },
  {
    id: "hf-5",
    name: "debian-13-kde-amd64.iso",
    relativePath: "debian-13-kde-amd64.iso",
    bytes: Math.round(3.7 * GB),
    category: "archive",
  },
  {
    id: "hf-6",
    name: "ferrum-files/target/release/deps",
    relativePath: "ferrum-files/target/release/deps/libwebkit2gtk.rlib",
    bytes: Math.round(3.2 * GB),
    category: "devBuild",
  },
  {
    id: "hf-7",
    name: "analytics-web/.next/cache",
    relativePath: "analytics-web/.next/cache/webpack/client.pack",
    bytes: Math.round(2.1 * GB),
    category: "code",
  },
  {
    id: "hf-8",
    name: "architecture-specs.pdf",
    relativePath: "architecture-specs.pdf",
    bytes: Math.round(890 * MB),
    category: "document",
  },
];

export const INITIAL_CLEANER_ITEMS: DemoCleanerItem[] = [
  {
    id: "clean-dev-1",
    kind: "devBloat",
    title: "solana-rwa-indexer / target",
    path: "~/Projects/solana-rwa-indexer/target",
    bytes: Math.round(12.2 * GB),
    safe: true,
    meta: { inactiveDays: 38, manifest: "Cargo.toml" },
  },
  {
    id: "clean-dev-2",
    kind: "devBloat",
    title: "legacy-dashboard / node_modules",
    path: "~/Projects/legacy-dashboard/node_modules",
    bytes: Math.round(1.9 * GB),
    safe: true,
    meta: { inactiveDays: 64, manifest: "package.json" },
  },
  {
    id: "clean-dev-3",
    kind: "devBloat",
    title: "analytics-web / .next",
    path: "~/Projects/analytics-web/.next",
    bytes: Math.round(1.4 * GB),
    safe: true,
    meta: { inactiveDays: 19, manifest: "package.json" },
  },
  {
    id: "clean-dup-1",
    kind: "duplicates",
    title: "debian-13-kde-amd64.iso",
    path: "~/Downloads/debian-13-kde-amd64.iso (+1 copy)",
    bytes: Math.round(3.7 * GB),
    safe: true,
    meta: { copies: 2, blake3Prefix: "9f4c2a8e...d104" },
  },
  {
    id: "clean-dup-2",
    kind: "duplicates",
    title: "ferrum-release-walkthrough-4k.mkv",
    path: "~/Videos/exports/ferrum-release-walkthrough-4k.mkv (+1 copy)",
    bytes: Math.round(6.9 * GB),
    safe: true,
    meta: { copies: 2, blake3Prefix: "4b18e71a...8c3f" },
  },
  {
    id: "clean-cache-1",
    kind: "caches",
    title: "~/.cargo/registry/cache",
    path: "~/.cargo/registry/cache",
    bytes: Math.round(2.4 * GB),
    safe: true,
    meta: {
      detail: {
        en: "Downloaded Rust crate archives",
        es: "Crates de Rust descargados",
      },
    },
  },
  {
    id: "clean-cache-2",
    kind: "caches",
    title: "~/.cache/thumbnails",
    path: "~/.cache/thumbnails",
    bytes: Math.round(740 * MB),
    safe: true,
    meta: {
      detail: {
        en: "Desktop file manager thumbnails",
        es: "Miniaturas cacheadas del escritorio",
      },
    },
  },
  {
    id: "clean-cache-3",
    kind: "caches",
    title: "~/.local/share/Trash/files",
    path: "~/.local/share/Trash/files",
    bytes: Math.round(1.6 * GB),
    safe: false,
    meta: {
      detail: {
        en: "Freedesktop Trash contents",
        es: "Contenido actual de la Papelera",
      },
    },
  },
];

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let value = bytes;
  let idx = 0;
  while (value >= 1024 && idx < units.length - 1) {
    value /= 1024;
    idx += 1;
  }
  return idx === 0 ? `${Math.round(value)} B` : `${value.toFixed(1)} ${units[idx]}`;
}
