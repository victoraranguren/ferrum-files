import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowUp,
  ChevronRight,
  Eye,
  EyeOff,
  Folder,
  FolderOpen,
  HardDrive,
  Loader2,
} from 'lucide-react';
import type { DirectoryListing, DriveInfo, PlaceItem } from '@/shared/types/file-system';
import { ModalDialog } from '@/shared/components/modal-dialog';
import { listCleanerDirectory } from '@/features/pc-cleaner/services/cleaner-ipc';

interface FolderSelectorProps {
  value: string;
  places: PlaceItem[];
  drives: DriveInfo[];
  disabled?: boolean;
  onChange: (path: string) => void;
}

function shortLabelFromPath(path: string): string {
  if (path === '/') return 'Sistema (/)';
  const clean = path.replace(/\/+$/, '');
  const parts = clean.split('/');
  return parts[parts.length - 1] || path;
}

export function FolderSelector({
  value,
  places,
  drives,
  disabled = false,
  onChange,
}: FolderSelectorProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [browsePath, setBrowsePath] = useState('');
  const [selectedFolder, setSelectedFolder] = useState<string>('');
  const [listing, setListing] = useState<DirectoryListing | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showHidden, setShowHidden] = useState(false);

  const selectablePlaces = useMemo(
    () => places.filter((p) => p.icon !== 'trash'),
    [places],
  );
  const mountedDrives = useMemo(
    () => drives.filter((d) => d.isMounted && d.mountPoint),
    [drives],
  );

  const isKnownOption = useMemo(() => {
    if (!value) return true;
    return (
      selectablePlaces.some((p) => p.path === value) ||
      mountedDrives.some((d) => d.mountPoint === value)
    );
  }, [value, selectablePlaces, mountedDrives]);

  const loadFolder = useCallback(
    async (path: string, hiddenOverride?: boolean) => {
      const hidden = hiddenOverride ?? showHidden;
      setLoading(true);
      setError(null);
      try {
        const result = await listCleanerDirectory(path, hidden);
        setListing(result);
        setBrowsePath(result.path);
        setSelectedFolder(result.path);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'No se pudo abrir la carpeta');
      } finally {
        setLoading(false);
      }
    },
    [showHidden],
  );

  useEffect(() => {
    if (!modalOpen) return;
    const start = value || selectablePlaces[0]?.path || '/';
    void loadFolder(start);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalOpen]);

  const subfolders = useMemo(
    () =>
      (listing?.entries ?? [])
        .filter((entry) => entry.isDir)
        .sort((a, b) => a.name.localeCompare(b.name, 'es', { numeric: true })),
    [listing],
  );

  const handleConfirm = () => {
    const finalPath = selectedFolder || browsePath;
    if (finalPath) {
      onChange(finalPath);
    }
    setModalOpen(false);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <label className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
        <span>Carpeta objetivo:</span>
        <select
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          aria-label="Carpeta objetivo para escanear"
          className="max-w-[260px] rounded-lg border px-2.5 py-1.5 text-xs font-medium"
          style={{
            borderColor: 'var(--border-strong)',
            backgroundColor: 'var(--surface-panel)',
            color: 'var(--text-primary)',
          }}
        >
          {!isKnownOption && value ? (
            <option value={value}>
              {shortLabelFromPath(value)} ({value})
            </option>
          ) : null}

          {selectablePlaces.length > 0 ? (
            <optgroup label="Lugares">
              {selectablePlaces.map((place) => (
                <option key={place.id} value={place.path}>
                  {place.label}
                </option>
              ))}
            </optgroup>
          ) : null}

          {mountedDrives.length > 0 ? (
            <optgroup label="Unidades">
              {mountedDrives.map((drive) => (
                <option key={drive.id} value={drive.mountPoint}>
                  {drive.name}
                </option>
              ))}
            </optgroup>
          ) : null}
        </select>
      </label>

      <button
        type="button"
        disabled={disabled}
        onClick={() => setModalOpen(true)}
        className="ferrum-btn ferrum-hoverable inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium"
        style={{
          borderColor: 'var(--border-strong)',
          backgroundColor: 'var(--surface-card)',
          color: 'var(--text-primary)',
        }}
      >
        <FolderOpen className="h-3.5 w-3.5" style={{ color: 'var(--accent-text)' }} aria-hidden="true" />
        Explorar...
      </button>

      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Elegir carpeta para escanear"
        subtitle={selectedFolder || browsePath || undefined}
        widthClass="w-[min(92vw,680px)]"
        footer={
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            <span
              className="min-w-0 flex-1 truncate font-mono text-2xs"
              style={{ color: 'var(--text-muted)' }}
              title={selectedFolder || browsePath}
            >
              {selectedFolder || browsePath}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="ferrum-btn ferrum-hoverable rounded-lg border px-3.5 py-1.5 text-xs font-medium"
                style={{
                  borderColor: 'var(--border-strong)',
                  backgroundColor: 'var(--surface-panel)',
                  color: 'var(--text-primary)',
                }}
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={!selectedFolder && !browsePath}
                onClick={handleConfirm}
                className="ferrum-btn rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                Seleccionar carpeta
              </button>
            </div>
          </div>
        }
      >
        <div className="flex h-[380px] flex-col gap-3">
          {/* Navigation row */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!listing?.parentPath}
              onClick={() => {
                if (listing?.parentPath) void loadFolder(listing.parentPath);
              }}
              aria-label="Subir carpeta"
              className="ferrum-btn ferrum-hoverable inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
            >
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <nav
              aria-label="Ruta del selector"
              className="ferrum-scroll flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto rounded-md border px-2 py-1 text-xs"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--surface-canvas)',
              }}
            >
              {(listing?.breadcrumbs ?? []).map((crumb, idx, arr) => (
                <span key={crumb.path} className="inline-flex shrink-0 items-center">
                  <button
                    type="button"
                    onClick={() => void loadFolder(crumb.path)}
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
              aria-pressed={showHidden}
              onClick={() => {
                const next = !showHidden;
                setShowHidden(next);
                if (browsePath) void loadFolder(browsePath, next);
              }}
              title="Mostrar carpetas ocultas"
              aria-label="Mostrar carpetas ocultas"
              className="ferrum-btn ferrum-hoverable inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
            >
              {showHidden ? (
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="flex min-h-0 flex-1 overflow-hidden rounded-lg border" style={{ borderColor: 'var(--border-subtle)' }}>
            {/* Quick places sidebar */}
            <aside
              className="ferrum-scroll hidden w-44 shrink-0 overflow-y-auto border-r p-2 sm:block"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--surface-panel)',
              }}
            >
              <p className="px-2 pb-1 text-2xs font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>
                Lugares
              </p>
              <ul className="space-y-0.5 text-xs">
                {selectablePlaces.map((place) => (
                  <li key={place.id}>
                    <button
                      type="button"
                      onClick={() => void loadFolder(place.path)}
                      className="ferrum-hoverable flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left"
                      style={{
                        backgroundColor:
                          browsePath === place.path ? 'var(--surface-selected)' : 'transparent',
                        color:
                          browsePath === place.path ? 'var(--accent-text)' : 'var(--text-secondary)',
                      }}
                    >
                      <Folder className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{place.label}</span>
                    </button>
                  </li>
                ))}
              </ul>

              {mountedDrives.length > 0 ? (
                <>
                  <p className="mt-3 px-2 pb-1 text-2xs font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>
                    Unidades
                  </p>
                  <ul className="space-y-0.5 text-xs">
                    {mountedDrives.map((drive) => (
                      <li key={drive.id}>
                        <button
                          type="button"
                          onClick={() => void loadFolder(drive.mountPoint)}
                          className="ferrum-hoverable flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left"
                          style={{
                            backgroundColor:
                              browsePath === drive.mountPoint
                                ? 'var(--surface-selected)'
                                : 'transparent',
                            color:
                              browsePath === drive.mountPoint
                                ? 'var(--accent-text)'
                                : 'var(--text-secondary)',
                          }}
                        >
                          <HardDrive className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span className="truncate">{drive.name}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </aside>

            {/* Subfolders list */}
            <div
              className="ferrum-scroll min-w-0 flex-1 overflow-y-auto p-1.5"
              style={{ backgroundColor: 'var(--surface-canvas)' }}
            >
              {loading ? (
                <div className="flex h-full items-center justify-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Cargando carpetas...
                </div>
              ) : error ? (
                <div className="flex h-full items-center justify-center p-4 text-center text-xs" style={{ color: 'var(--danger)' }}>
                  {error}
                </div>
              ) : subfolders.length === 0 ? (
                <div className="flex h-full items-center justify-center p-4 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
                  No hay subcarpetas aquí. Puedes seleccionar esta carpeta.
                </div>
              ) : (
                <ul className="space-y-0.5 text-xs">
                  {subfolders.map((folder) => {
                    const isSelected = selectedFolder === folder.path;
                    return (
                      <li key={folder.path}>
                        <button
                          type="button"
                          onClick={() => setSelectedFolder(folder.path)}
                          onDoubleClick={() => void loadFolder(folder.path)}
                          className="ferrum-hoverable flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left"
                          style={{
                            backgroundColor: isSelected ? 'var(--surface-selected)' : 'transparent',
                            color: isSelected ? 'var(--accent-text)' : 'var(--text-primary)',
                            fontWeight: isSelected ? 600 : 400,
                          }}
                        >
                          <Folder
                            className="h-4 w-4 shrink-0"
                            style={{ color: 'var(--accent)' }}
                            aria-hidden="true"
                          />
                          <span className="truncate">{folder.name}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
}
