import { useMemo } from 'react';
import { FolderOpen, Loader2, Play, Sparkles, Trash2 } from 'lucide-react';
import type { DuplicateScanReport } from '@/features/pc-cleaner/types/cleaner';
import type { FileCategory } from '@/shared/types/file-system';
import { FileIcon } from '@/shared/components/file-icon';
import { TriStateCheckbox } from '@/shared/components/tri-state-checkbox';
import { getGroupSelectionState, toggleGroupSelection } from '@/shared/lib/bulk-selection';
import { CATEGORY_META, formatBytes, formatDateShort, parentDirectoryOf } from '@/shared/lib/format';

interface DuplicatesPanelProps {
  rootPath: string;
  report: DuplicateScanReport | null;
  loading: boolean;
  selected: ReadonlySet<string>;
  onChangeSelected: (next: Set<string>) => void;
  onScan: () => void;
  onNavigateToFolder: (path: string) => void;
  onRequestTrash: (paths: string[], labels: string[], estimatedBytes: number) => void;
}

export function DuplicatesPanel({
  rootPath,
  report,
  loading,
  selected,
  onChangeSelected,
  onScan,
  onNavigateToFolder,
  onRequestTrash,
}: DuplicatesPanelProps) {

  const toggleFile = (path: string) => {
    const next = new Set(selected);
    if (next.has(path)) next.delete(path);
    else next.add(path);
    onChangeSelected(next);
  };

  const selectAllCopiesKeepOne = () => {
    if (!report) return;
    const next = new Set<string>();
    for (const group of report.groups) {
      // Keep the first copy (shortest/oldest sorted path) and select every redundant copy
      group.files.slice(1).forEach((f) => next.add(f.path));
    }
    onChangeSelected(next);
  };

  const categoryGroups = useMemo(() => {
    if (!report) return [];
    const map = new Map<FileCategory, { category: FileCategory; copyPaths: string[]; bytes: number }>();
    for (const group of report.groups) {
      const copies = group.files.slice(1).map((f) => f.path);
      if (copies.length === 0) continue;
      const existing = map.get(group.category);
      if (existing) {
        existing.copyPaths.push(...copies);
        existing.bytes += group.reclaimableBytes;
      } else {
        map.set(group.category, {
          category: group.category,
          copyPaths: copies,
          bytes: group.reclaimableBytes,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.bytes - a.bytes);
  }, [report]);

  const selectedSummary = useMemo(() => {
    if (!report) return { paths: [] as string[], labels: [] as string[], bytes: 0 };
    const paths: string[] = [];
    const labels: string[] = [];
    let bytes = 0;
    for (const group of report.groups) {
      for (const file of group.files) {
        if (selected.has(file.path)) {
          paths.push(file.path);
          labels.push(`${file.name} (${formatBytes(group.fileSize)})`);
          bytes += group.fileSize;
        }
      }
    }
    return { paths, labels, bytes };
  }, [report, selected]);

  return (
    <div className="space-y-4">
      <div
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4"
        style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--surface-card)' }}
      >
        <div>
          <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            Detector de duplicados reales con BLAKE3
          </h2>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
            Compara por tamaño exacto, hash parcial y hash criptográfico completo en paralelo (archivos desde 1 MB) para cero falsos positivos.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            onChangeSelected(new Set());
            onScan();
          }}
          disabled={loading}
          className="ferrum-btn inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white"
          style={{ backgroundColor: 'var(--accent)' }}
        >
          {loading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {loading ? 'Calculando hashes...' : `Buscar en ${rootPath}`}
        </button>
      </div>

      {report ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
              <span>
                Grupos idénticos:{' '}
                <strong className="tabular-nums" style={{ color: 'var(--text-primary)' }}>
                  {report.totalGroups}
                </strong>
              </span>
              <span>·</span>
              <span>
                Espacio duplicado:{' '}
                <strong className="tabular-nums" style={{ color: 'var(--warning)' }}>
                  {formatBytes(report.reclaimableBytes)}
                </strong>
              </span>
              <span>·</span>
              <span className="tabular-nums">{report.scanDurationMs} ms</span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {report.groups.length > 0 ? (
                <button
                  type="button"
                  onClick={selectAllCopiesKeepOne}
                  className="ferrum-btn ferrum-hoverable inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium"
                  style={{
                    borderColor: 'var(--border-strong)',
                    backgroundColor: 'var(--surface-card)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--accent-text)' }} aria-hidden="true" />
                  Mantener 1 y seleccionar copias
                </button>
              ) : null}
              {selectedSummary.paths.length > 0 ? (
                <button
                  type="button"
                  onClick={() =>
                    onRequestTrash(
                      selectedSummary.paths,
                      selectedSummary.labels,
                      selectedSummary.bytes,
                    )
                  }
                  className="ferrum-btn inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white"
                  style={{ backgroundColor: 'var(--danger)' }}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Enviar {selectedSummary.paths.length} a papelera ({formatBytes(selectedSummary.bytes)})
                </button>
              ) : null}
            </div>
          </div>

          {categoryGroups.length > 0 ? (
            <div
              className="flex flex-wrap items-center gap-2 rounded-xl border px-3.5 py-2.5"
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--surface-panel)' }}
            >
              <span className="mr-1 text-2xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                Seleccionar copias por categoría (conservando 1 original):
              </span>
              {categoryGroups.map((group) => {
                const state = getGroupSelectionState(selected, group.copyPaths);
                const meta = CATEGORY_META[group.category];
                return (
                  <label
                    key={group.category}
                    className="ferrum-hoverable inline-flex cursor-pointer items-center gap-2 rounded-md border px-2.5 py-1 text-2xs"
                    style={{
                      borderColor: state !== 'none' ? 'var(--accent)' : 'var(--border-subtle)',
                      backgroundColor:
                        state !== 'none' ? 'var(--surface-selected)' : 'var(--surface-card)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <TriStateCheckbox
                      state={state}
                      onChange={() =>
                        onChangeSelected(toggleGroupSelection(selected, group.copyPaths))
                      }
                      ariaLabel={`Seleccionar copias duplicadas de ${meta.label}`}
                    />
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: meta.color }}
                      aria-hidden="true"
                    />
                    <span className="font-medium">{meta.shortLabel}</span>
                    <span className="tabular-nums" style={{ color: 'var(--text-muted)' }}>
                      {group.copyPaths.length} · {formatBytes(group.bytes)}
                    </span>
                  </label>
                );
              })}
            </div>
          ) : null}

          {report.groups.length === 0 ? (
            <p className="py-10 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
              Excelente: no se encontraron archivos duplicados mayores a 1 MB en {report.rootPath}.
            </p>
          ) : (
            <div className="space-y-3">
              {report.groups.map((group) => (
                <div
                  key={group.hash}
                  className="overflow-hidden rounded-xl border"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: 'var(--surface-card)',
                  }}
                >
                  <div
                    className="flex items-center justify-between gap-3 border-b px-3.5 py-2.5 text-xs"
                    style={{
                      borderColor: 'var(--border-subtle)',
                      backgroundColor: 'var(--surface-panel)',
                    }}
                  >
                    <div className="flex items-center gap-2.5">
                      <TriStateCheckbox
                        state={getGroupSelectionState(
                          selected,
                          group.files.slice(1).map((f) => f.path),
                        )}
                        onChange={() =>
                          onChangeSelected(
                            toggleGroupSelection(
                              selected,
                              group.files.slice(1).map((f) => f.path),
                            ),
                          )
                        }
                        ariaLabel={`Seleccionar copias redundantes del grupo ${group.hash}`}
                      />
                      <FileIcon isDir={false} category={group.category} className="h-4 w-4 shrink-0" />
                      <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {group.files.length} copias idénticas · {formatBytes(group.fileSize)} c/u
                      </span>
                      <span className="font-mono text-2xs" style={{ color: 'var(--text-muted)' }}>
                        #{group.hash}
                      </span>
                    </div>
                    <span className="tabular-nums text-xs font-semibold" style={{ color: 'var(--warning)' }}>
                      Recuperable: {formatBytes(group.reclaimableBytes)}
                    </span>
                  </div>

                  <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                    {group.files.map((file, idx) => {
                      const checked = selected.has(file.path);
                      return (
                        <div
                          key={file.path}
                          className="flex items-center justify-between gap-3 px-3.5 py-2 text-xs"
                          style={{
                            backgroundColor: checked ? 'var(--surface-selected)' : 'transparent',
                          }}
                        >
                          <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleFile(file.path)}
                            />
                            <div className="min-w-0">
                              <p className="truncate font-medium" style={{ color: 'var(--text-primary)' }}>
                                {file.name}
                                {idx === 0 ? (
                                  <span
                                    className="ml-2 text-2xs font-normal"
                                    style={{ color: 'var(--success)' }}
                                  >
                                    (Original sugerido)
                                  </span>
                                ) : null}
                              </p>
                              <p
                                className="truncate font-mono text-2xs"
                                style={{ color: 'var(--text-muted)' }}
                                title={file.path}
                              >
                                {file.path}
                              </p>
                            </div>
                          </label>

                          <div className="flex shrink-0 items-center gap-2">
                            <span
                              className="hidden text-2xs sm:inline"
                              style={{ color: 'var(--text-muted)' }}
                            >
                              {formatDateShort(file.modifiedMs)}
                            </span>
                            <button
                              type="button"
                              onClick={() => onNavigateToFolder(parentDirectoryOf(file.path))}
                              title="Ir a la carpeta"
                              aria-label={`Abrir carpeta de ${file.name}`}
                              className="ferrum-btn ferrum-hoverable inline-flex h-7 w-7 items-center justify-center rounded-md"
                              style={{ color: 'var(--text-secondary)' }}
                            >
                              <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
