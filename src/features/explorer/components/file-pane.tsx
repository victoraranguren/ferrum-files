import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  FolderOpen,
  Loader2,
  PieChart,
  Search,
} from 'lucide-react';
import type { FileEntry } from '@/shared/types/file-system';
import type {
  LayoutMode,
  PaneSlot,
  PaneState,
  SortDirection,
  SortField,
} from '@/features/explorer/types/explorer';
import { buildImageThumbnailUrl } from '@/features/explorer/lib/media-url';
import { FileIcon } from '@/shared/components/file-icon';
import { CATEGORY_META, formatBytes, formatDateShort, parentDirectoryOf } from '@/shared/lib/format';

function GridThumbnail({ entry }: { entry: FileEntry }) {
  const thumbUrl = buildImageThumbnailUrl(entry);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  if (thumbUrl && failedUrl !== thumbUrl) {
    return (
      <div
        className="flex h-20 w-full items-center justify-center overflow-hidden rounded-lg border p-1"
        style={{
          borderColor: 'var(--border-subtle)',
          backgroundColor: 'var(--surface-card)',
        }}
      >
        <img
          src={thumbUrl}
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={() => setFailedUrl(thumbUrl)}
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  return (
    <div className="flex h-20 w-full items-center justify-center rounded-lg">
      <FileIcon isDir={entry.isDir} category={entry.category} className="h-10 w-10" />
    </div>
  );
}

interface FilePaneProps {
  slot: PaneSlot;
  pane: PaneState;
  isActiveSlot: boolean;
  showSplitHeader: boolean;
  layoutMode: LayoutMode;
  sortField: SortField;
  sortDirection: SortDirection;
  cutPaths: Set<string>;
  onActivateSlot: () => void;
  onSelectPaths: (paths: string[]) => void;
  onOpenEntry: (entry: FileEntry) => void;
  onNavigateToFolder: (path: string) => void;
  onInspectPath: (path: string) => void;
  onSortClick: (field: SortField) => void;
  onOpenContextMenu: (e: React.MouseEvent, entry: FileEntry | null) => void;
}

export function FilePane({
  slot,
  pane,
  isActiveSlot,
  showSplitHeader,
  layoutMode,
  sortField,
  sortDirection,
  cutPaths,
  onActivateSlot,
  onSelectPaths,
  onOpenEntry,
  onNavigateToFolder,
  onInspectPath,
  onSortClick,
  onOpenContextMenu,
}: FilePaneProps) {
  const sourceEntries =
    pane.mode === 'search' ? pane.searchResults : (pane.listing?.entries ?? []);

  const visibleEntries = useMemo(() => {
    const q = pane.mode === 'directory' ? pane.filterQuery.trim().toLowerCase() : '';
    const filtered = q
      ? sourceEntries.filter((entry) => entry.name.toLowerCase().includes(q))
      : sourceEntries;

    const dirMultiplier = sortDirection === 'asc' ? 1 : -1;

    return [...filtered].sort((a, b) => {
      if (a.isDir !== b.isDir && sortField !== 'size') {
        return a.isDir ? -1 : 1;
      }

      switch (sortField) {
        case 'size': {
          const sizeA = pane.weightsByPath[a.path]?.bytes ?? a.size;
          const sizeB = pane.weightsByPath[b.path]?.bytes ?? b.size;
          return (sizeA - sizeB) * dirMultiplier;
        }
        case 'modified':
          return (a.modifiedMs - b.modifiedMs) * dirMultiplier;
        case 'category':
          return a.category.localeCompare(b.category) * dirMultiplier;
        case 'name':
        default:
          return a.name.localeCompare(b.name, 'es', { numeric: true }) * dirMultiplier;
      }
    });
  }, [sourceEntries, pane.mode, pane.filterQuery, pane.weightsByPath, sortField, sortDirection]);

  const selectedSet = useMemo(() => new Set(pane.selectedPaths), [pane.selectedPaths]);
  const containerRef = useRef<HTMLDivElement>(null);

  // Scroll newly highlighted entry into view (e.g. from browser "Show in folder")
  useEffect(() => {
    if (pane.selectedPaths.length !== 1) return;
    const targetPath = pane.selectedPaths[0];
    if (!targetPath || !containerRef.current) return;
    const escaped =
      typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
        ? CSS.escape(targetPath)
        : targetPath.replace(/"/g, '\\"');
    const el = containerRef.current.querySelector<HTMLElement>(`[data-entry-path="${escaped}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [pane.selectedPaths]);

  const handleDragStart = (e: React.DragEvent, entry: FileEntry) => {
    const paths = selectedSet.has(entry.path) ? pane.selectedPaths : [entry.path];
    const uris = paths
      .map((p) => `file://${p.split('/').map(encodeURIComponent).join('/')}`)
      .join('\r\n');
    e.dataTransfer.setData('text/uri-list', uris);
    e.dataTransfer.setData('text/plain', paths.join('\n'));
    e.dataTransfer.effectAllowed = 'copyMove';
  };

  const handleRowClick = (e: React.MouseEvent, entry: FileEntry, idx: number) => {
    e.stopPropagation();
    onActivateSlot();

    if (e.ctrlKey || e.metaKey) {
      const next = new Set(pane.selectedPaths);
      if (next.has(entry.path)) next.delete(entry.path);
      else next.add(entry.path);
      onSelectPaths(Array.from(next));
      return;
    }

    if (e.shiftKey && pane.selectedPaths.length > 0) {
      const lastPath = pane.selectedPaths[pane.selectedPaths.length - 1];
      const lastIdx = visibleEntries.findIndex((item) => item.path === lastPath);
      if (lastIdx !== -1) {
        const start = Math.min(lastIdx, idx);
        const end = Math.max(lastIdx, idx);
        onSelectPaths(visibleEntries.slice(start, end + 1).map((item) => item.path));
        return;
      }
    }

    onSelectPaths([entry.path]);
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) return null;
    return sortDirection === 'asc' ? (
      <ArrowUp className="inline h-3 w-3" aria-hidden="true" />
    ) : (
      <ArrowDown className="inline h-3 w-3" aria-hidden="true" />
    );
  };

  return (
    <section
      aria-label={slot === 'primary' ? 'Panel principal de archivos' : 'Panel secundario de archivos'}
      onClick={() => {
        onActivateSlot();
        if (pane.selectedPaths.length > 0) onSelectPaths([]);
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        onActivateSlot();
        onOpenContextMenu(e, null);
      }}
      className="flex min-w-0 flex-1 flex-col overflow-hidden"
      style={{
        backgroundColor: 'var(--surface-canvas)',
        outline:
          showSplitHeader && isActiveSlot ? '1px solid var(--accent)' : 'none',
        outlineOffset: '-1px',
      }}
    >
      {showSplitHeader ? (
        <div
          className="flex items-center justify-between gap-2 border-b px-3 py-1.5 text-2xs"
          style={{
            borderColor: 'var(--border-subtle)',
            backgroundColor: isActiveSlot ? 'var(--surface-selected)' : 'var(--surface-panel)',
          }}
        >
          <span
            className="truncate font-mono font-medium"
            style={{ color: isActiveSlot ? 'var(--accent-text)' : 'var(--text-secondary)' }}
          >
            {pane.path}
          </span>
          <span className="shrink-0 font-semibold" style={{ color: 'var(--text-muted)' }}>
            {slot === 'primary' ? 'Panel 1' : 'Panel 2'}
          </span>
        </div>
      ) : null}

      {pane.mode === 'search' ? (
        <div
          className="flex items-center justify-between gap-2 border-b px-4 py-2 text-xs"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--surface-card)' }}
        >
          <div className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5" style={{ color: 'var(--accent-text)' }} aria-hidden="true" />
            <span>
              Resultados para <strong>&ldquo;{pane.searchQuery}&rdquo;</strong> en{' '}
              <span className="font-mono text-2xs">{pane.path}</span>
            </span>
          </div>
          <span className="tabular-nums text-2xs" style={{ color: 'var(--text-muted)' }}>
            {visibleEntries.length} elementos
          </span>
        </div>
      ) : null}

      {pane.loadingWeights ? (
        <div
          className="flex items-center gap-2 border-b px-4 py-1.5 text-2xs"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--surface-card)', color: 'var(--accent-text)' }}
        >
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          Calculando peso de subcarpetas...
        </div>
      ) : null}

      {pane.loading && visibleEntries.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2">
          <Loader2 className="h-5 w-5 animate-spin" style={{ color: 'var(--accent)' }} />
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Cargando archivos...
          </p>
        </div>
      ) : pane.error ? (
        <div className="flex flex-1 items-center justify-center p-6">
          <div
            className="max-w-md rounded-xl border p-4 text-xs"
            style={{
              borderColor: 'var(--danger)',
              backgroundColor: 'var(--surface-card)',
              color: 'var(--text-primary)',
            }}
          >
            <p className="font-semibold">No se pudo leer la carpeta</p>
            <p className="mt-1" style={{ color: 'var(--text-secondary)' }}>
              {pane.error}
            </p>
          </div>
        </div>
      ) : visibleEntries.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-1.5 p-8 text-center">
          <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
            {pane.filterQuery
              ? 'Ningún elemento coincide con el filtro'
              : 'Esta carpeta está vacía'}
          </p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {pane.filterQuery
              ? 'Presiona Enter en la barra de búsqueda para buscar en subcarpetas.'
              : 'Usa "Nueva carpeta" o haz clic derecho para crear elementos.'}
          </p>
        </div>
      ) : layoutMode === 'grid' ? (
        <div ref={containerRef} className="ferrum-scroll flex-1 overflow-y-auto p-4">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
            {visibleEntries.map((entry, idx) => {
              const isSelected = selectedSet.has(entry.path);
              const isCut = cutPaths.has(entry.path);
              const weight = pane.weightsByPath[entry.path];

              return (
                <div
                  key={entry.path}
                  data-entry-path={entry.path}
                  draggable
                  onDragStart={(e) => handleDragStart(e, entry)}
                  role="button"
                  tabIndex={0}
                  onClick={(e) => handleRowClick(e, entry, idx)}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    onOpenEntry(entry);
                  }}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onActivateSlot();
                    if (!selectedSet.has(entry.path)) {
                      onSelectPaths([entry.path]);
                    }
                    onOpenContextMenu(e, entry);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') onOpenEntry(entry);
                  }}
                  className="ferrum-hoverable group flex flex-col items-center gap-2 rounded-xl border p-3 text-center"
                  style={{
                    borderColor: isSelected ? 'var(--accent)' : 'transparent',
                    backgroundColor: isSelected ? 'var(--surface-selected)' : 'transparent',
                    opacity: isCut ? 0.5 : 1,
                  }}
                >
                  <GridThumbnail entry={entry} />
                  <span
                    className="line-clamp-2 w-full break-words text-xs font-medium"
                    style={{ color: 'var(--text-primary)' }}
                    title={entry.name}
                  >
                    {entry.name}
                  </span>
                  <span className="tabular-nums text-2xs" style={{ color: 'var(--text-muted)' }}>
                    {weight
                      ? formatBytes(weight.bytes)
                      : entry.isDir
                        ? 'Carpeta'
                        : formatBytes(entry.size)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div ref={containerRef} className="ferrum-scroll flex-1 overflow-y-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead
              className="sticky top-0 z-10 border-b text-2xs font-semibold"
              style={{
                backgroundColor: 'var(--surface-canvas)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <tr>
                <th className="px-4 py-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSortClick('name');
                    }}
                    className="inline-flex items-center gap-1 hover:underline"
                  >
                    Nombre {renderSortIcon('name')}
                  </button>
                </th>
                <th className="hidden w-32 px-3 py-2 md:table-cell">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSortClick('category');
                    }}
                    className="inline-flex items-center gap-1 hover:underline"
                  >
                    Tipo {renderSortIcon('category')}
                  </button>
                </th>
                <th className="w-40 px-3 py-2 text-right">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSortClick('size');
                    }}
                    className="inline-flex items-center gap-1 hover:underline"
                  >
                    {pane.weightMode ? 'Peso (recursivo)' : 'Tamaño'} {renderSortIcon('size')}
                  </button>
                </th>
                <th className="hidden w-44 px-3 py-2 lg:table-cell">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSortClick('modified');
                    }}
                    className="inline-flex items-center gap-1 hover:underline"
                  >
                    Modificado {renderSortIcon('modified')}
                  </button>
                </th>
                <th className="w-12 px-2 py-2 text-right" aria-label="Inspeccionar" />
              </tr>
            </thead>
            <tbody>
              {visibleEntries.map((entry, idx) => {
                const isSelected = selectedSet.has(entry.path);
                const isCut = cutPaths.has(entry.path);
                const weight = pane.weightsByPath[entry.path];
                const displaySize = weight ? weight.bytes : entry.size;
                const catMeta = CATEGORY_META[entry.category];

                return (
                  <tr
                    key={entry.path}
                    data-entry-path={entry.path}
                    draggable
                    onDragStart={(e) => handleDragStart(e, entry)}
                    onClick={(e) => handleRowClick(e, entry, idx)}
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      onOpenEntry(entry);
                    }}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onActivateSlot();
                      if (!selectedSet.has(entry.path)) {
                        onSelectPaths([entry.path]);
                      }
                      onOpenContextMenu(e, entry);
                    }}
                    className="ferrum-hoverable group cursor-default border-b"
                    style={{
                      borderColor: 'var(--border-subtle)',
                      backgroundColor: isSelected ? 'var(--surface-selected)' : 'transparent',
                      opacity: isCut ? 0.5 : 1,
                    }}
                  >
                    <td className="max-w-md px-4 py-2">
                      <div className="flex items-center gap-2.5">
                        <FileIcon
                          isDir={entry.isDir}
                          category={entry.category}
                          className="h-[1.15em] w-[1.15em] shrink-0"
                        />
                        <div className="min-w-0">
                          <span
                            className="block truncate font-medium"
                            style={{ color: 'var(--text-primary)' }}
                            title={entry.path}
                          >
                            {entry.name}
                          </span>
                          {pane.mode === 'search' ? (
                            <span
                              className="block truncate font-mono text-2xs"
                              style={{ color: 'var(--text-muted)' }}
                            >
                              {parentDirectoryOf(entry.path)}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </td>

                    <td className="hidden px-3 py-2 md:table-cell" style={{ color: 'var(--text-secondary)' }}>
                      {entry.isDir ? (
                        entry.category === 'devBuild' ? (
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: CATEGORY_META.devBuild.color }}
                            />
                            Dev Build
                          </span>
                        ) : (
                          'Carpeta'
                        )
                      ) : (
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: catMeta.color }}
                          />
                          {entry.extension ? `.${entry.extension}` : catMeta.shortLabel}
                        </span>
                      )}
                    </td>

                    <td className="tabular-nums px-3 py-2 text-right">
                      {weight ? (
                        <div className="flex flex-col items-end gap-1">
                          <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                            {formatBytes(weight.bytes)}
                          </span>
                          <div
                            className="h-1.5 w-24 overflow-hidden rounded-full"
                            style={{ backgroundColor: 'var(--surface-hover)' }}
                          >
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${Math.max(weight.percentage, 2)}%`,
                                backgroundColor:
                                  entry.category === 'devBuild'
                                    ? CATEGORY_META.devBuild.color
                                    : 'var(--accent)',
                              }}
                            />
                          </div>
                        </div>
                      ) : (
                        <span style={{ color: entry.isDir ? 'var(--text-muted)' : 'var(--text-primary)' }}>
                          {entry.isDir ? '' : formatBytes(displaySize)}
                        </span>
                      )}
                    </td>

                    <td
                      className="tabular-nums hidden px-3 py-2 lg:table-cell"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {formatDateShort(entry.modifiedMs)}
                    </td>

                    <td className="px-2 py-2 text-right">
                      <div className="inline-flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                        {pane.mode === 'search' ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onNavigateToFolder(parentDirectoryOf(entry.path));
                            }}
                            title="Ir a la carpeta contenedora"
                            aria-label={`Abrir ubicación de ${entry.name}`}
                            className="ferrum-hoverable inline-flex h-6 w-6 items-center justify-center rounded"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        ) : null}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onInspectPath(entry.path);
                          }}
                          title="Propiedades y distribución de peso"
                          aria-label={`Ver peso y propiedades de ${entry.name}`}
                          className="ferrum-hoverable inline-flex h-6 w-6 items-center justify-center rounded"
                          style={{ color: 'var(--accent-text)' }}
                        >
                          <PieChart className="h-3.5 w-3.5" aria-hidden="true" />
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
    </section>
  );
}
