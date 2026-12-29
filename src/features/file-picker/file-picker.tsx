import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUp,
  ChevronRight,
  Eye,
  EyeOff,
  FolderPlus,
  HardDrive,
  Home,
  Loader2,
  Pencil,
  Search,
  X,
} from 'lucide-react';
import type {
  DirectoryListing,
  DriveInfo,
  FileEntry,
  PickerFilter,
  PickerRequest,
  PlaceItem,
} from '@/shared/types/file-system';
import {
  createPickerFolder,
  getPickerPlaces,
  listPickerDirectory,
  mountPickerDrive,
  resolvePickerPath,
  searchPickerDirectory,
  submitPickerResult,
} from '@/features/file-picker/services/picker-ipc';
import { matchesPickerFilter } from '@/features/file-picker/lib/filter-matcher';
import { FileIcon } from '@/shared/components/file-icon';
import { WallpaperBackdrop } from '@/shared/components/wallpaper-backdrop';
import { useResizableSidebar } from '@/shared/hooks/use-resizable-sidebar';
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
  const [drives, setDrives] = useState<DriveInfo[]>([]);
  const [busyDriveId, setBusyDriveId] = useState<string | null>(null);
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

  const [editingPath, setEditingPath] = useState(false);
  const [draftPath, setDraftPath] = useState(request.currentFolder ?? '');
  const [searchResults, setSearchResults] = useState<FileEntry[] | null>(null);
  const [activeSearchQuery, setActiveSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);

  const {
    width: sidebarWidth,
    isDragging: sidebarDragging,
    handleProps: sidebarHandleProps,
  } = useResizableSidebar({
    storageKey: 'ferrum-picker-sidebar-width',
    defaultWidth: 192,
    minWidth: 140,
    maxWidth: 340,
  });

  const searchInputRef = useRef<HTMLInputElement>(null);
  const pathInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDraftPath(currentPath);
  }, [currentPath]);

  const startEditingPath = useCallback(() => {
    setDraftPath(currentPath);
    setEditingPath(true);
    window.setTimeout(() => {
      pathInputRef.current?.focus();
      pathInputRef.current?.select();
    }, 0);
  }, [currentPath]);

  const activeFilter: PickerFilter | null =
    activeFilterIndex >= 0 ? (request.filters[activeFilterIndex] ?? null) : null;

  const loadDir = useCallback(
    async (
      targetPath: string,
      opts?: { pushHistory?: boolean; hiddenOverride?: boolean; selectPath?: string | null },
    ) => {
      const hidden = opts?.hiddenOverride ?? showHidden;
      const push = opts?.pushHistory ?? true;
      setLoading(true);
      setError(null);
      setSearchResults(null);
      setActiveSearchQuery('');
      try {
        const result = await listPickerDirectory(targetPath, hidden);
        const initialSelection =
          opts?.selectPath && result.entries.some((e) => e.path === opts.selectPath)
            ? [opts.selectPath]
            : [];
        setListing(result);
        setCurrentPath(result.path);
        setSelectedPaths(initialSelection);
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

  const runPickerSearch = useCallback(
    async (rootPath: string, query: string) => {
      const clean = query.trim();
      if (!clean) return;
      setSearching(true);
      setError(null);
      setActiveSearchQuery(clean);
      setSelectedPaths([]);
      try {
        const results = await searchPickerDirectory(rootPath || '/', clean, showHidden, 150);
        setSearchResults(results);
      } catch (err) {
        setSearchResults([]);
        setError(err instanceof Error ? err.message : 'Error en la búsqueda');
      } finally {
        setSearching(false);
      }
    },
    [showHidden],
  );

  const handlePathSubmit = useCallback(async () => {
    const trimmed = draftPath.trim();
    setEditingPath(false);
    if (!trimmed) return;

    setError(null);
    try {
      const resolved = await resolvePickerPath(trimmed, currentPath || undefined);
      if (resolved.exists && resolved.isDir) {
        await loadDir(resolved.path, { pushHistory: true });
        return;
      }

      if (resolved.exists && !resolved.isDir) {
        if (resolved.parentPath) {
          const needsHidden = Boolean(resolved.fileName?.startsWith('.')) && !showHidden;
          if (needsHidden) {
            setShowHidden(true);
          }
          await loadDir(resolved.parentPath, {
            pushHistory: true,
            hiddenOverride: needsHidden ? true : undefined,
            selectPath: resolved.path,
          });
        }
        if (isSaveMode && resolved.fileName) {
          setSaveFileName(resolved.fileName);
        }
        return;
      }

      if (resolved.parentExists && resolved.parentPath && resolved.fileName) {
        if (isSaveMode && trimmed.includes('/')) {
          await loadDir(resolved.parentPath, { pushHistory: true });
          setSaveFileName(resolved.fileName);
          return;
        }
        if (trimmed.includes('/')) {
          await loadDir(resolved.parentPath, { pushHistory: true });
          await runPickerSearch(resolved.parentPath, resolved.fileName);
          return;
        }
        await runPickerSearch(currentPath || resolved.parentPath, trimmed);
        return;
      }

      await runPickerSearch(currentPath || '/', trimmed);
    } catch {
      await runPickerSearch(currentPath || '/', trimmed);
    }
  }, [draftPath, currentPath, loadDir, showHidden, isSaveMode, runPickerSearch]);

  useEffect(() => {
    void getPickerPlaces()
      .then((summary) => {
        setPlaces(summary.places);
        setDrives(summary.drives);
        const start = request.currentFolder || summary.homePath;
        void loadDir(start, { pushHistory: true });
      })
      .catch(() => {
        setError('No se pudieron cargar las ubicaciones del sistema');
        setLoading(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleOpenOrMountDrive = useCallback(
    async (drive: DriveInfo) => {
      if (drive.isMounted && drive.mountPoint) {
        await loadDir(drive.mountPoint, { pushHistory: true });
        return;
      }
      const target = drive.objectPath ?? drive.devicePath ?? drive.id;
      setBusyDriveId(drive.id);
      setError(null);
      try {
        const mountPoint = await mountPickerDrive(target);
        const summary = await getPickerPlaces().catch(() => null);
        if (summary) {
          setPlaces(summary.places);
          setDrives(summary.drives);
        }
        await loadDir(mountPoint, { pushHistory: true });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'No se pudo montar la unidad');
      } finally {
        setBusyDriveId(null);
      }
    },
    [loadDir],
  );

  const visibleEntries = useMemo(() => {
    const source = searchResults ?? listing?.entries ?? [];
    const q = searchResults === null ? searchQuery.trim().toLowerCase() : '';
    return source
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
  }, [searchResults, listing, searchQuery, isFolderMode, activeFilter]);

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
        if (editingPath) {
          e.preventDefault();
          setDraftPath(currentPath);
          setEditingPath(false);
          return;
        }
        if (creatingFolder) {
          setCreatingFolder(false);
          return;
        }
        if (searchResults !== null) {
          e.preventDefault();
          setSearchResults(null);
          setActiveSearchQuery('');
          return;
        }
        e.preventDefault();
        void handleCancel();
        return;
      }
      if (
        ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'l') ||
        (e.altKey && e.key.toLowerCase() === 'd')
      ) {
        e.preventDefault();
        startEditingPath();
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
  }, [editingPath, creatingFolder, searchResults, handleCancel, startEditingPath, showHidden, currentPath, loadDir]);

  const activeSourceEntries = searchResults ?? listing?.entries ?? [];
  const canConfirm = isSaveMode
    ? saveFileName.trim().length > 0 && currentPath.length > 0
    : isFolderMode
      ? currentPath.length > 0
      : selectedPaths.length > 0 &&
        selectedPaths.every((p) => {
          const found = activeSourceEntries.find((e) => e.path === p);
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
    <div className="relative h-screen w-screen overflow-hidden">
      <WallpaperBackdrop />
      <div
        className="relative z-10 flex h-screen w-screen flex-col overflow-hidden"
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

          {/* Breadcrumbs / Editable Path Bar */}
          <div
            onClick={() => {
              if (!editingPath) {
                startEditingPath();
              }
            }}
            className="flex min-h-8 min-w-0 flex-1 cursor-text items-center gap-1 overflow-hidden rounded-md border px-2 py-1 text-xs"
            style={{
              backgroundColor: 'var(--surface-canvas)',
              borderColor: editingPath ? 'var(--accent)' : 'var(--border-subtle)',
            }}
          >
            {editingPath ? (
              <input
                ref={pathInputRef}
                type="text"
                value={draftPath}
                onChange={(e) => setDraftPath(e.target.value)}
                onBlur={() => setEditingPath(false)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    void handlePathSubmit();
                  } else if (e.key === 'Escape') {
                    e.preventDefault();
                    e.stopPropagation();
                    setDraftPath(currentPath);
                    setEditingPath(false);
                  }
                }}
                placeholder="/ruta/o/nombre..."
                aria-label="Ruta escrita o búsqueda"
                className="w-full bg-transparent font-mono text-xs outline-none"
                style={{ color: 'var(--text-primary)' }}
              />
            ) : (
              <>
                <nav
                  aria-label="Ruta actual"
                  className="ferrum-scroll flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto"
                  onClick={(e) => e.stopPropagation()}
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
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    startEditingPath();
                  }}
                  title="Editar ruta (Ctrl+L)"
                  aria-label="Editar ruta"
                  className="ferrum-hoverable inline-flex h-5 w-5 shrink-0 items-center justify-center rounded"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <Pencil className="h-3 w-3" aria-hidden="true" />
                </button>
              </>
            )}
          </div>

          {/* Quick filter + Enter deep search */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (searchQuery.trim()) {
                void runPickerSearch(currentPath || '/', searchQuery.trim());
              }
            }}
            className="relative flex w-56 items-center"
          >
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
              placeholder="Filtrar o Enter para buscar..."
              aria-label="Filtrar o presionar Enter para buscar"
              className="w-full rounded-md border py-1 pl-8 pr-7 text-xs outline-none"
              style={{
                backgroundColor: 'var(--surface-canvas)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
            {searchQuery || searchResults !== null ? (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSearchResults(null);
                  setActiveSearchQuery('');
                }}
                aria-label="Limpiar búsqueda"
                className="ferrum-hoverable absolute right-1.5 inline-flex h-5 w-5 items-center justify-center rounded"
                style={{ color: 'var(--text-muted)' }}
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            ) : null}
          </form>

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
        {/* Resizable Sidebar */}
        <div
          className="relative hidden h-full shrink-0 sm:flex"
          style={{ width: `${sidebarWidth}px` }}
        >
          <aside
            className="ferrum-scroll h-full w-full overflow-y-auto border-r p-2.5"
            style={{ backgroundColor: 'var(--surface-base)', borderColor: 'var(--border-subtle)' }}
          >
            <p className="px-2 pb-1.5 text-2xs font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>
              Lugares
            </p>
            <ul className="space-y-0.5 text-xs">
              {places.map((place) => {
                const active = currentPath === place.path && searchResults === null;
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

            {drives.length > 0 ? (
              <>
                <p
                  className="mt-4 px-2 pb-1.5 text-2xs font-semibold uppercase"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Unidades
                </p>
                <ul className="space-y-0.5 text-xs">
                  {drives.map((drive) => {
                    const active =
                      drive.isMounted &&
                      currentPath === drive.mountPoint &&
                      searchResults === null;
                    const isBusy = busyDriveId === drive.id;
                    return (
                      <li key={drive.id}>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleOpenOrMountDrive(drive)}
                          title={
                            drive.isMounted
                              ? drive.mountPoint
                              : `Montar y abrir ${drive.name}`
                          }
                          className="ferrum-hoverable flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left"
                          style={{
                            backgroundColor: active ? 'var(--surface-selected)' : 'transparent',
                            color: active
                              ? 'var(--accent-text)'
                              : drive.isMounted
                                ? 'var(--text-secondary)'
                                : 'var(--text-muted)',
                            fontWeight: active ? 600 : 400,
                          }}
                        >
                          {isBusy ? (
                            <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" aria-hidden="true" />
                          ) : (
                            <HardDrive className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          )}
                          <span className="min-w-0 flex-1 truncate">{drive.name}</span>
                          {!drive.isMounted ? (
                            <span className="shrink-0 text-2xs opacity-75">Montar</span>
                          ) : null}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </>
            ) : null}
          </aside>
          <div
            {...sidebarHandleProps}
            className="group/resize absolute top-0 right-0 z-10 flex h-full w-2 translate-x-1/2 cursor-col-resize items-center justify-center outline-none"
          >
            <span
              aria-hidden="true"
              className={`h-full w-0.5 transition-colors ${
                sidebarDragging
                  ? 'bg-[var(--accent)]'
                  : 'bg-transparent group-hover/resize:bg-[var(--accent)] group-focus-visible/resize:bg-[var(--accent)]'
              }`}
            />
          </div>
        </div>

        {/* File list */}
        <main className="ferrum-scroll flex min-w-0 flex-1 flex-col overflow-y-auto">
          {searchResults !== null ? (
            <div
              className="flex shrink-0 items-center justify-between gap-2 border-b px-4 py-1.5 text-xs"
              style={{
                backgroundColor: 'var(--surface-panel)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <span className="truncate">
                Resultados de búsqueda para &quot;{activeSearchQuery}&quot; ({visibleEntries.length})
              </span>
              <button
                type="button"
                onClick={() => {
                  setSearchResults(null);
                  setActiveSearchQuery('');
                }}
                className="ferrum-hoverable shrink-0 rounded-md border px-2 py-0.5 text-2xs font-medium"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              >
                Volver a carpeta
              </button>
            </div>
          ) : null}

          {loading || searching ? (
            <div className="flex h-full items-center justify-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>{searching ? 'Buscando archivos...' : 'Cargando carpeta...'}</span>
            </div>
          ) : error ? (
            <div className="flex h-full items-center justify-center p-6 text-center text-xs" style={{ color: 'var(--danger)' }}>
              {error}
            </div>
          ) : visibleEntries.length === 0 ? (
            <div className="flex h-full items-center justify-center p-6 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
              {searchResults !== null
                ? `No se encontraron resultados para "${activeSearchQuery}".`
                : isFolderMode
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
                  const parentDir =
                    searchResults !== null
                      ? entry.path.slice(0, entry.path.lastIndexOf('/')) || '/'
                      : null;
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
                          <div className="min-w-0">
                            <span className="block truncate font-medium" style={{ color: 'var(--text-primary)' }}>
                              {entry.name}
                            </span>
                            {parentDir ? (
                              <span
                                className="block truncate font-mono text-2xs"
                                style={{ color: 'var(--text-muted)' }}
                              >
                                {parentDir}
                              </span>
                            ) : null}
                          </div>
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
    </div>
  );
}
