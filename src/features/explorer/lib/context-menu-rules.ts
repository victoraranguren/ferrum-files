import type { FileEntry } from '@/shared/types/file-system';

const ARCHIVE_SUFFIXES = [
  '.tar.gz',
  '.tgz',
  '.tar.xz',
  '.txz',
  '.tar.zst',
  '.tar.bz2',
  '.tar',
  '.zip',
  '.7z',
  '.rar',
];

const SCRIPT_OR_BIN_EXTENSIONS = new Set([
  'sh',
  'bash',
  'zsh',
  'py',
  'rb',
  'pl',
  'run',
  'bin',
  'appimage',
  'desktop',
]);

export function isArchiveEntry(entry: Pick<FileEntry, 'isDir' | 'name'>): boolean {
  if (entry.isDir) return false;
  const lower = entry.name.toLowerCase();
  return ARCHIVE_SUFFIXES.some((suffix) => lower.endsWith(suffix));
}

export function isExecutableCandidate(
  entry: Pick<FileEntry, 'isDir' | 'isExecutable' | 'category' | 'extension'>,
): boolean {
  if (entry.isDir) return false;
  if (entry.isExecutable) return true;
  if (entry.category === 'executable') return true;
  if (!entry.extension) return true;
  return SCRIPT_OR_BIN_EXTENSIONS.has(entry.extension.toLowerCase());
}

export function shellQuotePath(rawPath: string): string {
  return `'${rawPath.replace(/'/g, "'\\''")}'`;
}
