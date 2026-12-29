import { describe, expect, it } from 'vitest';
import {
  isArchiveEntry,
  isExecutableCandidate,
  shellQuotePath,
} from '@/features/explorer/lib/context-menu-rules';

describe('context-menu-rules', () => {
  it('detects supported archive files accurately', () => {
    expect(isArchiveEntry({ isDir: false, name: 'backup.tar.gz' })).toBe(true);
    expect(isArchiveEntry({ isDir: false, name: 'release.ZIP' })).toBe(true);
    expect(isArchiveEntry({ isDir: true, name: 'folder.zip' })).toBe(false);
    expect(isArchiveEntry({ isDir: false, name: 'photo.png' })).toBe(false);
  });

  it('shows executable toggle only for scripts, binaries, or already-executable files', () => {
    expect(
      isExecutableCandidate({
        isDir: false,
        isExecutable: false,
        category: 'code',
        extension: 'sh',
      }),
    ).toBe(true);
    expect(
      isExecutableCandidate({
        isDir: false,
        isExecutable: true,
        category: 'other',
        extension: 'txt',
      }),
    ).toBe(true);
    expect(
      isExecutableCandidate({
        isDir: false,
        isExecutable: false,
        category: 'executable',
        extension: 'AppImage',
      }),
    ).toBe(true);
    expect(
      isExecutableCandidate({
        isDir: false,
        isExecutable: false,
        category: 'image',
        extension: 'png',
      }),
    ).toBe(false);
    expect(
      isExecutableCandidate({
        isDir: false,
        isExecutable: false,
        category: 'document',
        extension: 'pdf',
      }),
    ).toBe(false);
    expect(
      isExecutableCandidate({
        isDir: true,
        isExecutable: true,
        category: 'other',
        extension: null,
      }),
    ).toBe(false);
  });

  it('quotes paths safely for POSIX terminals', () => {
    expect(shellQuotePath("/home/victor/my folder/it's.sh")).toBe(
      "'/home/victor/my folder/it'\\''s.sh'",
    );
  });
});
