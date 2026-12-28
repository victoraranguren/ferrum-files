import { FolderOpen, PieChart, Trash2 } from 'lucide-react';
import type { SystemCachesReport } from '@/features/pc-cleaner/types/cleaner';
import { formatBytes } from '@/shared/lib/format';

interface CleanerOverviewProps {
  report: SystemCachesReport | null;
  loading: boolean;
  onRefresh: () => void;
  onNavigateToFolder: (path: string) => void;
  onInspectFolder: (path: string) => void;
  onRequestTrash: (paths: string[], labels: string[], estimatedBytes: number) => void;
}

export function CleanerOverview({
  report,
  loading,
  onRefresh,
  onNavigateToFolder,
  onInspectFolder,
  onRequestTrash,
}: CleanerOverviewProps) {
  if (loading && !report) {
    return (
      <div className="py-16 text-center text-xs" style={{ color: 'var(--text-secondary)' }}>
        Midiendo cachés del sistema y carpetas frecuentes en paralelo...
      </div>
    );
  }

  if (!report) {
    return (
      <div className="py-12 text-center">
        <button
          type="button"
          onClick={onRefresh}
          className="ferrum-btn rounded-lg px-4 py-2 text-xs font-semibold text-white"
          style={{ backgroundColor: 'var(--accent)' }}
        >
          Analizar cachés del sistema
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4"
        style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--surface-card)' }}
      >
        <div>
          <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            Espacio detectado en cachés, papelera y descargas
          </p>
          <p className="tabular-nums mt-1 text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            {formatBytes(report.totalBytes)}
          </p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="ferrum-btn ferrum-hoverable rounded-lg border px-3.5 py-2 text-xs font-medium"
          style={{
            borderColor: 'var(--border-strong)',
            backgroundColor: 'var(--surface-panel)',
            color: 'var(--text-primary)',
          }}
        >
          {loading ? 'Actualizando...' : 'Volver a medir'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-2">
        {report.targets.map((target) => (
          <div
            key={target.id}
            className="flex flex-col justify-between gap-3 rounded-xl border p-4"
            style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--surface-card)' }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {target.label}
                </h3>
                <p className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {target.description}
                </p>
                <p
                  className="mt-1 truncate font-mono text-2xs"
                  style={{ color: 'var(--text-muted)' }}
                  title={target.path}
                >
                  {target.path}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="tabular-nums text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                  {formatBytes(target.bytes)}
                </p>
                <p className="tabular-nums text-2xs" style={{ color: 'var(--text-muted)' }}>
                  {target.fileCount.toLocaleString('es')} arch.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => onInspectFolder(target.path)}
                className="ferrum-btn ferrum-hoverable inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--surface-panel)',
                  color: 'var(--text-primary)',
                }}
              >
                <PieChart className="h-3.5 w-3.5" aria-hidden="true" />
                Ver distribución
              </button>
              <button
                type="button"
                onClick={() => onNavigateToFolder(target.path)}
                className="ferrum-btn ferrum-hoverable inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--surface-panel)',
                  color: 'var(--text-primary)',
                }}
              >
                <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                Abrir
              </button>
              {target.safeToClean && target.bytes > 0 ? (
                <button
                  type="button"
                  onClick={() => onRequestTrash([target.path], [target.label], target.bytes)}
                  className="ferrum-btn inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-white"
                  style={{ backgroundColor: 'var(--warning)' }}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Limpiar
                </button>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
