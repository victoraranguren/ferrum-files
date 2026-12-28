import { z } from 'zod';
import { FileCategorySchema } from '@/shared/types/file-system';

export const DevBloatItemSchema = z.object({
  path: z.string(),
  folderName: z.string(),
  projectName: z.string(),
  projectPath: z.string(),
  kind: z.string(),
  bytes: z.number(),
  fileCount: z.number(),
  daysSinceTouch: z.number(),
});
export type DevBloatItem = z.infer<typeof DevBloatItemSchema>;

export const DevBloatReportSchema = z.object({
  rootPath: z.string(),
  totalReclaimableBytes: z.number(),
  scanDurationMs: z.number(),
  items: z.array(DevBloatItemSchema),
});
export type DevBloatReport = z.infer<typeof DevBloatReportSchema>;

export const DuplicateFileEntrySchema = z.object({
  name: z.string(),
  path: z.string(),
  modifiedMs: z.number(),
});
export type DuplicateFileEntry = z.infer<typeof DuplicateFileEntrySchema>;

export const DuplicateGroupSchema = z.object({
  hash: z.string(),
  fileSize: z.number(),
  reclaimableBytes: z.number(),
  category: FileCategorySchema,
  files: z.array(DuplicateFileEntrySchema),
});
export type DuplicateGroup = z.infer<typeof DuplicateGroupSchema>;

export const DuplicateScanReportSchema = z.object({
  rootPath: z.string(),
  totalGroups: z.number(),
  totalDuplicateFiles: z.number(),
  reclaimableBytes: z.number(),
  scanDurationMs: z.number(),
  groups: z.array(DuplicateGroupSchema),
});
export type DuplicateScanReport = z.infer<typeof DuplicateScanReportSchema>;

export const LargeFileItemSchema = z.object({
  name: z.string(),
  path: z.string(),
  bytes: z.number(),
  category: FileCategorySchema,
  modifiedMs: z.number(),
  daysSinceModified: z.number(),
});
export type LargeFileItem = z.infer<typeof LargeFileItemSchema>;

export const LargeFilesReportSchema = z.object({
  rootPath: z.string(),
  minSizeMb: z.number(),
  totalBytes: z.number(),
  scanDurationMs: z.number(),
  items: z.array(LargeFileItemSchema),
});
export type LargeFilesReport = z.infer<typeof LargeFilesReportSchema>;

export const CacheTargetSchema = z.object({
  id: z.string(),
  label: z.string(),
  description: z.string(),
  path: z.string(),
  bytes: z.number(),
  fileCount: z.number(),
  safeToClean: z.boolean(),
});
export type CacheTarget = z.infer<typeof CacheTargetSchema>;

export const SystemCachesReportSchema = z.object({
  totalBytes: z.number(),
  targets: z.array(CacheTargetSchema),
});
export type SystemCachesReport = z.infer<typeof SystemCachesReportSchema>;
