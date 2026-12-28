import { useMemo } from 'react';
import { ExternalLink, FolderOpen, Loader2, Play, Trash2 } from 'lucide-react';
import type { LargeFilesReport } from '@/features/pc-cleaner/types/cleaner';
import type { FileCategory } from '@/shared/types/file-system';
import { FileIcon } from '@/shared/components/file-icon';
import { TriStateCheckbox } from '@/shared/components/tri-state-checkbox';
import { getGroupSelectionState, toggleGroupSelection } from '@/shared/lib/bulk-selection';
import {
  CATEGORY_META,
  formatBytes,
  formatDaysAgo,
  parentDirectoryOf,
} from '@/shared/lib/format';

interface LargeFilesPanelProps {
  rootPath: string;
  minSizeMb: number;
  onChangeMinSizeMb: (mb: number) => void;
  report: LargeFilesReport | null;
  loading: boolean;
  selected: ReadonlySet<string>;
  onChangeSelected: (next: Set<string>) => void;
  onScan: () => void;
  onNavigateToFolder: (path: string) => void;
  onOpenFile: (path: string) => void;
  onRequestTrash: (paths: string[], labels: string[], estimatedBytes: number) => void;
}

const THRESHOLDS = [50, 100, 250, 500, 1024];

export function LargeFilesPanel({
  rootPath,
  minSizeMb,
  onChangeMinSizeMb,
  report,
  loading,
  selected,
  onChangeSelected,
  onScan,
  onNavigateToFolder,
  onOpenFile,
  onRequestTrash,
}: LargeFilesPanelProps) {

  const togglePath = (path: string) => {
    const next = new Set(selected);
    if (next.has(path)) next.delete(path);
    else next.add(path);
    onChangeSelected(next);
  };

  const allPaths = useMemo(() => report?.items.map((i) => i.path) ?? [], [report]);

  const categoryGroups = useMemo(() => {
    if (!report) return [];
    const map = new Map<FileCategory, { category: FileCategory; paths: string[]; bytes: number }>();
    for (const item of report.items) {
      const existing = map.get(item.category);
      if (existing) {
        existing.paths.push(item.path);
        existing.bytes += item.bytes;
      } else {
        map.set(item.category, {
          category: item.category,
          paths: [item.path],
          bytes: item.bytes,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.bytes - a.bytes);
  }, [report]);

  const selectedSummary = useMemo(() => {
    if (!report) return { paths: [] as string[], labels: [] as string[], bytes: 0 };
    const matched = report.items.filter((i) => selected.has(i.path));
    return {
      paths: matched.map((m) => m.path),
      labels: matched.map((m) => `${m.name} (${formatBytes(m.bytes)})`),
      bytes: matched.reduce((acc, m) => acc + m.bytes, 0),
    };
  }, [report, selected]);

  return (
    <div className="space-y-4">
      <div
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4"
        style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--surface-card)' }}
      >
        <div>
          <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            Archivos grandes y olvidados
          </h2>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
            Localiza videos, ISOs, backups o instaladores pesados dentro de {rootPath}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
            Mínimo:
            <select
              value={minSizeMb}
              onChange={(e) => onChangeMinSizeMb(Number(e.target.value))}
              className="rounded-lg border px-2.5 py-1.5 text-xs"
              style={{
                borderColor: 'var(--border-strong)',
                backgroundColor: 'var(--surface-panel)',
                color: 'var(--text-primary)',
              }}
            >
              {THRESHOLDS.map((mb) => (
                <option key={mb} value={mb}>
                  {mb >= 1024 ? '1 GB' : `${mb} MB`}
                </option>
              ))}
            </select>
          </label>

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
            {loading ? 'Buscando...' : 'Buscar grandes'}
          </button>
        </div>
      </div>

      {report ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
              <span>
                Encontrados:{' '}
                <strong className="tabular-nums" style={{ color: 'var(--text-primary)' }}>
                  {report.items.length}
                </strong>
              </span>
              <span>·</span>
              <span>
                Total:{' '}
                <strong className="tabular-nums" style={{ color: 'var(--text-primary)' }}>
                  {formatBytes(report.totalBytes)}
                </strong>
              </span>
              <span>·</span>
              <span className="tabular-nums">{report.scanDurationMs} ms</span>
            </div>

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
                Mover {selectedSummary.paths.length} a papelera ({formatBytes(selectedSummary.bytes)})
              </button>
            ) : null}
          </div>

          {categoryGroups.length > 0 ? (
            <div
              className="flex flex-wrap items-center gap-2 rounded-xl border px-3.5 py-2.5"
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--surface-panel)' }}
            >
              <span className="mr-1 text-2xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                Seleccionar por categoría:
              </span>
              {categoryGroups.map((group) => {
                const state = getGroupSelectionState(selected, group.paths);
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
                      onChange={() => onChangeSelected(toggleGroupSelection(selected, group.paths))}
                      ariaLabel={`Seleccionar todos los archivos de ${meta.label}`}
                    />
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: meta.color }}
                      aria-hidden="true"
                    />
                    <span className="font-medium">{meta.shortLabel}</span>
                    <span className="tabular-nums" style={{ color: 'var(--text-muted)' }}>
                      {group.paths.length} · {formatBytes(group.bytes)}
                    </span>
                  </label>
                );
              })}
            </div>
          ) : null}

          {report.items.length === 0 ? (
            <p className="py-10 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
              No se encontraron archivos mayores a {report.minSizeMb} MB en esta ruta.
            </p>
          ) : (
            <div
              className="overflow-hidden rounded-xl border"
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--surface-card)' }}
            >
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr
                    className="border-b text-2xs font-semibold"
                    style={{
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-secondary)',
                      backgroundColor: 'var(--surface-panel)',
                    }}
                  >
                    <th className="w-9 px-3 py-2.5">
                      <TriStateCheckbox
                        state={getGroupSelectionState(selected, allPaths)}
                        onChange={() => onChangeSelected(toggleGroupSelection(selected, allPaths))}
                        ariaLabel="Seleccionar todos los archivos grandes"
                      />
                    </th>
                    <th className="px-3 py-2.5">Archivo</th>
                    <th className="px-3 py-2.5">Categoría</th>
                    <th className="px-3 py-2.5">Modificado</th>
                    <th className="px-3 py-2.5 text-right">Peso</th>
                    <th className="w-24 px-3 py-2.5 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {report.items.map((item) => {
                    const checked = selected.has(item.path);
                    return (
                      <tr
                        key={item.path}
                        className="border-b last:border-b-0"
                        style={{
                          borderColor: 'var(--border-subtle)',
                          backgroundColor: checked ? 'var(--surface-selected)' : 'transparent',
                        }}
                      >
                        <td className="px-3 py-2.5">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => togglePath(item.path)}
                            aria-label={`Seleccionar ${item.name}`}
                          />
                        </td>
                        <td className="max-w-sm px-3 py-2.5">
                          <div className="flex items-center gap-2">
                            <FileIcon isDir={false} category={item.category} className="h-4 w-4 shrink-0" />
                            <span className="truncate font-medium" style={{ color: 'var(--text-primary)' }}>
                              {item.name}
                            </span>
                          </div>
                          <p
                            className="mt-0.5 truncate font-mono text-2xs"
                            style={{ color: 'var(--text-muted)' }}
                            title={item.path}
                          >
                            {item.path}
                          </p>
                        </td>
                        <td className="px-3 py-2.5">
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: CATEGORY_META[item.category].color }}
                            />
                            {CATEGORY_META[item.category].shortLabel}
                          </span>
                        </td>
                        <td className="px-3 py-2.5" style={{ color: 'var(--text-secondary)' }}>
                          {formatDaysAgo(item.daysSinceModified)}
                        </td>
                        <td className="tabular-nums px-3 py-2.5 text-right font-semibold">
                          {formatBytes(item.bytes)}
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onNavigateToFolder(parentDirectoryOf(item.path))}
                              title="Ir a la carpeta"
                              aria-label={`Abrir carpeta de ${item.name}`}
                              className="ferrum-btn ferrum-hoverable inline-flex h-7 w-7 items-center justify-center rounded-md"
                              style={{ color: 'var(--text-secondary)' }}
                            >
                              <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenFile(item.path)}
                              title="Abrir archivo"
                              aria-label={`Abrir ${item.name}`}
                              className="ferrum-btn ferrum-hoverable inline-flex h-7 w-7 items-center justify-center rounded-md"
                              style={{ color: 'var(--text-secondary)' }}
                            >
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onRequestTrash([item.path], [item.name], item.bytes)}
                              title="Mover a la papelera"
                              aria-label={`Mover ${item.name} a la papelera`}
                              className="ferrum-btn ferrum-hoverable inline-flex h-7 w-7 items-center justify-center rounded-md"
                              style={{ color: 'var(--danger)' }}
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
