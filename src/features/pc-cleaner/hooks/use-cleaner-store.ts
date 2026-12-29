import { useSyncExternalStore } from 'react';
import {
  getSystemCaches,
  scanDevBloat,
  scanDuplicates,
  scanLargeFiles,
} from '@/features/pc-cleaner/services/cleaner-ipc';
import type {
  DevBloatReport,
  DuplicateScanReport,
  LargeFilesReport,
  SystemCachesReport,
} from '@/features/pc-cleaner/types/cleaner';

export type CleanerTab = 'caches' | 'dev-bloat' | 'large-files' | 'duplicates';

export interface CleanerStoreState {
  activeTab: CleanerTab;
  scanRoot: string;
  minSizeMb: number;
  error: string | null;
  lastRefreshToken: number | null;
  cachesLoadedOnce: boolean;

  cachesReport: SystemCachesReport | null;
  loadingCaches: boolean;

  devReport: DevBloatReport | null;
  loadingDev: boolean;

  largeReport: LargeFilesReport | null;
  loadingLarge: boolean;

  dupReport: DuplicateScanReport | null;
  loadingDup: boolean;

  selectedCachePaths: Set<string>;
  selectedDevPaths: Set<string>;
  selectedLargePaths: Set<string>;
  selectedDupPaths: Set<string>;
}

function createInitialState(): CleanerStoreState {
  return {
    activeTab: 'caches',
    scanRoot: '',
    minSizeMb: 100,
    error: null,
    lastRefreshToken: null,
    cachesLoadedOnce: false,

    cachesReport: null,
    loadingCaches: false,

    devReport: null,
    loadingDev: false,

    largeReport: null,
    loadingLarge: false,

    dupReport: null,
    loadingDup: false,

    selectedCachePaths: new Set(),
    selectedDevPaths: new Set(),
    selectedLargePaths: new Set(),
    selectedDupPaths: new Set(),
  };
}

let state: CleanerStoreState = createInitialState();
const listeners = new Set<() => void>();

function emit(): void {
  for (const listener of listeners) {
    listener();
  }
}

function setState(updater: (prev: CleanerStoreState) => CleanerStoreState): void {
  state = updater(state);
  emit();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): CleanerStoreState {
  return state;
}

export function isAnyCleanerScanRunning(): boolean {
  return state.loadingCaches || state.loadingDev || state.loadingLarge || state.loadingDup;
}

export function initScanRoot(defaultRootPath: string): void {
  if (!state.scanRoot && defaultRootPath) {
    setState((prev) => ({ ...prev, scanRoot: defaultRootPath }));
  }
}

export function setActiveTab(activeTab: CleanerTab): void {
  if (state.activeTab === activeTab) return;
  setState((prev) => ({ ...prev, activeTab }));
}

export function openCleanerForFolder(folderPath: string): void {
  const nextTab: CleanerTab = state.activeTab === 'caches' ? 'dev-bloat' : state.activeTab;
  setState((prev) => ({
    ...prev,
    scanRoot: folderPath || prev.scanRoot,
    activeTab: nextTab,
  }));
}

export function setScanRoot(scanRoot: string): void {
  if (state.scanRoot === scanRoot) return;
  setState((prev) => ({ ...prev, scanRoot }));
}

export function setMinSizeMb(minSizeMb: number): void {
  if (state.minSizeMb === minSizeMb) return;
  setState((prev) => ({ ...prev, minSizeMb }));
}

export function setSelectedCachePaths(next: Set<string>): void {
  setState((prev) => ({ ...prev, selectedCachePaths: next }));
}

export function setSelectedDevPaths(next: Set<string>): void {
  setState((prev) => ({ ...prev, selectedDevPaths: next }));
}

export function setSelectedLargePaths(next: Set<string>): void {
  setState((prev) => ({ ...prev, selectedLargePaths: next }));
}

export function setSelectedDupPaths(next: Set<string>): void {
  setState((prev) => ({ ...prev, selectedDupPaths: next }));
}

export async function loadCaches(force = false): Promise<void> {
  if (state.loadingCaches) return;
  if (!force && state.cachesLoadedOnce) return;

  setState((prev) => ({
    ...prev,
    loadingCaches: true,
    error: null,
    selectedCachePaths: force ? new Set() : prev.selectedCachePaths,
  }));

  try {
    const data = await getSystemCaches();
    setState((prev) => ({
      ...prev,
      cachesReport: data,
      cachesLoadedOnce: true,
      loadingCaches: false,
    }));
  } catch (err) {
    setState((prev) => ({
      ...prev,
      loadingCaches: false,
      error: err instanceof Error ? err.message : 'Error midiendo cachés',
    }));
  }
}

export function syncCleanerRefreshToken(refreshToken: number): void {
  if (state.lastRefreshToken === null) {
    state = { ...state, lastRefreshToken: refreshToken };
    void loadCaches(false);
    return;
  }
  if (state.lastRefreshToken !== refreshToken) {
    state = { ...state, lastRefreshToken: refreshToken };
    void loadCaches(true);
  }
}

export async function runDevScan(fallbackRoot: string): Promise<void> {
  if (state.loadingDev) return;
  const targetRoot = state.scanRoot || fallbackRoot;

  setState((prev) => ({
    ...prev,
    loadingDev: true,
    error: null,
    selectedDevPaths: new Set(),
  }));

  try {
    const data = await scanDevBloat(targetRoot);
    setState((prev) => ({
      ...prev,
      devReport: data,
      loadingDev: false,
    }));
  } catch (err) {
    setState((prev) => ({
      ...prev,
      loadingDev: false,
      error: err instanceof Error ? err.message : 'Error escaneando Dev Bloat',
    }));
  }
}

export async function runLargeScan(fallbackRoot: string): Promise<void> {
  if (state.loadingLarge) return;
  const targetRoot = state.scanRoot || fallbackRoot;
  const threshold = state.minSizeMb;

  setState((prev) => ({
    ...prev,
    loadingLarge: true,
    error: null,
    selectedLargePaths: new Set(),
  }));

  try {
    const data = await scanLargeFiles(targetRoot, threshold, 150);
    setState((prev) => ({
      ...prev,
      largeReport: data,
      loadingLarge: false,
    }));
  } catch (err) {
    setState((prev) => ({
      ...prev,
      loadingLarge: false,
      error: err instanceof Error ? err.message : 'Error buscando archivos grandes',
    }));
  }
}

export async function runDupScan(fallbackRoot: string): Promise<void> {
  if (state.loadingDup) return;
  const targetRoot = state.scanRoot || fallbackRoot;

  setState((prev) => ({
    ...prev,
    loadingDup: true,
    error: null,
    selectedDupPaths: new Set(),
  }));

  try {
    const data = await scanDuplicates(targetRoot, 1024 * 1024);
    setState((prev) => ({
      ...prev,
      dupReport: data,
      loadingDup: false,
    }));
  } catch (err) {
    setState((prev) => ({
      ...prev,
      loadingDup: false,
      error: err instanceof Error ? err.message : 'Error buscando duplicados',
    }));
  }
}

export function resetCleanerStoreForTests(): void {
  state = createInitialState();
  emit();
}

export function useCleanerStore(): CleanerStoreState {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export function useCleanerRunning(): boolean {
  return useSyncExternalStore(
    subscribe,
    isAnyCleanerScanRunning,
    isAnyCleanerScanRunning,
  );
}
