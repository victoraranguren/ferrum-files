import { z } from 'zod';
import { invokeValidated } from '@/core/ipc/invoke';
import {
  ChildWeightSchema,
  FolderAnalysisSchema,
  HeavyFileSchema,
  type ChildWeight,
  type FileCategory,
  type FolderAnalysis,
  type HeavyFile,
} from '@/shared/types/file-system';

export async function analyzeFolder(path: string): Promise<FolderAnalysis> {
  return invokeValidated('analyze_folder', FolderAnalysisSchema, { path });
}

export async function listFolderCategoryFiles(
  path: string,
  category: FileCategory,
  limit = 150,
): Promise<HeavyFile[]> {
  return invokeValidated('list_folder_category_files', z.array(HeavyFileSchema), {
    path,
    category,
    limit,
  });
}

export async function computeDirectorySizes(
  path: string,
  showHidden: boolean,
): Promise<ChildWeight[]> {
  return invokeValidated('compute_directory_sizes', z.array(ChildWeightSchema), {
    path,
    showHidden,
  });
}
