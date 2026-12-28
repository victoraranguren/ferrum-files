import { ExternalLink, FolderOpen, Trash2 } from 'lucide-react';
import type { ChildWeight, HeavyFile } from '@/shared/types/file-system';
import { FileIcon } from '@/shared/components/file-icon';
import { CATEGORY_META, formatBytes, parentDirectoryOf } from '@/shared/lib/format';

interface HeaviestItemsListProps {
  mode: 'files' | 'children';
  heaviestFiles: HeavyFile[];
  directChildren: ChildWeight[];
  totalBytes: number;
  onNavigate: (path: string) => void;
  onOpenFile: (path: string) => void;
  onInspectFolder: (path: string) => void;
  onRequestTrash: (paths: string[], labels: string[], estimatedBytes: number) => void;
}

export function HeaviestItemsList({
  mode,
  heaviestFiles,
  directChildren,
  totalBytes,
  onNavigate,
  onOpenFile,
  onInspectFolder,
  onRequestTrash,
}: HeaviestItemsListProps) {
  if (mode === 'children') {
    if (directChildren.length === 0) {
      return (
        <p className="py-4 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
          No hay subelementos directos en esta ruta.
        </p>
      );
    }

    return (
      <div className="space-y-1.5">
        {directChildren.map((child) => (
          <div
            key={child.path}
            className="flex items-center justify-between gap-3 rounded-lg border px-2.5 py-2"
            style={{
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--surface-card)',
            }}
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <FileIcon isDir={child.isDir} category="other" className="h-4 w-4 shrink-0" />
                <button
                  type="button"
                  onClick={() => (child.isDir ? onInspectFolder(child.path) : onOpenFile(child.path))}
                  className="truncate text-left text-xs font-medium hover:underline"
                  style={{ color: 'var(--text-primary)' }}
                  title={child.path}
                >
                  {child.name}
                </button>
              </div>
              <div className="mt-1.5 flex items-center gap-2">
                <div
                  className="h-1.5 flex-1 overflow-hidden rounded-full"
                  style={{ backgroundColor: 'var(--surface-hover)' }}
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.max(child.percentage, 1)}%`,
                      backgroundColor: 'var(--accent)',
                    }}
                  />
                </div>
                <span className="tabular-nums text-2xs" style={{ color: 'var(--text-muted)' }}>
                  {child.percentage.toFixed(1)}%
                </span>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <span
                className="tabular-nums text-xs font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                {formatBytes(child.bytes)}
              </span>
              {child.isDir ? (
                <button
                  type="button"
                  onClick={() => onNavigate(child.path)}
                  title="Abrir carpeta en el explorador"
                  aria-label={`Abrir carpeta ${child.name}`}
                  className="ferrum-btn ferrum-hoverable inline-flex h-7 w-7 items-center justify-center rounded-md"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => onRequestTrash([child.path], [child.name], child.bytes)}
                title="Enviar a la papelera"
                aria-label={`Mover ${child.name} a la papelera`}
                className="ferrum-btn ferrum-hoverable inline-flex h-7 w-7 items-center justify-center rounded-md"
                style={{ color: 'var(--danger)' }}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (heaviestFiles.length === 0) {
    return (
      <p className="py-4 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
        No se encontraron archivos con peso mayor a 0 B.
      </p>
    );
  }

  return (
    <div className="space-y-1.5">
      {heaviestFiles.map((file) => {
        const share = totalBytes > 0 ? Math.min(100, (file.bytes / totalBytes) * 100) : 0;
        const color = CATEGORY_META[file.category].color;

        return (
          <div
            key={file.path}
            className="flex items-center justify-between gap-2.5 rounded-lg border px-2.5 py-2"
            style={{
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--surface-card)',
            }}
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <FileIcon isDir={false} category={file.category} className="h-4 w-4 shrink-0" />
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
                title={file.relativePath}
              >
                {file.relativePath}
              </p>
              <div
                className="mt-1.5 h-1 w-full overflow-hidden rounded-full"
                style={{ backgroundColor: 'var(--surface-hover)' }}
              >
                <div
                  className="h-full rounded-full"
                  style={{ width: `${Math.max(share, 1)}%`, backgroundColor: color }}
                />
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <span
                className="tabular-nums mr-1 text-xs font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                {formatBytes(file.bytes)}
              </span>
              <button
                type="button"
                onClick={() => onNavigate(parentDirectoryOf(file.path))}
                title="Ir a la carpeta contenedora"
                aria-label={`Ir a carpeta de ${file.name}`}
                className="ferrum-btn ferrum-hoverable inline-flex h-7 w-7 items-center justify-center rounded-md"
                style={{ color: 'var(--text-secondary)' }}
              >
                <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onOpenFile(file.path)}
                title="Abrir archivo"
                aria-label={`Abrir ${file.name}`}
                className="ferrum-btn ferrum-hoverable inline-flex h-7 w-7 items-center justify-center rounded-md"
                style={{ color: 'var(--text-secondary)' }}
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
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
  );
}
