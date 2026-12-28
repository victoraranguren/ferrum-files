import { useMemo, useState } from 'react';
import { FolderOpen, Loader2, Play, Trash2 } from 'lucide-react';
import type { DevBloatReport } from '@/features/pc-cleaner/types/cleaner';
import { CATEGORY_META, formatBytes, formatDaysAgo } from '@/shared/lib/format';

interface DevBloatPanelProps {
  rootPath: string;
  report: DevBloatReport | null;
  loading: boolean;
  onScan: () => void;
  onNavigateToFolder: (path: string) => void;
  onRequestTrash: (paths: string[], labels: string[], estimatedBytes: number) => void;
}

export function DevBloatPanel({
  rootPath,
  report,
  loading,
  onScan,
  onNavigateToFolder,
  onRequestTrash,
}: DevBloatPanelProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const toggleItem = (path: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  };

  const selectStale = (minDays: number) => {
    if (!report) return;
    setSelected(
      new Set(report.items.filter((i) => i.daysSinceTouch >= minDays).map((i) => i.path)),
    );
  };

  const selectedSummary = useMemo(() => {
    if (!report) return { paths: [] as string[], labels: [] as string[], bytes: 0 };
    const matched = report.items.filter((item) => selected.has(item.path));
    return {
      paths: matched.map((m) => m.path),
      labels: matched.map((m) => `${m.projectName}/${m.folderName} (${formatBytes(m.bytes)})`),
      bytes: matched.reduce((acc, m) => acc + m.bytes, 0),
    };
  }, [report, selected]);

  return (
    <div className="space-y-4">
      <div
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4"
        style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--surface-card)' }}
      >
        <div className="min-w-0">
          <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            Artefactos regenerables de desarrollo (Dev Bloat)
          </h2>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
            Detecta target de Rust, node_modules, .next, dist, __pycache__ y venvs validando su manifiesto para evitar falsos positivos.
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
          {loading ? 'Escaneando...' : `Escanear ${rootPath}`}
        </button>
      </div>

      {report ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
              <span>
                Encontrados:{' '}
                <strong className="tabular-nums" style={{ color: 'var(--text-primary)' }}>
                  {report.items.length}
                </strong>
              </span>
              <span>·</span>
              <span>
                Recuperable:{' '}
                <strong className="tabular-nums" style={{ color: CATEGORY_META.devBuild.color }}>
                  {formatBytes(report.totalReclaimableBytes)}
                </strong>
              </span>
              <span>·</span>
              <span className="tabular-nums">{report.scanDurationMs} ms</span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => selectStale(14)}
                className="ferrum-btn ferrum-hoverable rounded-lg border px-2.5 py-1 text-xs"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--surface-card)',
                  color: 'var(--text-primary)',
                }}
              >
                Seleccionar +14 días sin uso
              </button>
              <button
                type="button"
                onClick={() => setSelected(new Set(report.items.map((i) => i.path)))}
                className="ferrum-btn ferrum-hoverable rounded-lg border px-2.5 py-1 text-xs"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--surface-card)',
                  color: 'var(--text-primary)',
                }}
              >
                Todo
              </button>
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
                  className="ferrum-btn inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold text-white"
                  style={{ backgroundColor: 'var(--danger)' }}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Limpiar {selectedSummary.paths.length} ({formatBytes(selectedSummary.bytes)})
                </button>
              ) : null}
            </div>
          </div>

          {report.items.length === 0 ? (
            <p className="py-10 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
              No se detectaron carpetas regenerables pesadas en {report.rootPath}.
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
                    <th className="w-9 px-3 py-2.5" aria-label="Seleccionar" />
                    <th className="px-3 py-2.5">Proyecto y carpeta</th>
                    <th className="px-3 py-2.5">Tipo</th>
                    <th className="px-3 py-2.5">Última actividad</th>
                    <th className="px-3 py-2.5 text-right">Peso</th>
                    <th className="w-20 px-3 py-2.5 text-right">Acciones</th>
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
                            onChange={() => toggleItem(item.path)}
                            aria-label={`Seleccionar ${item.projectName}/${item.folderName}`}
                          />
                        </td>
                        <td className="max-w-xs px-3 py-2.5">
                          <p className="truncate font-semibold" style={{ color: 'var(--text-primary)' }}>
                            {item.projectName}/{item.folderName}
                          </p>
                          <p
                            className="truncate font-mono text-2xs"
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
                              style={{ backgroundColor: CATEGORY_META.devBuild.color }}
                            />
                            {item.kind}
                          </span>
                        </td>
                        <td className="px-3 py-2.5" style={{ color: 'var(--text-secondary)' }}>
                          {formatDaysAgo(item.daysSinceTouch)}
                        </td>
                        <td className="tabular-nums px-3 py-2.5 text-right font-semibold">
                          {formatBytes(item.bytes)}
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onNavigateToFolder(item.projectPath)}
                              title="Abrir proyecto"
                              aria-label={`Abrir carpeta del proyecto ${item.projectName}`}
                              className="ferrum-btn ferrum-hoverable inline-flex h-7 w-7 items-center justify-center rounded-md"
                              style={{ color: 'var(--text-secondary)' }}
                            >
                              <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onRequestTrash(
                                  [item.path],
                                  [`${item.projectName}/${item.folderName}`],
                                  item.bytes,
                                )
                              }
                              title="Limpiar carpeta"
                              aria-label={`Limpiar ${item.projectName}/${item.folderName}`}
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
