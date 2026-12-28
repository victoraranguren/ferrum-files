import { z } from 'zod';
import { invokeValidated } from '@/core/ipc/invoke';
import {
  DirectoryListingSchema,
  FileEntrySchema,
  PlacesSummarySchema,
  ResolvedPathTargetSchema,
  StartupContextSchema,
  type DirectoryListing,
  type FileEntry,
  type PlacesSummary,
  type ResolvedPathTarget,
  type StartupContext,
} from '@/shared/types/file-system';

export async function getStartupContext(): Promise<StartupContext> {
  return invokeValidated('get_startup_context', StartupContextSchema);
}

export async function submitPickerResult(paths: string[], cancelled: boolean): Promise<void> {
  await invokeValidated('submit_picker_result', z.null().or(z.undefined()), {
    paths,
    cancelled,
  });
}

export async function getPickerPlaces(): Promise<PlacesSummary> {
  return invokeValidated('get_places_and_drives', PlacesSummarySchema);
}

export async function mountPickerDrive(target: string): Promise<string> {
  return invokeValidated('mount_drive', z.string(), { target });
}

export async function listPickerDirectory(
  path: string,
  showHidden: boolean,
): Promise<DirectoryListing> {
  return invokeValidated('list_directory', DirectoryListingSchema, {
    path,
    showHidden,
  });
}

export async function createPickerFolder(parent: string, name: string): Promise<FileEntry> {
  return invokeValidated('create_folder', FileEntrySchema, { parent, name });
}

export async function resolvePickerPath(
  path: string,
  baseDir?: string,
): Promise<ResolvedPathTarget> {
  return invokeValidated('resolve_path_target', ResolvedPathTargetSchema, {
    path,
    baseDir: baseDir ?? null,
  });
}

export async function searchPickerDirectory(
  root: string,
  query: string,
  showHidden: boolean,
  maxResults = 150,
): Promise<FileEntry[]> {
  return invokeValidated('search_directory', z.array(FileEntrySchema), {
    root,
    query,
    showHidden,
    maxResults,
  });
}
