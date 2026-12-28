import { useCallback, useEffect, useState } from 'react';
import { CopyCheck, FolderCode, HardDrive, Sparkles } from 'lucide-react';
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
import { CleanerOverview } from '@/features/pc-cleaner/components/cleaner-overview';
import { DevBloatPanel } from '@/features/pc-cleaner/components/dev-bloat-panel';
import { LargeFilesPanel } from '@/features/pc-cleaner/components/large-files-panel';
import { DuplicatesPanel } from '@/features/pc-cleaner/components/duplicates-panel';

type CleanerTab = 'caches' | 'dev-bloat' | 'large-files' | 'duplicates';

interface PcCleanerProps {
  defaultRootPath: string;
  refreshToken: number;
  onNavigateToFolder: (path: string) => void;
  onInspectFolder: (path: string) => void;
  onOpenFile: (path: string) => void;
  onRequestTrash: (paths: string[], labels: string[], estimatedBytes: number) => void;
}

export function PcCleaner({
  defaultRootPath,
  refreshToken,
  onNavigateToFolder,
  onInspectFolder,
  onOpenFile,
  onRequestTrash,
}: PcCleanerProps) {
  const [activeTab, setActiveTab] = useState<CleanerTab>('caches');
  const [scanRoot, setScanRoot] = useState(defaultRootPath);
  const [minSizeMb, setMinSizeMb] = useState(100);
  const [error, setError] = useState<string | null>(null);

  const [cachesReport, setCachesReport] = useState<SystemCachesReport | null>(null);
  const [loadingCaches, setLoadingCaches] = useState(false);

  const [devReport, setDevReport] = useState<DevBloatReport | null>(null);
  const [loadingDev, setLoadingDev] = useState(false);

  const [largeReport, setLargeReport] = useState<LargeFilesReport | null>(null);
  const [loadingLarge, setLoadingLarge] = useState(false);

  const [dupReport, setDupReport] = useState<DuplicateScanReport | null>(null);
  const [loadingDup, setLoadingDup] = useState(false);

  useEffect(() => {
    if (!scanRoot && defaultRootPath) {
      setScanRoot(defaultRootPath);
    }
  }, [defaultRootPath, scanRoot]);

  const loadCaches = useCallback(async () => {
    setLoadingCaches(true);
    setError(null);
    try {
      const data = await getSystemCaches();
      setCachesReport(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error midiendo cachés');
    } finally {
      setLoadingCaches(false);
    }
  }, []);

  useEffect(() => {
    void loadCaches();
  }, [loadCaches, refreshToken]);

  const runDevScan = useCallback(async () => {
    setLoadingDev(true);
    setError(null);
    try {
      const data = await scanDevBloat(scanRoot || defaultRootPath);
      setDevReport(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error escaneando Dev Bloat');
    } finally {
      setLoadingDev(false);
    }
  }, [scanRoot, defaultRootPath]);

  const runLargeScan = useCallback(async () => {
    setLoadingLarge(true);
    setError(null);
    try {
      const data = await scanLargeFiles(scanRoot || defaultRootPath, minSizeMb, 150);
      setLargeReport(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error buscando archivos grandes');
    } finally {
      setLoadingLarge(false);
    }
  }, [scanRoot, defaultRootPath, minSizeMb]);

  const runDupScan = useCallback(async () => {
    setLoadingDup(true);
    setError(null);
    try {
      const data = await scanDuplicates(scanRoot || defaultRootPath, 1024 * 1024);
      setDupReport(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error buscando duplicados');
    } finally {
      setLoadingDup(false);
    }
  }, [scanRoot, defaultRootPath]);

  const tabs: Array<{ id: CleanerTab; label: string; icon: typeof Sparkles }> = [
    { id: 'caches', label: 'Cachés y Papelera', icon: Sparkles },
    { id: 'dev-bloat', label: 'Dev Bloat', icon: FolderCode },
    { id: 'large-files', label: 'Archivos Grandes', icon: HardDrive },
    { id: 'duplicates', label: 'Duplicados BLAKE3', icon: CopyCheck },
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
              Motor paralelo en Rust para liberar espacio sin riesgo. Todo pasa primero por confirmación y papelera de Linux.
            </p>
          </div>

          <label className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
            Carpeta objetivo:
            <input
              type="text"
              value={scanRoot}
              onChange={(e) => setScanRoot(e.target.value)}
              placeholder="/home/usuario"
              className="w-64 rounded-lg border px-2.5 py-1.5 font-mono text-xs"
              style={{
                borderColor: 'var(--border-strong)',
                backgroundColor: 'var(--surface-panel)',
                color: 'var(--text-primary)',
              }}
            />
          </label>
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
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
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
            onRefresh={() => void loadCaches()}
            onNavigateToFolder={onNavigateToFolder}
            onInspectFolder={onInspectFolder}
            onRequestTrash={onRequestTrash}
          />
        ) : null}

        {activeTab === 'dev-bloat' ? (
          <DevBloatPanel
            rootPath={scanRoot || defaultRootPath}
            report={devReport}
            loading={loadingDev}
            onScan={() => void runDevScan()}
            onNavigateToFolder={onNavigateToFolder}
            onRequestTrash={onRequestTrash}
          />
        ) : null}

        {activeTab === 'large-files' ? (
          <LargeFilesPanel
            rootPath={scanRoot || defaultRootPath}
            minSizeMb={minSizeMb}
            onChangeMinSizeMb={setMinSizeMb}
            report={largeReport}
            loading={loadingLarge}
            onScan={() => void runLargeScan()}
            onNavigateToFolder={onNavigateToFolder}
            onOpenFile={onOpenFile}
            onRequestTrash={onRequestTrash}
          />
        ) : null}

        {activeTab === 'duplicates' ? (
          <DuplicatesPanel
            rootPath={scanRoot || defaultRootPath}
            report={dupReport}
            loading={loadingDup}
            onScan={() => void runDupScan()}
            onNavigateToFolder={onNavigateToFolder}
            onRequestTrash={onRequestTrash}
          />
        ) : null}
      </div>
    </div>
  );
}
