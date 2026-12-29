import {
  Code2,
  Download,
  FileText,
  Film,
  HardDrive,
  Home,
  Image as ImageIcon,
  Loader2,
  Monitor,
  Music,
  PieChart,
  Pin,
  PinOff,
  Plug,
  Sparkles,
  Trash2,
  Unplug,
} from 'lucide-react';
import type { DriveInfo, PlaceItem } from '@/shared/types/file-system';
import { formatBytes } from '@/shared/lib/format';
import { useResizableSidebar } from '@/shared/hooks/use-resizable-sidebar';
import type { PaneViewMode } from '@/features/explorer/types/explorer';

interface SidebarProps {
  activeMode: PaneViewMode;
  activePath: string;
  places: PlaceItem[];
  drives: DriveInfo[];
  pinnedPaths?: Set<string>;
  busyDriveId?: string | null;
  cleanerScanning?: boolean;
  onGoHome: () => void;
  onGoCleaner: () => void;
  onNavigate: (path: string) => void;
  onUnpinPlace?: (path: string) => void;
  onOpenDrive: (drive: DriveInfo) => void;
  onUnmountDrive: (drive: DriveInfo) => void;
  onInspectPath: (path: string) => void;
}

function PlaceIcon({ icon }: { icon: string }) {
  const cls = 'h-4 w-4 shrink-0';
  switch (icon) {
    case 'home':
      return <Home className={cls} style={{ color: 'var(--accent-text)' }} aria-hidden="true" />;
    case 'monitor':
      return <Monitor className={cls} style={{ color: '#38bdf8' }} aria-hidden="true" />;
    case 'download':
      return <Download className={cls} style={{ color: '#10b981' }} aria-hidden="true" />;
    case 'file-text':
      return <FileText className={cls} style={{ color: '#60a5fa' }} aria-hidden="true" />;
    case 'image':
      return <ImageIcon className={cls} style={{ color: '#ec4899' }} aria-hidden="true" />;
    case 'music':
      return <Music className={cls} style={{ color: '#14b8a6' }} aria-hidden="true" />;
    case 'film':
      return <Film className={cls} style={{ color: '#8b5cf6' }} aria-hidden="true" />;
    case 'code':
      return <Code2 className={cls} style={{ color: '#f97316' }} aria-hidden="true" />;
    case 'trash':
      return <Trash2 className={cls} style={{ color: 'var(--text-muted)' }} aria-hidden="true" />;
    case 'pin':
      return <Pin className={cls} style={{ color: 'var(--accent-text)' }} aria-hidden="true" />;
    default:
      return <HardDrive className={cls} style={{ color: 'var(--text-secondary)' }} aria-hidden="true" />;
  }
}

function driveBarColor(percent: number): string {
  if (percent >= 90) return 'var(--danger)';
  if (percent >= 75) return 'var(--warning)';
  return 'var(--accent)';
}

