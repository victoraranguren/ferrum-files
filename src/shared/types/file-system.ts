import { z } from 'zod';

export const FileCategorySchema = z.enum([
  'video',
  'image',
  'audio',
  'document',
  'code',
  'devBuild',
  'archive',
  'executable',
  'other',
]);

export type FileCategory = z.infer<typeof FileCategorySchema>;

export const FileEntrySchema = z.object({
  name: z.string(),
  path: z.string(),
  isDir: z.boolean(),
  isSymlink: z.boolean(),
  isHidden: z.boolean(),
  size: z.number(),
  modifiedMs: z.number(),
  extension: z.string().nullable(),
  category: FileCategorySchema,
  readonly: z.boolean(),
});
export type FileEntry = z.infer<typeof FileEntrySchema>;

export const BreadcrumbSegmentSchema = z.object({
  label: z.string(),
  path: z.string(),
});
export type BreadcrumbSegment = z.infer<typeof BreadcrumbSegmentSchema>;

export const DirectoryListingSchema = z.object({
  path: z.string(),
  parentPath: z.string().nullable(),
  breadcrumbs: z.array(BreadcrumbSegmentSchema),
  entries: z.array(FileEntrySchema),
  totalDirs: z.number(),
  totalFiles: z.number(),
  directFilesBytes: z.number(),
});
export type DirectoryListing = z.infer<typeof DirectoryListingSchema>;

export const PlaceItemSchema = z.object({
  id: z.string(),
  label: z.string(),
  path: z.string(),
  icon: z.string(),
});
export type PlaceItem = z.infer<typeof PlaceItemSchema>;

export const DriveInfoSchema = z.object({
  name: z.string(),
  mountPoint: z.string(),
  fsType: z.string(),
  totalBytes: z.number(),
  availableBytes: z.number(),
  usedBytes: z.number(),
  usagePercent: z.number(),
  isRemovable: z.boolean(),
});
export type DriveInfo = z.infer<typeof DriveInfoSchema>;

export const PlacesSummarySchema = z.object({
  homePath: z.string(),
  places: z.array(PlaceItemSchema),
  drives: z.array(DriveInfoSchema),
});
export type PlacesSummary = z.infer<typeof PlacesSummarySchema>;

export const BatchOpResultSchema = z.object({
  affectedCount: z.number(),
  freedBytes: z.number(),
  failed: z.array(z.string()),
});
export type BatchOpResult = z.infer<typeof BatchOpResultSchema>;

export const UndoResultSchema = z.object({
  undone: z.boolean(),
  message: z.string(),
  remainingCount: z.number(),
});
export type UndoResult = z.infer<typeof UndoResultSchema>;

export const ExtensionStatSchema = z.object({
  extension: z.string(),
  bytes: z.number(),
  fileCount: z.number(),
});
export type ExtensionStat = z.infer<typeof ExtensionStatSchema>;

export const CategoryBreakdownSchema = z.object({
  category: FileCategorySchema,
  label: z.string(),
  bytes: z.number(),
  fileCount: z.number(),
  percentage: z.number(),
  topExtensions: z.array(ExtensionStatSchema),
});
export type CategoryBreakdown = z.infer<typeof CategoryBreakdownSchema>;

export const HeavyFileSchema = z.object({
  name: z.string(),
  path: z.string(),
  relativePath: z.string(),
  bytes: z.number(),
  category: FileCategorySchema,
  modifiedMs: z.number(),
});
export type HeavyFile = z.infer<typeof HeavyFileSchema>;

export const ChildWeightSchema = z.object({
  name: z.string(),
  path: z.string(),
  isDir: z.boolean(),
  bytes: z.number(),
  fileCount: z.number(),
  percentage: z.number(),
});
export type ChildWeight = z.infer<typeof ChildWeightSchema>;

export const FolderAnalysisSchema = z.object({
  path: z.string(),
  name: z.string(),
  isDir: z.boolean(),
  totalBytes: z.number(),
  totalFiles: z.number(),
  totalDirs: z.number(),
  permissionErrors: z.number(),
  modifiedMs: z.number(),
  scanDurationMs: z.number(),
  categories: z.array(CategoryBreakdownSchema),
  heaviestFiles: z.array(HeavyFileSchema),
  directChildren: z.array(ChildWeightSchema),
});
export type FolderAnalysis = z.infer<typeof FolderAnalysisSchema>;
