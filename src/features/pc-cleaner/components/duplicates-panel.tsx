import { useMemo, useState } from 'react';
import { FolderOpen, Loader2, Play, Sparkles, Trash2 } from 'lucide-react';
import type { DuplicateScanReport } from '@/features/pc-cleaner/types/cleaner';
import { FileIcon } from '@/shared/components/file-icon';
import { formatBytes, formatDateShort, parentDirectoryOf } from '@/shared/lib/format';

interface DuplicatesPanelProps {
  rootPath: string;
  report: DuplicateScanReport | null;
  loading: boolean;
  onScan: () => void;
  onNavigateToFolder: (path: string) => void;
  onRequestTrash: (paths: string[], labels: string[], estimatedBytes: number) => void;
}

export function DuplicatesPanel({
  rootPath,
  report,
  loading,
  onScan,
  onNavigateToFolder,
  onRequestTrash,
}: DuplicatesPanelProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const toggleFile = (path: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  };

  const selectAllCopiesKeepOne = () => {
    if (!report) return;
    const next = new Set<string>();
    for (const group of report.groups) {
      // Keep the first copy (shortest/oldest sorted path) and select every redundant copy
      group.files.slice(1).forEach((f) => next.add(f.path));
    }
    setSelected(next);
  };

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
            setSelected(new Set());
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
                    <div className="flex items-center gap-2">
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
