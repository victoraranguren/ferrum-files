import { useEffect } from 'react';
import { CopyCheck, FolderCode, HardDrive, Loader2, Sparkles } from 'lucide-react';
import type { DriveInfo, PlaceItem } from '@/shared/types/file-system';
import {
  initScanRoot,
  loadCaches,
  runDevScan,
  runDupScan,
  runLargeScan,
  setActiveTab,
  setMinSizeMb,
  setScanRoot,
  setSelectedCachePaths,
  setSelectedDevPaths,
  setSelectedDupPaths,
  setSelectedLargePaths,
  syncCleanerRefreshToken,
  useCleanerStore,
  type CleanerTab,
} from '@/features/pc-cleaner/hooks/use-cleaner-store';
import { FolderSelector } from '@/features/pc-cleaner/components/folder-selector';
import { CleanerOverview } from '@/features/pc-cleaner/components/cleaner-overview';
import { DevBloatPanel } from '@/features/pc-cleaner/components/dev-bloat-panel';
import { LargeFilesPanel } from '@/features/pc-cleaner/components/large-files-panel';
import { DuplicatesPanel } from '@/features/pc-cleaner/components/duplicates-panel';

interface PcCleanerProps {
  defaultRootPath: string;
  places: PlaceItem[];
  drives: DriveInfo[];
  refreshToken: number;
  onNavigateToFolder: (path: string) => void;
  onInspectFolder: (path: string) => void;
  onOpenFile: (path: string) => void;
  onRequestTrash: (paths: string[], labels: string[], estimatedBytes: number) => void;
}

export function PcCleaner({
  defaultRootPath,
  places,
  drives,
  refreshToken,
  onNavigateToFolder,
  onInspectFolder,
  onOpenFile,
  onRequestTrash,
}: PcCleanerProps) {
  const {
    activeTab,
    scanRoot,
    minSizeMb,
    error,
    cachesReport,
    loadingCaches,
    devReport,
    loadingDev,
    largeReport,
    loadingLarge,
    dupReport,
    loadingDup,
    selectedCachePaths,
    selectedDevPaths,
    selectedLargePaths,
    selectedDupPaths,
  } = useCleanerStore();

  useEffect(() => {
    initScanRoot(defaultRootPath);
  }, [defaultRootPath]);

  // Only load caches once on first visit or when refreshToken genuinely advances
  useEffect(() => {
    syncCleanerRefreshToken(refreshToken);
  }, [refreshToken]);

  const effectiveRoot = scanRoot || defaultRootPath;

  const tabs: Array<{
    id: CleanerTab;
    label: string;
    icon: typeof Sparkles;
    running: boolean;
  }> = [
    { id: 'caches', label: 'Cachés y Papelera', icon: Sparkles, running: loadingCaches },
    { id: 'dev-bloat', label: 'Dev Bloat', icon: FolderCode, running: loadingDev },
    { id: 'large-files', label: 'Archivos Grandes', icon: HardDrive, running: loadingLarge },
    { id: 'duplicates', label: 'Duplicados BLAKE3', icon: CopyCheck, running: loadingDup },
  ];

  return (
    <div className="ferrum-scroll flex h-full flex-col overflow-y-auto px-6 py-5">
      <div className="mx-auto w-full max-w-5xl space-y-5">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-lg font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              Limpiador Inteligente del PC
            </h1>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
              Libera espacio sin riesgo enviando primero a la papelera. Los escaneos siguen activos aunque cambies de pestaña.
            </p>
          </div>

          <FolderSelector
            value={effectiveRoot}
            places={places}
            drives={drives}
            onChange={setScanRoot}
          />
        </header>

        <nav
          aria-label="Herramientas de limpieza"
          className="flex flex-wrap gap-1.5 border-b pb-3"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveTab(tab.id)}
                className="ferrum-btn ferrum-hoverable inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium"
                style={{
                  borderColor: active ? 'var(--accent)' : 'var(--border-subtle)',
                  backgroundColor: active ? 'var(--surface-selected)' : 'var(--surface-card)',
                  color: active ? 'var(--accent-text)' : 'var(--text-primary)',
                }}
              >
                {tab.running ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {tab.label}
              </button>
            );
          })}
        </nav>

        {error ? (
          <div
            role="alert"
            className="rounded-lg border px-3.5 py-2.5 text-xs"
            style={{
              borderColor: 'var(--danger)',
              backgroundColor: 'var(--surface-card)',
              color: 'var(--text-primary)',
            }}
          >
            {error}
          </div>
        ) : null}

        {activeTab === 'caches' ? (
          <CleanerOverview
            report={cachesReport}
            loading={loadingCaches}
            selected={selectedCachePaths}
            onChangeSelected={setSelectedCachePaths}
            onRefresh={() => void loadCaches(true)}
            onNavigateToFolder={onNavigateToFolder}
            onInspectFolder={onInspectFolder}
            onRequestTrash={onRequestTrash}
          />
        ) : null}

        {activeTab === 'dev-bloat' ? (
          <DevBloatPanel
            rootPath={effectiveRoot}
            report={devReport}
            loading={loadingDev}
            selected={selectedDevPaths}
            onChangeSelected={setSelectedDevPaths}
            onScan={() => void runDevScan(defaultRootPath)}
            onNavigateToFolder={onNavigateToFolder}
            onRequestTrash={onRequestTrash}
          />
        ) : null}

        {activeTab === 'large-files' ? (
          <LargeFilesPanel
            rootPath={effectiveRoot}
            minSizeMb={minSizeMb}
            onChangeMinSizeMb={setMinSizeMb}
            report={largeReport}
            loading={loadingLarge}
            selected={selectedLargePaths}
            onChangeSelected={setSelectedLargePaths}
            onScan={() => void runLargeScan(defaultRootPath)}
            onNavigateToFolder={onNavigateToFolder}
            onOpenFile={onOpenFile}
            onRequestTrash={onRequestTrash}
          />
        ) : null}

        {activeTab === 'duplicates' ? (
          <DuplicatesPanel
            rootPath={effectiveRoot}
            report={dupReport}
            loading={loadingDup}
            selected={selectedDupPaths}
            onChangeSelected={setSelectedDupPaths}
            onScan={() => void runDupScan(defaultRootPath)}
            onNavigateToFolder={onNavigateToFolder}
            onRequestTrash={onRequestTrash}
          />
        ) : null}
      </div>
    </div>
  );
}
