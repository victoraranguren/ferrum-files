import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Clock,
  FolderOpen,
  HardDrive,
  Loader2,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import type { FileCategory, FolderAnalysis, HeavyFile } from '@/shared/types/file-system';
import { CATEGORY_META, formatBytes, formatDateShort, parentDirectoryOf } from '@/shared/lib/format';
import { ModalDialog } from '@/shared/components/modal-dialog';
import { FileIcon } from '@/shared/components/file-icon';
import { TriStateCheckbox } from '@/shared/components/tri-state-checkbox';
import { getGroupSelectionState, toggleGroupSelection } from '@/shared/lib/bulk-selection';
import {
  analyzeFolder,
  listFolderCategoryFiles,
} from '@/features/folder-properties/services/analyzer-ipc';
import { WeightDonutChart } from '@/features/folder-properties/components/weight-donut-chart';
import { CategoryBreakdownList } from '@/features/folder-properties/components/category-breakdown-list';
import { HeaviestItemsList } from '@/features/folder-properties/components/heaviest-items-list';

interface FolderPropertiesProps {
  targetPath: string | null;
  presentation: 'panel' | 'modal';
  refreshToken: number;
  onClose: () => void;
  onChangeTarget: (path: string) => void;
  onNavigateToFolder: (path: string) => void;
  onOpenFile: (path: string) => void;
  onRequestTrash: (paths: string[], labels: string[], estimatedBytes: number) => void;
}

