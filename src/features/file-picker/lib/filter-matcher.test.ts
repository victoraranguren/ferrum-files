import { describe, expect, it } from 'vitest';
import type { FileEntry } from '@/shared/types/file-system';
import { matchesPickerFilter } from '@/features/file-picker/lib/filter-matcher';

function makeEntry(name: string, isDir = false): FileEntry {
  return {
    name,
    path: `/home/user/${name}`,
    isDir,
    isSymlink: false,
    isHidden: false,
    size: 1024,
    modifiedMs: 1766900000000,
    extension: isDir ? null : name.split('.').pop() ?? null,
    category: 'other',
    readonly: false,
    isExecutable: false,
  };
}

describe('matchesPickerFilter', () => {
  it('always allows directories for navigation', () => {
    const dir = makeEntry('Documents', true);
    expect(matchesPickerFilter(dir, { name: 'Images', rules: [{ kind: 'glob', pattern: '*.png' }] })).toBe(true);
  });

  it('matches glob patterns case-insensitively including compound extensions', () => {
    const png = makeEntry('photo.PNG');
    const tar = makeEntry('backup.tar.xz');
    const txt = makeEntry('notes.txt');

    const filter = {
      name: 'Media & Archives',
      rules: [
        { kind: 'glob' as const, pattern: '*.png' },
        { kind: 'glob' as const, pattern: '*.tar.xz' },
      ],
    };

    expect(matchesPickerFilter(png, filter)).toBe(true);
    expect(matchesPickerFilter(tar, filter)).toBe(true);
    expect(matchesPickerFilter(txt, filter)).toBe(false);
  });

  it('matches exact MIME types and wildcards', () => {
    const jpg = makeEntry('avatar.jpg');
    const pdf = makeEntry('invoice.pdf');

    expect(matchesPickerFilter(jpg, { name: 'Images', rules: [{ kind: 'mime', pattern: 'image/*' }] })).toBe(true);
    expect(matchesPickerFilter(pdf, { name: 'Images', rules: [{ kind: 'mime', pattern: 'image/*' }] })).toBe(false);
    expect(matchesPickerFilter(pdf, { name: 'PDF', rules: [{ kind: 'mime', pattern: 'application/pdf' }] })).toBe(true);
  });
});