export function Sidebar({
  activeMode,
  activePath,
  places,
  drives,
  pinnedPaths,
  busyDriveId = null,
  cleanerScanning = false,
  onGoHome,
  onGoCleaner,
  onNavigate,
  onUnpinPlace,
  onOpenDrive,
  onUnmountDrive,
  onInspectPath,
}: SidebarProps) {
  const { width, isDragging, handleProps } = useResizableSidebar({
    storageKey: 'ferrum-explorer-sidebar-width',
    defaultWidth: 240,
    minWidth: 170,
    maxWidth: 420,
  });

  return (
    <div className="relative flex h-full shrink-0" style={{ width: `${width}px` }}>
      <aside
        aria-label="Lugares y unidades"
        className="ferrum-scroll flex h-full w-full flex-col gap-5 overflow-y-auto border-r px-2.5 py-3"
        style={{
          backgroundColor: 'var(--surface-panel)',
          borderColor: 'var(--border-subtle)',
        }}
      >
      {/* Core views */}
      <section className="space-y-0.5">
        <button
          type="button"
          onClick={onGoHome}
          className="ferrum-btn ferrum-hoverable flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium"
          style={{
            backgroundColor: activeMode === 'home' ? 'var(--surface-selected)' : 'transparent',
            color: activeMode === 'home' ? 'var(--accent-text)' : 'var(--text-primary)',
          }}
        >
          <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Inicio</span>
        </button>

        <button
          type="button"
          onClick={onGoCleaner}
          className="ferrum-btn ferrum-hoverable flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium"
          style={{
            backgroundColor: activeMode === 'cleaner' ? 'rgba(249, 115, 22, 0.16)' : 'transparent',
            color: activeMode === 'cleaner' ? 'var(--warning)' : 'var(--text-primary)',
          }}
        >
          <Sparkles className="h-4 w-4 shrink-0" style={{ color: 'var(--warning)' }} aria-hidden="true" />
          <span className="flex-1 truncate">Limpiador PC</span>
          {cleanerScanning ? (
            <Loader2
              className="h-3.5 w-3.5 shrink-0 animate-spin"
              style={{ color: 'var(--warning)' }}
              aria-label="Escaneando en segundo plano"
            />
          ) : null}
        </button>
      </section>

      {/* Dolphin Places */}
      <section className="space-y-1">
        <h2
          className="px-2.5 text-2xs font-semibold tracking-wider uppercase"
          style={{ color: 'var(--text-muted)' }}
        >
          Lugares
        </h2>
        <div className="space-y-0.5">
          {places.map((place) => {
            const selected = activeMode === 'directory' && activePath === place.path;
            const userPinned = Boolean(pinnedPaths?.has(place.path) && place.id.startsWith('pin:'));
            return (
              <div key={place.id} className="group flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => onNavigate(place.path)}
                  className="ferrum-btn ferrum-hoverable flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium"
                  style={{
                    backgroundColor: selected ? 'var(--surface-selected)' : 'transparent',
                    color: selected ? 'var(--accent-text)' : 'var(--text-primary)',
                  }}
                >
                  <PlaceIcon icon={place.icon} />
                  <span className="truncate">{place.label}</span>
                </button>
                {userPinned && onUnpinPlace ? (
                  <button
                    type="button"
                    onClick={() => onUnpinPlace(place.path)}
                    title={`Quitar ${place.label} de Lugares`}
                    aria-label={`Quitar ${place.label} de Lugares`}
                    className="ferrum-hoverable inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <PinOff className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => onInspectPath(place.path)}
                  title={`Ver distribución de peso de ${place.label}`}
                  aria-label={`Analizar peso de ${place.label}`}
                  className="ferrum-hoverable inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <PieChart className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Drives with usage bars */}
      <section className="space-y-1.5">
        <h2
          className="px-2.5 text-2xs font-semibold tracking-wider uppercase"
          style={{ color: 'var(--text-muted)' }}
        >
          Unidades
        </h2>
        <div className="space-y-1.5">
          {drives.map((drive) => {
            const selected =
              drive.isMounted &&
              activeMode === 'directory' &&
              activePath === drive.mountPoint;
            const isBusy = busyDriveId === drive.id;
            return (
              <div
                key={drive.id}
                className="rounded-lg border p-2"
                style={{
                  borderColor: selected ? 'var(--accent)' : 'var(--border-subtle)',
                  backgroundColor: selected ? 'var(--surface-selected)' : 'var(--surface-card)',
                }}
              >
                <div className="flex items-center justify-between gap-1">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => onOpenDrive(drive)}
                    title={
                      drive.isMounted
                        ? `Abrir ${drive.name} (${drive.mountPoint})`
                        : `Montar y abrir ${drive.name}`
                    }
                    className="flex min-w-0 flex-1 items-center gap-2 text-left"
                  >
                    {isBusy ? (
                      <Loader2
                        className="h-3.5 w-3.5 shrink-0 animate-spin"
                        style={{ color: 'var(--accent-text)' }}
                        aria-hidden="true"
                      />
                    ) : (
                      <HardDrive
                        className="h-3.5 w-3.5 shrink-0"
                        style={{
                          color: drive.isMounted
                            ? 'var(--text-secondary)'
                            : 'var(--text-muted)',
                        }}
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className="truncate text-xs font-medium"
                      style={{
                        color: drive.isMounted
                          ? 'var(--text-primary)'
                          : 'var(--text-secondary)',
                      }}
                    >
                      {drive.name}
                    </span>
                  </button>

                  <div className="flex shrink-0 items-center gap-0.5">
                    {drive.isMounted ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onInspectPath(drive.mountPoint)}
                          title={`Analizar distribución de ${drive.name}`}
                          aria-label={`Analizar peso de ${drive.name}`}
                          className="ferrum-hoverable inline-flex h-6 w-6 shrink-0 items-center justify-center rounded"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          <PieChart className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        {drive.canUnmount ? (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => onUnmountDrive(drive)}
                            title={`Desmontar ${drive.name}`}
                            aria-label={`Desmontar ${drive.name}`}
                            className="ferrum-hoverable inline-flex h-6 w-6 shrink-0 items-center justify-center rounded"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            <Unplug className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        ) : null}
                      </>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => onOpenDrive(drive)}
                        title={`Montar ${drive.name}`}
                        aria-label={`Montar ${drive.name}`}
                        className="ferrum-hoverable inline-flex h-6 w-6 shrink-0 items-center justify-center rounded"
                        style={{ color: 'var(--accent-text)' }}
                      >
                        <Plug className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                {drive.isMounted ? (
                  <>
                    <div
                      className="mt-2 h-1.5 w-full overflow-hidden rounded-full"
                      style={{ backgroundColor: 'var(--surface-hover)' }}
                    >
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.min(100, drive.usagePercent)}%`,
                          backgroundColor: driveBarColor(drive.usagePercent),
                        }}
                      />
                    </div>

                    <div
                      className="tabular-nums mt-1 flex items-center justify-between text-2xs"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <span>{formatBytes(drive.availableBytes)} libres</span>
                      <span>{drive.usagePercent.toFixed(0)}%</span>
                    </div>
                  </>
                ) : (
                  <div
                    className="tabular-nums mt-1 flex items-center justify-between gap-2 text-2xs"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <span className="truncate">
                      {isBusy ? 'Montando...' : `Sin montar · ${formatBytes(drive.totalBytes)}`}
                    </span>
                    {drive.fsType ? (
                      <span className="shrink-0 uppercase">{drive.fsType}</span>
                    ) : null}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
      </aside>
      <div
        {...handleProps}
        className="group/resize absolute top-0 right-0 z-10 flex h-full w-2 translate-x-1/2 cursor-col-resize items-center justify-center outline-none"
      >
        <span
          aria-hidden="true"
          className={`h-full w-0.5 transition-colors ${
            isDragging
              ? 'bg-[var(--accent)]'
              : 'bg-transparent group-hover/resize:bg-[var(--accent)] group-focus-visible/resize:bg-[var(--accent)]'
          }`}
        />
      </div>
    </div>
  );
}
