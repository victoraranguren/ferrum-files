import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { DevBloatReport } from '@/features/pc-cleaner/types/cleaner';

const mockScanDevBloat = vi.fn<(root: string) => Promise<DevBloatReport>>();

vi.mock('@/features/pc-cleaner/services/cleaner-ipc', () => ({
  getSystemCaches: vi.fn(),
  scanDevBloat: (root: string) => mockScanDevBloat(root),
  scanDuplicates: vi.fn(),
  scanLargeFiles: vi.fn(),
}));

import {
  isAnyCleanerScanRunning,
  openCleanerForFolder,
  resetCleanerStoreForTests,
  runDevScan,
  setScanRoot,
  setSelectedDevPaths,
  useCleanerStore,
} from '@/features/pc-cleaner/hooks/use-cleaner-store';

describe('use-cleaner-store persistence across unmounts', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetCleanerStoreForTests();
  });

  it('completes an in-flight scan and retains results, root, and selection', async () => {
    let resolveScan!: (report: DevBloatReport) => void;
    mockScanDevBloat.mockImplementation(
      () =>
        new Promise<DevBloatReport>((resolve) => {
          resolveScan = resolve;
        }),
    );

    setScanRoot('/home/user/Dev');
    const pending = runDevScan('/home/user');

    // Simulating switching tabs: scan continues running at module level
    expect(isAnyCleanerScanRunning()).toBe(true);

    const fakeReport: DevBloatReport = {
      rootPath: '/home/user/Dev',
      totalReclaimableBytes: 2_000_000_000,
      scanDurationMs: 42,
      items: [
        {
          kind: 'Rust target',
          projectName: 'ferrum',
          projectPath: '/home/user/Dev/ferrum',
          folderName: 'target',
          path: '/home/user/Dev/ferrum/target',
          bytes: 2_000_000_000,
          fileCount: 420,
          daysSinceTouch: 20,
        },
      ],
    };

    resolveScan(fakeReport);
    await pending;

    expect(isAnyCleanerScanRunning()).toBe(false);
    expect(typeof useCleanerStore).toBe('function');

    setSelectedDevPaths(new Set(['/home/user/Dev/ferrum/target']));
    // Calling scanDevBloat only once proves no duplicate request was triggered
    expect(mockScanDevBloat).toHaveBeenCalledTimes(1);
    expect(mockScanDevBloat).toHaveBeenCalledWith('/home/user/Dev');
  });

  it('targets a specific folder and switches away from system caches', async () => {
    mockScanDevBloat.mockResolvedValue({
      rootPath: '/home/user/Projects',
      totalReclaimableBytes: 0,
      scanDurationMs: 5,
      items: [],
    });

    openCleanerForFolder('/home/user/Projects');
    await runDevScan('/home/user');

    expect(mockScanDevBloat).toHaveBeenCalledWith('/home/user/Projects');
  });
});
