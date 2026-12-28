import { describe, expect, it } from 'vitest';
import {
  DirectoryListingSchema,
  FolderAnalysisSchema,
  PlacesSummarySchema,
} from '@/shared/types/file-system';

describe('IPC Zod schemas', () => {
  it('validates FolderAnalysis payload matching Rust camelCase serialization', () => {
    const sample = {
      path: '/home/user/Dev',
      name: 'Dev',
      isDir: true,
      totalBytes: 1024000,
      totalFiles: 12,
      totalDirs: 3,
      permissionErrors: 0,
      modifiedMs: 1766900000000,
      scanDurationMs: 14,
      categories: [
        {
          category: 'devBuild',
          label: 'Build y Deps',
          bytes: 800000,
          fileCount: 8,
          percentage: 78.1,
          topExtensions: [{ extension: '.rlib', bytes: 500000, fileCount: 3 }],
        },
      ],
      heaviestFiles: [
        {
          name: 'libapp.rlib',
          path: '/home/user/Dev/target/libapp.rlib',
          relativePath: 'target/libapp.rlib',
          bytes: 500000,
          category: 'devBuild',
          modifiedMs: 1766900000000,
        },
      ],
      directChildren: [
        {
          name: 'target',
          path: '/home/user/Dev/target',
          isDir: true,
          bytes: 800000,
          fileCount: 8,
          percentage: 78.1,
        },
      ],
    };

    const parsed = FolderAnalysisSchema.parse(sample);
    expect(parsed.categories[0]?.category).toBe('devBuild');
  });

  it('validates DirectoryListing and PlacesSummary payloads', () => {
    const listing = DirectoryListingSchema.parse({
      path: '/home/user',
      parentPath: '/home',
      breadcrumbs: [
        { label: '/', path: '/' },
        { label: 'home', path: '/home' },
        { label: 'user', path: '/home/user' },
      ],
      entries: [],
      totalDirs: 0,
      totalFiles: 0,
      directFilesBytes: 0,
    });
    expect(listing.breadcrumbs).toHaveLength(3);

    const summary = PlacesSummarySchema.parse({
      homePath: '/home/user',
      places: [{ id: 'home', label: 'Carpeta personal', path: '/home/user', icon: 'home' }],
      drives: [
        {
          name: 'Sistema (/)',
          mountPoint: '/',
          fsType: 'ext4',
          totalBytes: 500_000_000_000,
          availableBytes: 120_000_000_000,
          usedBytes: 380_000_000_000,
          usagePercent: 76.0,
          isRemovable: false,
        },
      ],
    });
    expect(summary.drives[0]?.mountPoint).toBe('/');
  });
});
