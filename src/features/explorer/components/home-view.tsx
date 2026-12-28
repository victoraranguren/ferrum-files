import { Folder, HardDrive, Loader2, PieChart, Plug, Sparkles, Unplug } from 'lucide-react';
import type { DriveInfo, PlaceItem } from '@/shared/types/file-system';
import { formatBytes } from '@/shared/lib/format';

interface HomeViewProps {
  places: PlaceItem[];
  drives: DriveInfo[];
  busyDriveId?: string | null;
  onNavigate: (path: string) => void;
  onOpenDrive: (drive: DriveInfo) => void;
  onUnmountDrive: (drive: DriveInfo) => void;
  onInspectPath: (path: string) => void;
  onOpenCleaner: () => void;
}

export function HomeView({
  places,
  drives,
  busyDriveId = null,
  onNavigate,
  onOpenDrive,
  onUnmountDrive,
  onInspectPath,
  onOpenCleaner,
}: HomeViewProps) {
  return (
    <div className="ferrum-scroll h-full overflow-y-auto px-6 py-5">
      <div className="mx-auto max-w-5xl space-y-7">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-lg font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              Inicio
            </h1>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
              Acceso rápido a tus carpetas, estado de almacenamiento y limpieza en Rust.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenCleaner}
            className="ferrum-btn inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold text-white"
            style={{ backgroundColor: 'var(--warning)' }}
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Abrir Limpiador Inteligente
          </button>
        </header>

        {/* Drives */}
        <section className="space-y-3">
          <h2 className="text-xs font-semibold tracking-wider uppercase" style={{ color: 'var(--text-secondary)' }}>
            Unidades de almacenamiento
          </h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {drives.map((drive) => {
              const isBusy = busyDriveId === drive.id;
              const barColor =
                drive.usagePercent >= 90
                  ? 'var(--danger)'
                  : drive.usagePercent >= 75
                    ? 'var(--warning)'
                    : 'var(--accent)';
              const subtitle = drive.isMounted
                ? `${drive.mountPoint}${drive.fsType ? ` · ${drive.fsType}` : ''}`
                : `${drive.model ?? drive.devicePath ?? 'Unidad'}${drive.fsType ? ` · ${drive.fsType}` : ''}`;

              return (
                <div
                  key={drive.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border p-4"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: 'var(--surface-card)',
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => onOpenDrive(drive)}
                      className="flex min-w-0 items-center gap-2.5 text-left"
                    >
                      <div
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                        style={{ backgroundColor: 'var(--surface-hover)' }}
                      >
                        {isBusy ? (
                          <Loader2
                            className="h-4 w-4 animate-spin"
                            style={{ color: 'var(--accent-text)' }}
                            aria-hidden="true"
                          />
                        ) : (
                          <HardDrive
                            className="h-4 w-4"
                            style={{
                              color: drive.isMounted
                                ? 'var(--accent-text)'
                                : 'var(--text-muted)',
                            }}
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                          {drive.name}
                        </p>
                        <p className="truncate font-mono text-2xs" style={{ color: 'var(--text-muted)' }}>
                          {subtitle}
                        </p>
                      </div>
                    </button>
                  </div>

                  {drive.isMounted ? (
                    <>
                      <div className="space-y-1.5">
                        <div
                          className="h-2 w-full overflow-hidden rounded-full"
                          style={{ backgroundColor: 'var(--surface-hover)' }}
                        >
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.min(100, drive.usagePercent)}%`,
                              backgroundColor: barColor,
                            }}
                          />
                        </div>
                        <div
                          className="tabular-nums flex items-center justify-between text-xs"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          <span>{formatBytes(drive.availableBytes)} disponibles</span>
                          <span>de {formatBytes(drive.totalBytes)}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenDrive(drive)}
                          className="ferrum-btn ferrum-hoverable flex-1 rounded-lg border px-3 py-1.5 text-xs font-medium"
                          style={{
                            borderColor: 'var(--border-subtle)',
                            backgroundColor: 'var(--surface-elevated)',
                            color: 'var(--text-primary)',
                          }}
                        >
                          Explorar
                        </button>
                        <button
                          type="button"
                          onClick={() => onInspectPath(drive.mountPoint)}
                          className="ferrum-btn ferrum-hoverable inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium"
                          style={{
                            borderColor: 'var(--border-subtle)',
                            backgroundColor: 'var(--surface-elevated)',
                            color: 'var(--accent-text)',
                          }}
                        >
                          <PieChart className="h-3.5 w-3.5" aria-hidden="true" />
                          Peso
                        </button>
                        {drive.canUnmount ? (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => onUnmountDrive(drive)}
                            title={`Desmontar ${drive.name}`}
                            aria-label={`Desmontar ${drive.name}`}
                            className="ferrum-btn ferrum-hoverable inline-flex items-center justify-center rounded-lg border px-2.5 py-1.5 text-xs font-medium"
                            style={{
                              borderColor: 'var(--border-subtle)',
                              backgroundColor: 'var(--surface-elevated)',
                              color: 'var(--text-secondary)',
                            }}
                          >
                            {isBusy ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                            ) : (
                              <Unplug className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                          </button>
                        ) : null}
                      </div>
                    </>
                  ) : (
                    <>
                      <div
                        className="tabular-nums flex items-center justify-between text-xs"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        <span>{formatBytes(drive.totalBytes)}</span>
                        <span style={{ color: 'var(--text-muted)' }}>Sin montar</span>
                      </div>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => onOpenDrive(drive)}
                        className="ferrum-btn inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white"
                        style={{ backgroundColor: 'var(--accent)' }}
                      >
                        {isBusy ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                            Montando...
                          </>
                        ) : (
                          <>
                            <Plug className="h-3.5 w-3.5" aria-hidden="true" />
                            Montar y explorar
                          </>
                        )}
                      </button>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Quick access places */}
        <section className="space-y-3">
          <h2 className="text-xs font-semibold tracking-wider uppercase" style={{ color: 'var(--text-secondary)' }}>
            Acceso rápido
          </h2>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
            {places.map((place) => (
              <div
                key={place.id}
                className="group flex items-center justify-between gap-2 rounded-xl border p-3"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--surface-card)',
                }}
              >
                <button
                  type="button"
                  onClick={() => onNavigate(place.path)}
                  className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                >
                  <Folder className="h-5 w-5 shrink-0" style={{ color: '#f59e0b' }} aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {place.label}
                    </p>
                    <p className="truncate font-mono text-2xs" style={{ color: 'var(--text-muted)' }}>
                      {place.path}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onInspectPath(place.path)}
                  title={`Ver distribución de espacio de ${place.label}`}
                  aria-label={`Ver peso de ${place.label}`}
                  className="ferrum-btn ferrum-hoverable inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <PieChart className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
