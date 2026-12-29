import { describe, expect, it } from 'vitest';
import { buildImageThumbnailUrl } from '@/features/explorer/lib/media-url';

describe('buildImageThumbnailUrl', () => {
  it('encodes spaces, hash, and UTF-8 characters for supported images', () => {
    const url = buildImageThumbnailUrl({
      isDir: false,
      path: '/home/victor/Imágenes/foto #1 2026.png',
      extension: 'PNG',
    });
    expect(url).toBe(
      'ferrum-media://localhost/home/victor/Im%C3%A1genes/foto%20%231%202026.png?thumb=1',
    );
  });

  it('returns null for directories and non-image files', () => {
    expect(
      buildImageThumbnailUrl({ isDir: true, path: '/home/victor/pics', extension: 'png' }),
    ).toBeNull();
    expect(
      buildImageThumbnailUrl({ isDir: false, path: '/home/victor/notes.md', extension: 'md' }),
    ).toBeNull();
    expect(
      buildImageThumbnailUrl({ isDir: false, path: '/home/victor/Makefile', extension: null }),
    ).toBeNull();
  });
});
