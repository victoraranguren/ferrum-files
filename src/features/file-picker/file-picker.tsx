import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUp,
  ChevronRight,
  Eye,
  EyeOff,
  FolderPlus,
  Home,
  Loader2,
  Search,
  X,
} from 'lucide-react';
import type {
  DirectoryListing,
  FileEntry,
  PickerFilter,
  PickerRequest,
  PlaceItem,
} from '@/shared/types/file-system';
import {
  createPickerFolder,
  getPickerPlaces,
  listPickerDirectory,
  submitPickerResult,
} from '@/features/file-picker/services/picker-ipc';
import { matchesPickerFilter } from '@/features/file-picker/lib/filter-matcher';
import { FileIcon } from '@/shared/components/file-icon';
import { formatBytes, formatDateShort } from '@/shared/lib/format';
import { useTheme } from '@/core/theme/use-theme';
import { useAppearance } from '@/core/appearance/use-appearance';

interface FilePickerProps {
  request: PickerRequest;
}

export function FilePicker({ request }: FilePickerProps) {
  useTheme();
  useAppearance();

  const isSaveMode = request.mode === 'save';
  const isFolderMode = request.directory || request.mode === 'saveFiles';

  const [places, setPlaces] = useState<PlaceItem[]>([]);
  const [currentPath, setCurrentPath] = useState<string>(request.currentFolder ?? '');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [listing, setListing] = useState<DirectoryListing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showHidden, setShowHidden] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPaths, setSelectedPaths] = useState<string[]>([]);
  const [saveFileName, setSaveFileName] = useState(request.currentName ?? '');
  const [activeFilterIndex, setActiveFilterIndex] = useState<number>(
    request.filters.length > 0 ? 0 : -1,
  );
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('Nueva carpeta');
  const [submitting, setSubmitting] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);

  const activeFilter: PickerFilter | null =
    activeFilterIndex >= 0 ? (request.filters[activeFilterIndex] ?? null) : null;

  const loadDir = useCallback(
    async (targetPath: string, opts?: { pushHistory?: boolean; hiddenOverride?: boolean }) => {
      const hidden = opts?.hiddenOverride ?? showHidden;
      const push = opts?.pushHistory ?? true;
      setLoading(true);
      setError(null);
      try {
        const result = await listPickerDirectory(targetPath, hidden);
        setListing(result);
        setCurrentPath(result.path);
        setSelectedPaths([]);
        if (push) {
          setHistory((prev) => {
            const next = [...prev.slice(0, historyIdx + 1), result.path];
            setHistoryIdx(next.length - 1);
            return next;
          });
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'No se pudo abrir la carpeta');
      } finally {
        setLoading(false);
      }
    },
    [showHidden, historyIdx],
  );

  useEffect(() => {
    void getPickerPlaces()
      .then((summary) => {
        setPlaces(summary.places);
        const start = request.currentFolder || summary.homePath;
        void loadDir(start, { pushHistory: true });
      })
      .catch(() => {
        setError('No se pudieron cargar las ubicaciones del sistema');
        setLoading(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const visibleEntries = useMemo(() => {
    const entries = listing?.entries ?? [];
    const q = searchQuery.trim().toLowerCase();
    return entries
      .filter((entry) => {
        if (isFolderMode && !entry.isDir) return false;
        if (!isFolderMode && !matchesPickerFilter(entry, activeFilter)) return false;
        if (q && !entry.name.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => {
        if (a.isDir !== b.isDir) return a.isDir ? -1 : 1;
        return a.name.localeCompare(b.name, 'es', { numeric: true });
      });
  }, [listing, searchQuery, isFolderMode, activeFilter]);

  const selectedSet = useMemo(() => new Set(selectedPaths), [selectedPaths]);

  const existingSaveConflict = useMemo(() => {
    if (!isSaveMode || !saveFileName.trim()) return false;
    const target = saveFileName.trim();
    return (listing?.entries ?? []).some((e) => !e.isDir && e.name === target);
  }, [isSaveMode, saveFileName, listing]);

  const handleCancel = useCallback(async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      await submitPickerResult([], true);
    } catch {
      setSubmitting(false);
    }
  }, [submitting]);

  const handleConfirm = useCallback(
    async (explicitPaths?: string[]) => {
      if (submitting) return;

      let chosen: string[] = [];
      if (explicitPaths && explicitPaths.length > 0) {
        chosen = explicitPaths;
      } else if (isSaveMode) {
        const cleanName = saveFileName.trim();
        if (!cleanName || !currentPath) return;
        const sep = currentPath.endsWith('/') ? '' : '/';
        chosen = [`${currentPath}${sep}${cleanName}`];
      } else if (isFolderMode) {
        chosen = selectedPaths.length > 0 ? selectedPaths : currentPath ? [currentPath] : [];
      } else {
        chosen = selectedPaths;
      }

      if (chosen.length === 0) return;

      setSubmitting(true);
      try {
        await submitPickerResult(chosen, false);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'No se pudo completar la selección');
        setSubmitting(false);
      }
    },
    [submitting, isSaveMode, isFolderMode, saveFileName, currentPath, selectedPaths],
  );

  const handleEntryClick = (e: React.MouseEvent, entry: FileEntry, idx: number) => {
    if (isSaveMode && !entry.isDir) {
      setSaveFileName(entry.name);
      setSelectedPaths([entry.path]);
      return;
    }

    if (request.multiple && (e.ctrlKey || e.metaKey)) {
      const next = new Set(selectedPaths);
      if (next.has(entry.path)) next.delete(entry.path);
      else next.add(entry.path);
      setSelectedPaths(Array.from(next));
      return;
    }

    if (request.multiple && e.shiftKey && selectedPaths.length > 0) {
      const last = selectedPaths[selectedPaths.length - 1];
      const lastIdx = visibleEntries.findIndex((item) => item.path === last);
      if (lastIdx !== -1) {
        const start = Math.min(lastIdx, idx);
        const end = Math.max(lastIdx, idx);
        const slice = visibleEntries
          .slice(start, end + 1)
          .filter((item) => (isFolderMode ? item.isDir : !item.isDir))
          .map((item) => item.path);
        setSelectedPaths(slice);
        return;
      }
    }

    setSelectedPaths([entry.path]);
  };

  const handleEntryDoubleClick = (entry: FileEntry) => {
    if (entry.isDir) {
      void loadDir(entry.path, { pushHistory: true });
      return;
    }
    if (isSaveMode) {
      setSaveFileName(entry.name);
      void handleConfirm([`${currentPath}${currentPath.endsWith('/') ? '' : '/'}${entry.name}`]);
      return;
    }
    if (!isFolderMode) {
      void handleConfirm([entry.path]);
    }
  };

  const handleCreateFolderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newFolderName.trim();
    if (!clean || !currentPath) return;
    try {
      const created = await createPickerFolder(currentPath, clean);
      setCreatingFolder(false);
      setNewFolderName('Nueva carpeta');
      await loadDir(created.path, { pushHistory: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo crear la carpeta');
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (creatingFolder) {
          setCreatingFolder(false);
          return;
        }
        e.preventDefault();
        void handleCancel();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'h') {
        e.preventDefault();
        const next = !showHidden;
        setShowHidden(next);
        if (currentPath) void loadDir(currentPath, { pushHistory: false, hiddenOverride: next });
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [creatingFolder, handleCancel, showHidden, currentPath, loadDir]);

  const canConfirm = isSaveMode
    ? saveFileName.trim().length > 0 && currentPath.length > 0
    : isFolderMode
      ? currentPath.length > 0
      : selectedPaths.length > 0 &&
        selectedPaths.every((p) => {
          const found = listing?.entries.find((e) => e.path === p);
          return found ? !found.isDir : true;
        });

  const confirmLabel =
    request.acceptLabel?.trim() ||
    (isSaveMode
      ? 'Guardar'
      : isFolderMode
        ? 'Seleccionar carpeta'
        : request.multiple && selectedPaths.length > 1
          ? `Abrir (${selectedPaths.length})`
          : 'Abrir');

  const modeHint = isSaveMode
    ? 'Guardar archivo'
    : isFolderMode
      ? 'Seleccionar carpeta'
      : request.multiple
        ? 'Seleccionar uno o más archivos'
        : 'Seleccionar archivo';

  return (
    <div
      className="flex h-screen w-screen flex-col overflow-hidden"
      style={{ backgroundColor: 'var(--surface-canvas)', color: 'var(--text-primary)' }}
    >
      {/* Header */}
      <header
        className="flex shrink-0 flex-col gap-2 border-b px-4 py-3"
        style={{ backgroundColor: 'var(--surface-panel)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              {request.title}
            </h1>
            <p className="text-2xs" style={{ color: 'var(--text-muted)' }}>
              Ferrum Files · {modeHint}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleCancel()}
            aria-label="Cancelar y cerrar"
            className="ferrum-btn ferrum-hoverable inline-flex items-center justify-center rounded-md border"
            style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={historyIdx <= 0}
            onClick={() => {
              const prevIdx = historyIdx - 1;
              const target = history[prevIdx];
              if (target) {
                setHistoryIdx(prevIdx);
                void loadDir(target, { pushHistory: false });
              }
            }}
            aria-label="Atrás"
            className="ferrum-btn ferrum-hoverable inline-flex items-center justify-center rounded-md border"
            style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            disabled={!listing?.parentPath}
            onClick={() => {
              if (listing?.parentPath) void loadDir(listing.parentPath, { pushHistory: true });
            }}
            aria-label="Subir nivel"
            className="ferrum-btn ferrum-hoverable inline-flex items-center justify-center rounded-md border"
            style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
          >
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          {/* Breadcrumbs */}
          <nav
            aria-label="Ruta actual"
            className="ferrum-scroll flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto rounded-md border px-2 py-1 text-xs"
            style={{
              backgroundColor: 'var(--surface-canvas)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            {(listing?.breadcrumbs ?? []).map((crumb, idx, arr) => (
              <span key={crumb.path} className="inline-flex shrink-0 items-center">
                <button
                  type="button"
                  onClick={() => void loadDir(crumb.path, { pushHistory: true })}
                  className="ferrum-hoverable rounded px-1.5 py-0.5"
                  style={{
                    color: idx === arr.length - 1 ? 'var(--text-primary)' : 'var(--text-secondary)',
                    fontWeight: idx === arr.length - 1 ? 600 : 400,
                  }}
                >
                  {crumb.label}
                </button>
                {idx < arr.length - 1 ? (
                  <ChevronRight className="h-3 w-3 opacity-40" aria-hidden="true" />
                ) : null}
              </span>
            ))}
          </nav>

          {/* Quick filter */}
          <label className="relative flex w-44 items-center">
            <Search
              className="pointer-events-none absolute left-2.5 h-3.5 w-3.5"
              style={{ color: 'var(--text-muted)' }}
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filtrar..."
              className="w-full rounded-md border py-1 pl-8 pr-2 text-xs outline-none"
              style={{
                backgroundColor: 'var(--surface-canvas)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
          </label>

          <button
            type="button"
            onClick={() => setCreatingFolder((v) => !v)}
            aria-label="Nueva carpeta"
            title="Nueva carpeta"
            className="ferrum-btn ferrum-hoverable inline-flex items-center justify-center rounded-md border"
            style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
          >
            <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            aria-pressed={showHidden}
            onClick={() => {
              const next = !showHidden;
              setShowHidden(next);
              if (currentPath) void loadDir(currentPath, { pushHistory: false, hiddenOverride: next });
            }}
            aria-label="Mostrar archivos ocultos"
            title="Mostrar archivos ocultos (Ctrl+H)"
            className="ferrum-btn ferrum-hoverable inline-flex items-center justify-center rounded-md border"
            style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
          >
            {showHidden ? (
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>

        {creatingFolder ? (
          <form onSubmit={handleCreateFolderSubmit} className="flex items-center gap-2 pt-1">
            <input
              type="text"
              autoFocus
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              className="flex-1 rounded-md border px-2.5 py-1 text-xs"
              style={{
                backgroundColor: 'var(--surface-canvas)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            />
            <button
              type="submit"
              className="rounded-md px-3 py-1 text-xs font-medium text-white"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              Crear
            </button>
            <button
              type="button"
              onClick={() => setCreatingFolder(false)}
              className="rounded-md border px-2.5 py-1 text-xs"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
            >
              Cancelar
            </button>
          </form>
        ) : null}
      </header>

      {/* Body */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside
          className="ferrum-scroll hidden w-48 shrink-0 overflow-y-auto border-r p-2.5 sm:block"
          style={{ backgroundColor: 'var(--surface-base)', borderColor: 'var(--border-subtle)' }}
        >
          <p className="px-2 pb-1.5 text-2xs font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>
            Lugares
          </p>
          <ul className="space-y-0.5 text-xs">
            {places.map((place) => {
              const active = currentPath === place.path;
              return (
                <li key={place.id}>
                  <button
                    type="button"
                    onClick={() => void loadDir(place.path, { pushHistory: true })}
                    className="ferrum-hoverable flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left"
                    style={{
                      backgroundColor: active ? 'var(--surface-selected)' : 'transparent',
                      color: active ? 'var(--accent-text)' : 'var(--text-secondary)',
                      fontWeight: active ? 600 : 400,
                    }}
                  >
                    <Home className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{place.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* File list */}
        <main className="ferrum-scroll min-w-0 flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex h-full items-center justify-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Cargando carpeta...</span>
            </div>
          ) : error ? (
            <div className="flex h-full items-center justify-center p-6 text-center text-xs" style={{ color: 'var(--danger)' }}>
              {error}
            </div>
          ) : visibleEntries.length === 0 ? (
            <div className="flex h-full items-center justify-center p-6 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
              {isFolderMode
                ? 'No hay subcarpetas aquí. Puedes confirmar esta carpeta.'
                : 'No hay elementos que coincidan con el filtro.'}
            </div>
          ) : (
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
                  <th className="px-4 py-2">Nombre</th>
                  <th className="w-28 px-3 py-2 text-right">Tamaño</th>
                  <th className="hidden w-40 px-3 py-2 md:table-cell">Modificado</th>
                </tr>
              </thead>
              <tbody>
                {visibleEntries.map((entry, idx) => {
                  const selected = selectedSet.has(entry.path);
                  return (
                    <tr
                      key={entry.path}
                      onClick={(e) => handleEntryClick(e, entry, idx)}
                      onDoubleClick={() => handleEntryDoubleClick(entry)}
                      className="ferrum-hoverable cursor-default border-b"
                      style={{
                        borderColor: 'var(--border-subtle)',
                        backgroundColor: selected ? 'var(--surface-selected)' : 'transparent',
                      }}
                    >
                      <td className="px-4 py-2">
                        <div className="flex items-center gap-2.5">
                          <FileIcon
                            isDir={entry.isDir}
                            category={entry.category}
                            className="h-[1.15em] w-[1.15em] shrink-0"
                          />
                          <span className="truncate font-medium" style={{ color: 'var(--text-primary)' }}>
                            {entry.name}
                          </span>
                        </div>
                      </td>
                      <td className="tabular-nums px-3 py-2 text-right" style={{ color: 'var(--text-muted)' }}>
                        {entry.isDir ? 'Carpeta' : formatBytes(entry.size)}
                      </td>
                      <td className="hidden px-3 py-2 md:table-cell" style={{ color: 'var(--text-muted)' }}>
                        {formatDateShort(entry.modifiedMs)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </main>
      </div>

      {/* Footer */}
      <footer
        className="flex shrink-0 flex-col gap-2.5 border-t px-4 py-3"
        style={{ backgroundColor: 'var(--surface-panel)', borderColor: 'var(--border-subtle)' }}
      >
        {isSaveMode ? (
          <div className="flex flex-col gap-1">
            <label className="flex items-center gap-2.5 text-xs">
              <span className="shrink-0 font-medium" style={{ color: 'var(--text-secondary)' }}>
                Nombre:
              </span>
              <input
                type="text"
                autoFocus
                value={saveFileName}
                onChange={(e) => setSaveFileName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    void handleConfirm();
                  }
                }}
                className="flex-1 rounded-md border px-2.5 py-1.5 text-xs"
                style={{
                  backgroundColor: 'var(--surface-canvas)',
                  borderColor: existingSaveConflict ? 'var(--warning)' : 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              />
            </label>
            {existingSaveConflict ? (
              <p className="text-2xs" style={{ color: 'var(--warning)' }}>
                Ya existe un archivo con ese nombre en esta carpeta y será reemplazado.
              </p>
            ) : null}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {!isFolderMode && request.filters.length > 0 ? (
              <select
                value={activeFilterIndex}
                onChange={(e) => setActiveFilterIndex(Number(e.target.value))}
                aria-label="Filtrar por tipo de archivo"
                className="rounded-md border px-2.5 py-1.5 text-xs"
                style={{
                  backgroundColor: 'var(--surface-canvas)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                {request.filters.map((f, idx) => (
                  <option key={`${f.name}-${idx}`} value={idx}>
                    {f.name}
                  </option>
                ))}
                <option value={-1}>Todos los archivos (*)</option>
              </select>
            ) : (
              <span className="text-2xs" style={{ color: 'var(--text-muted)' }}>
                {isFolderMode
                  ? selectedPaths.length > 0
                    ? `1 carpeta seleccionada`
                    : currentPath
                  : selectedPaths.length > 0
                    ? `${selectedPaths.length} elemento(s) seleccionado(s)`
                    : 'Selecciona un archivo'}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleCancel()}
              className="ferrum-btn ferrum-hoverable rounded-md border px-4 py-1.5 text-xs font-medium"
              style={{
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={!canConfirm || submitting}
              onClick={() => void handleConfirm()}
              className="ferrum-btn rounded-md px-4 py-1.5 text-xs font-medium text-white"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
