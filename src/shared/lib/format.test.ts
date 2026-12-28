import { describe, expect, it } from 'vitest';
import { formatBytes, formatDaysAgo, parentDirectoryOf } from '@/shared/lib/format';

describe('format helpers', () => {
  it('formats byte sizes accurately', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1024)).toBe('1.0 KB');
    expect(formatBytes(1024 * 1024 * 2.5)).toBe('2.5 MB');
    expect(formatBytes(1024 ** 3 * 12.4)).toBe('12.4 GB');
  });

  it('formats elapsed days cleanly', () => {
    expect(formatDaysAgo(0)).toBe('Hoy');
    expect(formatDaysAgo(1)).toBe('Ayer');
    expect(formatDaysAgo(14)).toBe('Hace 14 días');
    expect(formatDaysAgo(65)).toBe('Hace 2 meses');
  });

  it('resolves parent directory cleanly', () => {
    expect(parentDirectoryOf('/home/user/Descargas/video.mp4')).toBe('/home/user/Descargas');
    expect(parentDirectoryOf('/home/user/Descargas/')).toBe('/home/user');
    expect(parentDirectoryOf('/etc')).toBe('/');
  });
});
