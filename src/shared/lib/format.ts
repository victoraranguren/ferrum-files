import type { FileCategory } from '@/shared/types/file-system';

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const exp = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** exp;
  const formatted = exp === 0 ? value.toFixed(0) : value >= 100 ? value.toFixed(0) : value.toFixed(1);
  return `${formatted} ${units[exp] ?? 'B'}`;
}

export function formatDateShort(ms: number): string {
  if (!ms || ms <= 0) return '';
  const date = new Date(ms);
  return new Intl.DateTimeFormat('es', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatDaysAgo(days: number): string {
  if (days === 0) return 'Hoy';
  if (days === 1) return 'Ayer';
  if (days < 30) return `Hace ${days} días`;
  const months = Math.floor(days / 30);
  if (months === 1) return 'Hace 1 mes';
  if (months < 12) return `Hace ${months} meses`;
  const years = Math.floor(months / 12);
  return years === 1 ? 'Hace 1 año' : `Hace ${years} años`;
}

export const CATEGORY_META: Record<
  FileCategory,
  { label: string; color: string; shortLabel: string }
> = {
  video: { label: 'Videos', shortLabel: 'Video', color: '#8b5cf6' },
  image: { label: 'Imágenes', shortLabel: 'Imagen', color: '#ec4899' },
  audio: { label: 'Audio', shortLabel: 'Audio', color: '#14b8a6' },
  document: { label: 'Documentos', shortLabel: 'Doc', color: '#3b82f6' },
  code: { label: 'Código', shortLabel: 'Código', color: '#10b981' },
  devBuild: { label: 'Build y Deps', shortLabel: 'Dev Build', color: '#f97316' },
  archive: { label: 'Comprimidos', shortLabel: 'Archivo', color: '#eab308' },
  executable: { label: 'Binarios e ISOs', shortLabel: 'Binario', color: '#ef4444' },
  other: { label: 'Otros', shortLabel: 'Otro', color: '#64748b' },
};

export function parentDirectoryOf(filePath: string): string {
  const normalized = filePath.replace(/\/+$/, '');
  const idx = normalized.lastIndexOf('/');
  if (idx <= 0) return '/';
  return normalized.slice(0, idx);
}
