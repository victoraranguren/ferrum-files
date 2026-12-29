import type { FileEntry } from '@/shared/types/file-system';

export const THUMBNAIL_IMAGE_EXTENSIONS = new Set([
  'png',
  'jpg',
  'jpeg',
  'webp',
  'gif',
  'svg',
  'bmp',
  'ico',
  'avif',
]);

export function buildImageThumbnailUrl(
  entry: Pick<FileEntry, 'isDir' | 'path' | 'extension'>,
): string | null {
  if (entry.isDir || !entry.extension) return null;
  const ext = entry.extension.toLowerCase();
  if (!THUMBNAIL_IMAGE_EXTENSIONS.has(ext)) return null;

  const encodedPath = entry.path
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  const normalized = encodedPath.startsWith('/') ? encodedPath : `/${encodedPath}`;
  return `ferrum-media://localhost${normalized}?thumb=1`;
}
