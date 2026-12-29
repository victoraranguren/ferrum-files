import { z } from 'zod';
import { FileCategorySchema } from '@/shared/types/file-system';

export const PreviewKindSchema = z.enum([
  'image',
  'video',
  'audio',
  'pdf',
  'text',
  'folder',
  'binary',
]);
export type PreviewKind = z.infer<typeof PreviewKindSchema>;

export const FolderPreviewItemSchema = z.object({
  name: z.string(),
  path: z.string(),
  isDir: z.boolean(),
  size: z.number(),
  category: FileCategorySchema,
});
export type FolderPreviewItem = z.infer<typeof FolderPreviewItemSchema>;

export const FolderPreviewSummarySchema = z.object({
  directDirs: z.number(),
  directFiles: z.number(),
  directBytes: z.number(),
  sampleItems: z.array(FolderPreviewItemSchema),
});
export type FolderPreviewSummary = z.infer<typeof FolderPreviewSummarySchema>;

export const FilePreviewSchema = z.object({
  kind: PreviewKindSchema,
  name: z.string(),
  path: z.string(),
  isDir: z.boolean(),
  size: z.number(),
  modifiedMs: z.number(),
  extension: z.string().nullable(),
  mimeType: z.string(),
  category: FileCategorySchema,
  readonly: z.boolean(),
  textContent: z.string().nullable(),
  textTruncated: z.boolean(),
  lineCount: z.number().nullable(),
  mediaUrl: z.string().nullable(),
  thumbnailUrl: z.string().nullable(),
  canInlinePlay: z.boolean(),
  folderSummary: FolderPreviewSummarySchema.nullable(),
});
export type FilePreview = z.infer<typeof FilePreviewSchema>;
