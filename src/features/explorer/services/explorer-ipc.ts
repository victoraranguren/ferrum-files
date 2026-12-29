import { z } from 'zod';
import { invokeValidated } from '@/core/ipc/invoke';
import {
  BatchOpResultSchema,
  DirectoryListingSchema,
  FileEntrySchema,
  InstalledAppSchema,
  PlacesSummarySchema,
  SystemClipboardFilesSchema,
  UndoResultSchema,
  type BatchOpResult,
  type DirectoryListing,
  type FileEntry,
  type InstalledApp,
  type PlacesSummary,
  type SystemClipboardFiles,
  type UndoResult,
} from '@/shared/types/file-system';

import {
  FilePreviewSchema,
  type FilePreview,
} from '@/features/explorer/types/preview';

export async function syncSystemClipboard(
  paths: string[],
  operation: 'copy' | 'cut',
): Promise<void> {
  await invokeValidated('sync_system_clipboard', z.null().or(z.undefined()), {
    paths,
    operation,
  });
}

export async function readSystemClipboardFiles(): Promise<SystemClipboardFiles | null> {
  return invokeValidated(
    'read_system_clipboard_files',
    SystemClipboardFilesSchema.nullable(),
  );
}

export async function getStartupPath(): Promise<string | null> {
  return invokeValidated('get_startup_path', z.string().nullable());
}

export async function getPlacesAndDrives(): Promise<PlacesSummary> {
  return invokeValidated('get_places_and_drives', PlacesSummarySchema);
}

export async function mountDrive(target: string): Promise<string> {
  return invokeValidated('mount_drive', z.string(), { target });
}

export async function unmountDrive(target: string): Promise<void> {
  await invokeValidated('unmount_drive', z.null().or(z.undefined()), { target });
}

export async function listDirectory(
  path: string,
  showHidden: boolean,
): Promise<DirectoryListing> {
  return invokeValidated('list_directory', DirectoryListingSchema, {
    path,
    showHidden,
  });
}

export async function createFolder(parent: string, name: string): Promise<FileEntry> {
  return invokeValidated('create_folder', FileEntrySchema, { parent, name });
}

export async function createFile(parent: string, name: string): Promise<FileEntry> {
  return invokeValidated('create_file', FileEntrySchema, { parent, name });
}

export async function renameItem(path: string, newName: string): Promise<FileEntry> {
  return invokeValidated('rename_item', FileEntrySchema, { path, newName });
}

export async function copyItems(
  sources: string[],
  destinationDir: string,
): Promise<BatchOpResult> {
  return invokeValidated('copy_items', BatchOpResultSchema, {
    sources,
    destinationDir,
  });
}

export async function moveItems(
  sources: string[],
  destinationDir: string,
): Promise<BatchOpResult> {
  return invokeValidated('move_items', BatchOpResultSchema, {
    sources,
    destinationDir,
  });
}

export async function trashItems(paths: string[]): Promise<BatchOpResult> {
  return invokeValidated('trash_items', BatchOpResultSchema, { paths });
}

export async function deleteItemsPermanently(paths: string[]): Promise<BatchOpResult> {
  return invokeValidated('delete_items_permanently', BatchOpResultSchema, { paths });
}

export async function undoLastAction(): Promise<UndoResult> {
  return invokeValidated('undo_last_action', UndoResultSchema);
}

export async function openItem(path: string): Promise<void> {
  await invokeValidated('open_item', z.null().or(z.undefined()), { path });
}

export async function openInTerminal(path: string): Promise<void> {
  await invokeValidated('open_in_terminal', z.null().or(z.undefined()), { path });
}

export async function getFilePreview(
  path: string,
  showHidden: boolean,
): Promise<FilePreview> {
  return invokeValidated('get_file_preview', FilePreviewSchema, {
    path,
    showHidden,
  });
}

export async function searchDirectory(
  root: string,
  query: string,
  showHidden: boolean,
  maxResults = 200,
): Promise<FileEntry[]> {
  return invokeValidated('search_directory', z.array(FileEntrySchema), {
    root,
    query,
    showHidden,
    maxResults,
  });
}

export async function listAvailableOpenApps(): Promise<InstalledApp[]> {
  return invokeValidated('list_available_open_apps', z.array(InstalledAppSchema));
}

export async function openWithApp(path: string, appId: string): Promise<void> {
  await invokeValidated('open_with_app', z.null().or(z.undefined()), { path, appId });
}

export async function duplicateItems(paths: string[]): Promise<BatchOpResult> {
  return invokeValidated('duplicate_items', BatchOpResultSchema, { paths });
}

export async function createTemplatedFile(
  parent: string,
  name: string,
  template: 'text' | 'markdown' | 'bash',
): Promise<FileEntry> {
  return invokeValidated('create_templated_file', FileEntrySchema, {
    parent,
    name,
    template,
  });
}

export async function compressItems(
  paths: string[],
  format: 'zip' | 'tar.gz' | '7z',
): Promise<FileEntry> {
  return invokeValidated('compress_items', FileEntrySchema, { paths, format });
}

export async function extractArchive(
  path: string,
  intoSubfolder: boolean,
): Promise<string> {
  return invokeValidated('extract_archive', z.string(), { path, intoSubfolder });
}

export async function setFileExecutable(
  path: string,
  executable: boolean,
): Promise<FileEntry> {
  return invokeValidated('set_file_executable', FileEntrySchema, { path, executable });
}
