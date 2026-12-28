import { Minus, Plus } from 'lucide-react';
import {
  DEFAULT_FONT_SIZE,
  DEFAULT_ZOOM,
  MAX_FONT_SIZE,
  MAX_ZOOM,
  MIN_FONT_SIZE,
  MIN_ZOOM,
  ZOOM_STEP,
} from '@/core/appearance/use-appearance';
import { formatBytes } from '@/shared/lib/format';

interface StatusBarProps {
  totalDirs: number;
  totalFiles: number;
  selectedCount: number;
  selectedBytes: number;
  freeBytes: number | null;
  statusMessage: string;
  zoom: number;
  fontSize: number;
  onChangeZoom: (zoom: number) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  onIncreaseFontSize: () => void;
  onDecreaseFontSize: () => void;
  onResetFontSize: () => void;
}

export function StatusBar({
  totalDirs,
  totalFiles,
  selectedCount,
  selectedBytes,
  freeBytes,
  statusMessage,
  zoom,
  fontSize,
  onChangeZoom,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onIncreaseFontSize,
  onDecreaseFontSize,
  onResetFontSize,
}: StatusBarProps) {
  return (
    <footer
      className="flex min-h-8 shrink-0 flex-wrap items-center justify-between gap-3 border-t px-3 py-1 text-2xs"
      style={{
        backgroundColor: 'var(--surface-panel)',
        borderColor: 'var(--border-subtle)',
        color: 'var(--text-secondary)',
      }}
    >
      <div className="tabular-nums flex items-center gap-2.5">
        <span>
          {totalDirs} carpeta{totalDirs === 1 ? '' : 's'}, {totalFiles} archivo
          {totalFiles === 1 ? '' : 's'}
        </span>
        {selectedCount > 0 ? (
          <>
            <span>·</span>
            <span style={{ color: 'var(--accent-text)' }}>
              {selectedCount} seleccionado{selectedCount === 1 ? '' : 's'}
              {selectedBytes > 0 ? ` (${formatBytes(selectedBytes)})` : ''}
            </span>
          </>
        ) : null}
      </div>

      <p
        role="status"
        aria-live="polite"
        className="min-w-0 flex-1 truncate text-center font-medium"
        style={{ color: 'var(--text-primary)' }}
      >
        {statusMessage}
      </p>

      <div className="tabular-nums flex shrink-0 items-center gap-2.5">
        {/* Inline font size quick control */}
        <div
          className="flex items-center gap-0.5"
          role="group"
          aria-label="Tamaño de letra rápido"
        >
          <button
            type="button"
            disabled={fontSize <= MIN_FONT_SIZE}
            onClick={onDecreaseFontSize}
            title="Reducir tamaño de letra"
            aria-label="Reducir tamaño de letra"
            className="ferrum-hoverable inline-flex h-6 items-center justify-center rounded px-1.5 font-semibold disabled:opacity-40"
            style={{ color: 'var(--text-secondary)' }}
          >
            A-
          </button>
          <button
            type="button"
            onClick={onResetFontSize}
            title={`Tamaño de letra actual (${fontSize}px). Clic para restablecer a ${DEFAULT_FONT_SIZE}px`}
            className="ferrum-hoverable min-w-[3.1ch] rounded px-1 py-0.5 text-center font-medium"
            style={{
              color:
                fontSize === DEFAULT_FONT_SIZE ? 'var(--text-secondary)' : 'var(--accent-text)',
            }}
          >
            {fontSize}px
          </button>
          <button
            type="button"
            disabled={fontSize >= MAX_FONT_SIZE}
            onClick={onIncreaseFontSize}
            title="Aumentar tamaño de letra"
            aria-label="Aumentar tamaño de letra"
            className="ferrum-hoverable inline-flex h-6 items-center justify-center rounded px-1.5 font-semibold disabled:opacity-40"
            style={{ color: 'var(--text-secondary)' }}
          >
            A+
          </button>
        </div>

        <span
          aria-hidden="true"
          className="h-3.5 border-l"
          style={{ borderColor: 'var(--border-subtle)' }}
        />

        {/* Inline Dolphin-style zoom slider */}
        <div
          className="flex items-center gap-1"
          role="group"
          aria-label="Control de zoom rápido"
        >
          <button
            type="button"
            disabled={zoom <= MIN_ZOOM}
            onClick={onZoomOut}
            title="Reducir zoom (Ctrl+-)"
            aria-label="Reducir zoom"
            className="ferrum-hoverable inline-flex h-6 w-6 items-center justify-center rounded disabled:opacity-40"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Minus className="h-3 w-3" aria-hidden="true" />
          </button>
          <input
            type="range"
            min={MIN_ZOOM}
            max={MAX_ZOOM}
            step={ZOOM_STEP}
            value={zoom}
            onChange={(e) => onChangeZoom(Number(e.target.value))}
            aria-label="Zoom de interfaz"
            className="ferrum-range hidden w-20 sm:block"
          />
          <button
            type="button"
            disabled={zoom >= MAX_ZOOM}
            onClick={onZoomIn}
            title="Aumentar zoom (Ctrl++)"
            aria-label="Aumentar zoom"
            className="ferrum-hoverable inline-flex h-6 w-6 items-center justify-center rounded disabled:opacity-40"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Plus className="h-3 w-3" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onResetZoom}
            title={`Zoom actual (${zoom}%). Clic para restablecer al ${DEFAULT_ZOOM}% (Ctrl+0)`}
            className="ferrum-hoverable min-w-[4.2ch] rounded px-1 py-0.5 text-right font-medium"
            style={{
              color: zoom === DEFAULT_ZOOM ? 'var(--text-secondary)' : 'var(--accent-text)',
            }}
          >
            {zoom}%
          </button>
        </div>

        {freeBytes !== null ? (
          <>
            <span
              aria-hidden="true"
              className="hidden h-3.5 border-l md:inline-block"
              style={{ borderColor: 'var(--border-subtle)' }}
            />
            <span className="hidden md:inline">Espacio libre: {formatBytes(freeBytes)}</span>
          </>
        ) : null}
      </div>
    </footer>
  );
}