export function FolderProperties({
  targetPath,
  presentation,
  refreshToken,
  onClose,
  onChangeTarget,
  onNavigateToFolder,
  onOpenFile,
  onRequestTrash,
}: FolderPropertiesProps) {
  const [analysis, setAnalysis] = useState<FolderAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [activeCategory, setActiveCategory] = useState<FileCategory | null>(null);
  const [categoryFiles, setCategoryFiles] = useState<HeavyFile[]>([]);
  const [loadingCategory, setLoadingCategory] = useState(false);
  const [selectedCategoryPaths, setSelectedCategoryPaths] = useState<Set<string>>(new Set());

  const [listMode, setListMode] = useState<'files' | 'children'>('files');

  const runAnalysis = useCallback(async (path: string) => {
    setLoading(true);
    setError(null);
    setActiveCategory(null);
    setCategoryFiles([]);
    setSelectedCategoryPaths(new Set());
    try {
      const result = await analyzeFolder(path);
      setAnalysis(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo analizar la carpeta');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!targetPath) {
      setAnalysis(null);
      return;
    }
    void runAnalysis(targetPath);
  }, [targetPath, refreshToken, runAnalysis]);

  const handleSelectCategory = useCallback(
    async (category: FileCategory | null) => {
      setActiveCategory(category);
      setSelectedCategoryPaths(new Set());
      if (!category || !targetPath) {
        setCategoryFiles([]);
        return;
      }
      setLoadingCategory(true);
      try {
        const files = await listFolderCategoryFiles(targetPath, category, 120);
        setCategoryFiles(files);
      } catch {
        setCategoryFiles([]);
      } finally {
        setLoadingCategory(false);
      }
    },
    [targetPath],
  );

  const allCategoryPaths = useMemo(() => categoryFiles.map((f) => f.path), [categoryFiles]);
  const totalCategoryBytes = useMemo(
    () => categoryFiles.reduce((acc, f) => acc + f.bytes, 0),
    [categoryFiles],
  );
  const selectedCategorySummary = useMemo(() => {
    const matched = categoryFiles.filter((f) => selectedCategoryPaths.has(f.path));
    return {
      paths: matched.map((f) => f.path),
      labels: matched.map((f) => `${f.name} (${formatBytes(f.bytes)})`),
      bytes: matched.reduce((acc, f) => acc + f.bytes, 0),
    };
  }, [categoryFiles, selectedCategoryPaths]);

  const toggleCategoryFile = (path: string) => {
    setSelectedCategoryPaths((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  };

  const bodyContent = !targetPath ? null : loading && !analysis ? (
    <div className="flex flex-col items-center justify-center gap-3 py-14">
      <Loader2 className="h-6 w-6 animate-spin" style={{ color: 'var(--accent)' }} />
      <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
        Escaneando en paralelo con Rust...
      </p>
      <p className="max-w-xs truncate font-mono text-2xs" style={{ color: 'var(--text-muted)' }}>
        {targetPath}
      </p>
    </div>
  ) : error ? (
    <div
      className="rounded-lg border p-4 text-xs"
      style={{
        borderColor: 'var(--danger)',
        backgroundColor: 'var(--surface-card)',
        color: 'var(--text-primary)',
      }}
    >
      {error}
    </div>
  ) : analysis ? (
    <div className="space-y-5">
      {/* Quick metrics grid */}
      <div className="grid grid-cols-3 gap-2">
        <div
          className="rounded-lg border px-3 py-2.5"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--surface-card)' }}
        >
          <div className="flex items-center gap-1.5 text-2xs" style={{ color: 'var(--text-muted)' }}>
            <HardDrive className="h-3.5 w-3.5" aria-hidden="true" />
            Peso total
          </div>
          <p className="tabular-nums mt-1 text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
            {formatBytes(analysis.totalBytes)}
          </p>
        </div>

        <div
          className="rounded-lg border px-3 py-2.5"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--surface-card)' }}
        >
          <div className="text-2xs" style={{ color: 'var(--text-muted)' }}>
            Contenido
          </div>
          <p className="tabular-nums mt-1 text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
            {analysis.totalFiles.toLocaleString('es')} arch.
          </p>
          <p className="tabular-nums text-2xs" style={{ color: 'var(--text-muted)' }}>
            {analysis.totalDirs.toLocaleString('es')} carpetas
          </p>
        </div>

        <div
          className="rounded-lg border px-3 py-2.5"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--surface-card)' }}
        >
          <div className="flex items-center gap-1.5 text-2xs" style={{ color: 'var(--text-muted)' }}>
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            Escaneo Rust
          </div>
          <p className="tabular-nums mt-1 text-sm font-bold" style={{ color: 'var(--success)' }}>
            {analysis.scanDurationMs} ms
          </p>
          <p className="truncate text-2xs" style={{ color: 'var(--text-muted)' }}>
            Mod. {formatDateShort(analysis.modifiedMs)}
          </p>
        </div>
      </div>

      {/* Interactive Donut + Stacked Bar */}
      <div
        className="rounded-xl border p-4"
        style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--surface-card)' }}
      >
        <WeightDonutChart
          totalBytes={analysis.totalBytes}
          totalFiles={analysis.totalFiles}
          categories={analysis.categories}
          activeCategory={activeCategory}
          onSelectCategory={(cat) => void handleSelectCategory(cat)}
        />
      </div>

      {/* Category drill-down OR Category list */}
      {activeCategory ? (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setActiveCategory(null)}
              className="ferrum-btn ferrum-hoverable inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium"
              style={{
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
                backgroundColor: 'var(--surface-card)',
              }}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Volver a categorías
            </button>
            <span className="flex items-center gap-1.5 text-xs font-semibold">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: CATEGORY_META[activeCategory].color }}
              />
              {CATEGORY_META[activeCategory].label}
            </span>
          </div>

          {loadingCategory ? (
            <div className="flex items-center justify-center gap-2 py-8 text-xs" style={{ color: 'var(--text-muted)' }}>
              <Loader2 className="h-4 w-4 animate-spin" />
              Buscando archivos de {CATEGORY_META[activeCategory].label}...
            </div>
          ) : categoryFiles.length === 0 ? (
            <p className="py-4 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
              Sin archivos en esta categoría.
            </p>
          ) : (
            <div className="space-y-2">
              <div
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--surface-card)',
                }}
              >
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs">
                  <TriStateCheckbox
                    state={getGroupSelectionState(selectedCategoryPaths, allCategoryPaths)}
                    onChange={() =>
                      setSelectedCategoryPaths((prev) =>
                        toggleGroupSelection(prev, allCategoryPaths),
                      )
                    }
                    ariaLabel={`Seleccionar todos en ${CATEGORY_META[activeCategory].label}`}
                  />
                  <span style={{ color: 'var(--text-primary)' }}>
                    Seleccionar todos en {CATEGORY_META[activeCategory].label}
                  </span>
                  <span className="tabular-nums text-2xs" style={{ color: 'var(--text-muted)' }}>
                    ({categoryFiles.length} · {formatBytes(totalCategoryBytes)})
                  </span>
                </label>

                {selectedCategorySummary.paths.length > 0 ? (
                  <button
                    type="button"
                    onClick={() =>
                      onRequestTrash(
                        selectedCategorySummary.paths,
                        selectedCategorySummary.labels,
                        selectedCategorySummary.bytes,
                      )
                    }
                    className="ferrum-btn inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-2xs font-semibold text-white"
                    style={{ backgroundColor: 'var(--danger)' }}
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                    Mover {selectedCategorySummary.paths.length} a papelera (
                    {formatBytes(selectedCategorySummary.bytes)})
                  </button>
                ) : null}
              </div>

              <div className="space-y-1.5">
                {categoryFiles.map((file) => {
                  const checked = selectedCategoryPaths.has(file.path);
                  return (
                    <div
                      key={file.path}
                      className="flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2"
                      style={{
                        borderColor: checked ? 'var(--accent)' : 'var(--border-subtle)',
                        backgroundColor: checked ? 'var(--surface-selected)' : 'var(--surface-card)',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCategoryFile(file.path)}
                        aria-label={`Seleccionar ${file.name}`}
                        className="shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <FileIcon isDir={false} category={file.category} className="h-3.5 w-3.5 shrink-0" />
                          <span
                            className="truncate text-xs font-medium"
                            style={{ color: 'var(--text-primary)' }}
                            title={file.path}
                          >
                            {file.name}
                          </span>
                        </div>
                        <p
                          className="mt-0.5 truncate font-mono text-2xs"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          {file.relativePath}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <span className="tabular-nums mr-1 text-xs font-semibold">
                          {formatBytes(file.bytes)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onNavigateToFolder(parentDirectoryOf(file.path))}
                          title="Ir a la carpeta"
                          aria-label={`Ir a carpeta de ${file.name}`}
                          className="ferrum-btn ferrum-hoverable inline-flex h-7 w-7 items-center justify-center rounded-md"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRequestTrash([file.path], [file.name], file.bytes)}
                          title="Enviar a la papelera"
                          aria-label={`Mover ${file.name} a la papelera`}
                          className="ferrum-btn ferrum-hoverable inline-flex h-7 w-7 items-center justify-center rounded-md"
                          style={{ color: 'var(--danger)' }}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      ) : (
        <>
          <section className="space-y-2">
            <h2 className="text-xs font-semibold tracking-wide" style={{ color: 'var(--text-secondary)' }}>
              Peso por tipo de archivo
            </h2>
            <CategoryBreakdownList
              categories={analysis.categories}
              activeCategory={activeCategory}
              onSelectCategory={(cat) => void handleSelectCategory(cat)}
            />
          </section>

          <section className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-semibold tracking-wide" style={{ color: 'var(--text-secondary)' }}>
                Qué ocupa más espacio aquí
              </h2>
              <div
                className="inline-flex rounded-lg border p-0.5"
                style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--surface-card)' }}
              >
                <button
                  type="button"
                  onClick={() => setListMode('files')}
                  aria-pressed={listMode === 'files'}
                  className="ferrum-btn rounded-md px-2.5 py-1 text-2xs font-medium"
                >
                  Top archivos
                </button>
                <button
                  type="button"
                  onClick={() => setListMode('children')}
                  aria-pressed={listMode === 'children'}
                  className="ferrum-btn rounded-md px-2.5 py-1 text-2xs font-medium"
                >
                  Subcarpetas
                </button>
              </div>
            </div>

            <HeaviestItemsList
              mode={listMode}
              heaviestFiles={analysis.heaviestFiles}
              directChildren={analysis.directChildren}
              totalBytes={analysis.totalBytes}
              onNavigate={onNavigateToFolder}
              onOpenFile={onOpenFile}
              onInspectFolder={onChangeTarget}
              onRequestTrash={onRequestTrash}
            />
          </section>

          {analysis.permissionErrors > 0 ? (
            <p className="text-2xs" style={{ color: 'var(--text-muted)' }}>
              Se omitieron {analysis.permissionErrors} rutas sin permisos de lectura.
            </p>
          ) : null}
        </>
      )}
    </div>
  ) : null;

  if (presentation === 'modal') {
    return (
      <ModalDialog
        open={Boolean(targetPath)}
        onClose={onClose}
        title={analysis ? `Propiedades: ${analysis.name}` : 'Propiedades y distribución de espacio'}
        subtitle={targetPath ?? undefined}
        widthClass="w-[min(94vw,760px)]"
        footer={
          <div className="flex w-full items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => targetPath && void runAnalysis(targetPath)}
              disabled={loading}
              className="ferrum-btn ferrum-hoverable inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium"
              style={{
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
                backgroundColor: 'var(--surface-panel)',
              }}
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              Recalcular
            </button>
            <button
              type="button"
              onClick={onClose}
              className="ferrum-btn rounded-lg px-4 py-1.5 text-xs font-semibold text-white"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              Listo
            </button>
          </div>
        }
      >
        {bodyContent}
      </ModalDialog>
    );
  }

  // Right-docked Inspector Panel mode
  if (!targetPath) return null;

  return (
    <aside
      aria-label="Inspector de propiedades y peso"
      className="flex h-full w-[380px] shrink-0 flex-col border-l"
      style={{
        borderColor: 'var(--border-subtle)',
        backgroundColor: 'var(--surface-panel)',
      }}
    >
      <header
        className="flex items-center justify-between gap-2 border-b px-4 py-3"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="min-w-0">
          <h2 className="truncate text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
            {analysis ? analysis.name : 'Inspector de peso'}
          </h2>
          <p
            className="truncate font-mono text-2xs"
            style={{ color: 'var(--text-muted)' }}
            title={targetPath}
            data-selectable="true"
          >
            {targetPath}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => void runAnalysis(targetPath)}
            disabled={loading}
            title="Recalcular peso"
            aria-label="Recalcular peso"
            className="ferrum-btn ferrum-hoverable inline-flex h-7 w-7 items-center justify-center rounded-md"
            style={{ color: 'var(--text-secondary)' }}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onClose}
            title="Cerrar panel de inspector"
            aria-label="Cerrar panel de inspector"
            className="ferrum-btn ferrum-hoverable inline-flex h-7 w-7 items-center justify-center rounded-md"
            style={{ color: 'var(--text-secondary)' }}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="ferrum-scroll min-h-0 flex-1 overflow-y-auto p-4">{bodyContent}</div>
    </aside>
  );
}
