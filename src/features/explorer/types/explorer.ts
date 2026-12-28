import type { ChildWeight, DirectoryListing, FileEntry } from '@/shared/types/file-system';

export type PaneViewMode = 'home' | 'directory' | 'cleaner' | 'search';
export type LayoutMode = 'details' | 'grid';
export type SortField = 'name' | 'size' | 'modified' | 'category';
export type SortDirection = 'asc' | 'desc';
export type PaneSlot = 'primary' | 'secondary';

export interface PaneState {
  mode: PaneViewMode;
  path: string;
  history: string[];
  historyIndex: number;
  listing: DirectoryListing | null;
  searchQuery: string;
  searchResults: FileEntry[];
  filterQuery: string;
  selectedPaths: string[];
  loading: boolean;
  error: string | null;
  weightMode: boolean;
  loadingWeights: boolean;
  weightsByPath: Record<string, ChildWeight>;
}

export interface ExplorerTab {
  id: string;
  title: string;
  splitEnabled: boolean;
  activeSlot: PaneSlot;
  primary: PaneState;
  secondary: PaneState;
}

export interface ClipboardState {
  operation: 'copy' | 'cut';
  paths: string[];
}

export interface ContextMenuState {
  x: number;
  y: number;
  slot: PaneSlot;
  entry: FileEntry | null;
  directoryPath: string;
}
