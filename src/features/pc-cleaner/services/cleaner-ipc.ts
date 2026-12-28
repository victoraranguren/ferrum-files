import { invokeValidated } from '@/core/ipc/invoke';
import {
  DirectoryListingSchema,
  type DirectoryListing,
} from '@/shared/types/file-system';
import {
  DevBloatReportSchema,
  DuplicateScanReportSchema,
  LargeFilesReportSchema,
  SystemCachesReportSchema,
  type DevBloatReport,
  type DuplicateScanReport,
  type LargeFilesReport,
  type SystemCachesReport,
} from '@/features/pc-cleaner/types/cleaner';

export async function listCleanerDirectory(
  path: string,
  showHidden: boolean,
): Promise<DirectoryListing> {
  return invokeValidated('list_directory', DirectoryListingSchema, {
    path,
    showHidden,
  });
}

export async function scanDevBloat(rootPath: string): Promise<DevBloatReport> {
  return invokeValidated('scan_dev_bloat', DevBloatReportSchema, { rootPath });
}

export async function scanDuplicates(
  rootPath: string,
  minSizeBytes = 1024 * 1024,
): Promise<DuplicateScanReport> {
  return invokeValidated('scan_duplicates', DuplicateScanReportSchema, {
    rootPath,
    minSizeBytes,
  });
}

export async function scanLargeFiles(
  rootPath: string,
  minSizeMb = 100,
  maxResults = 150,
): Promise<LargeFilesReport> {
  return invokeValidated('scan_large_files', LargeFilesReportSchema, {
    rootPath,
    minSizeMb,
    maxResults,
  });
}

export async function getSystemCaches(): Promise<SystemCachesReport> {
  return invokeValidated('get_system_caches', SystemCachesReportSchema);
}
