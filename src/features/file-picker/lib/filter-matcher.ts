import type { FileEntry, PickerFilter } from '@/shared/types/file-system';

const EXT_TO_MIME: Record<string, string> = {
  // Images
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  bmp: 'image/bmp',
  ico: 'image/x-icon',
  avif: 'image/avif',
  heic: 'image/heic',
  tiff: 'image/tiff',
  tif: 'image/tiff',
  // Video
  mp4: 'video/mp4',
  mkv: 'video/x-matroska',
  webm: 'video/webm',
  avi: 'video/x-msvideo',
  mov: 'video/quicktime',
  m4v: 'video/mp4',
  // Audio
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  flac: 'audio/flac',
  ogg: 'audio/ogg',
  opus: 'audio/opus',
  m4a: 'audio/mp4',
  aac: 'audio/aac',
  // Documents & text
  pdf: 'application/pdf',
  txt: 'text/plain',
  md: 'text/markdown',
  csv: 'text/csv',
  json: 'application/json',
  xml: 'application/xml',
  html: 'text/html',
  htm: 'text/html',
  css: 'text/css',
  js: 'text/javascript',
  ts: 'text/typescript',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  odt: 'application/vnd.oasis.opendocument.text',
  // Archives
  zip: 'application/zip',
  tar: 'application/x-tar',
  gz: 'application/gzip',
  xz: 'application/x-xz',
  zst: 'application/zstd',
  '7z': 'application/x-7z-compressed',
  rar: 'application/vnd.rar',
  deb: 'application/vnd.debian.binary-package',
};

function globToRegExp(pattern: string): RegExp {
  const escaped = pattern
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '.*')
    .replace(/\?/g, '.');
  return new RegExp(`^${escaped}$`, 'i');
}

function guessMime(entry: FileEntry): string | null {
  const dotIdx = entry.name.lastIndexOf('.');
  if (dotIdx === -1 || dotIdx === entry.name.length - 1) return null;
  const ext = entry.name.slice(dotIdx + 1).toLowerCase();
  return EXT_TO_MIME[ext] ?? null;
}

export function matchesPickerFilter(entry: FileEntry, filter: PickerFilter | null): boolean {
  // Always keep directories visible so the user can browse into subfolders
  if (entry.isDir) return true;
  if (!filter || filter.rules.length === 0) return true;

  const mime = guessMime(entry);

  return filter.rules.some((rule) => {
    const pattern = rule.pattern.trim();
    if (!pattern || pattern === '*' || pattern === '*/*') {
      return true;
    }

    if (rule.kind === 'glob') {
      return globToRegExp(pattern).test(entry.name);
    }

    if (!mime) return false;
    const lowerPattern = pattern.toLowerCase();
    if (lowerPattern.endsWith('/*')) {
      const prefix = lowerPattern.slice(0, -1);
      return mime.startsWith(prefix);
    }
    return mime === lowerPattern;
  });
}
