import { useEffect, useId, useRef, useState } from 'react';
import { Minus, Plus, RotateCcw, SlidersHorizontal, Type, ZoomIn } from 'lucide-react';
import {
  DEFAULT_FONT_SIZE,
  DEFAULT_ZOOM,
  FONT_SIZE_PRESETS,
  MAX_FONT_SIZE,
  MAX_ZOOM,
  MIN_FONT_SIZE,
  MIN_ZOOM,
  ZOOM_STEP,
} from '@/core/appearance/use-appearance';

interface AppearancePopoverProps {
  zoom: number;
  fontSize: number;
  isDefault: boolean;
  onChangeZoom: (zoom: number) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  onChangeFontSize: (size: number) => void;
  onIncreaseFontSize: () => void;
  onDecreaseFontSize: () => void;
  onResetFontSize: () => void;
  onResetAll: () => void;
}

export function AppearancePopover({
  zoom,
  fontSize,
  isDefault,
  onChangeZoom,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onChangeFontSize,
  onIncreaseFontSize,
  onDecreaseFontSize,
  onResetFontSize,
  onResetAll,
}: AppearancePopoverProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const panelId = useId();
  const zoomSliderId = useId();
  const fontSliderId = useId();

  useEffect(() => {
    if (!open) return;

    const handleMouseDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-haspopup="dialog"
        onClick={() => setOpen((prev) => !prev)}
        title="Ajustar zoom y tamaño de letra"
        className="ferrum-btn ferrum-hoverable inline-flex h-7 items-center gap-1.5 rounded-lg border px-2 text-2xs font-medium"
        style={{
          borderColor: open || !isDefault ? 'var(--border-strong)' : 'transparent',
          backgroundColor: open ? 'var(--surface-panel)' : 'transparent',
          color: open || !isDefault ? 'var(--text-primary)' : 'var(--text-secondary)',
        }}
      >
        <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="tabular-nums hidden sm:inline">
          {zoom}% · {fontSize}px
        </span>
      </button>

      {open ? (
        <div
          id={panelId}
          role="dialog"
          aria-label="Ajustes de zoom y tamaño de letra"
          className="ferrum-popover absolute top-full right-0 z-50 mt-1.5 w-76 rounded-xl border p-4 shadow-2xl"
          style={{
            backgroundColor: 'var(--surface-elevated)',
            borderColor: 'var(--border-strong)',
            color: 'var(--text-primary)',
          }}
        >
          <div
            className="flex items-center justify-between gap-2 border-b pb-3"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <span className="text-xs font-semibold">Zoom y tamaño de letra</span>
            <button
              type="button"
              disabled={isDefault}
              onClick={onResetAll}
              className="ferrum-btn ferrum-hoverable inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-2xs font-medium"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Restablecer
            </button>
          </div>

          <div className="mt-3.5 space-y-4">
            {/* Zoom section */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={zoomSliderId}
                  className="inline-flex items-center gap-1.5 text-2xs font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                  Zoom de interfaz
                </label>
                <button
                  type="button"
                  onClick={onResetZoom}
                  disabled={zoom === DEFAULT_ZOOM}
                  title="Restablecer zoom al 100%"
                  className="tabular-nums rounded px-1.5 py-0.5 text-2xs font-semibold transition-colors disabled:opacity-100"
                  style={{
                    color: zoom === DEFAULT_ZOOM ? 'var(--text-primary)' : 'var(--accent-text)',
                  }}
                >
                  {zoom}%
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={zoom <= MIN_ZOOM}
                  onClick={onZoomOut}
                  aria-label="Reducir zoom"
                  title="Reducir zoom (Ctrl+-)"
                  className="ferrum-btn ferrum-hoverable inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: 'var(--surface-card)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                <input
                  id={zoomSliderId}
                  type="range"
                  min={MIN_ZOOM}
                  max={MAX_ZOOM}
                  step={ZOOM_STEP}
                  value={zoom}
                  onChange={(e) => onChangeZoom(Number(e.target.value))}
                  aria-label="Nivel de zoom de interfaz"
                  className="ferrum-range min-w-0 flex-1"
                />

                <button
                  type="button"
                  disabled={zoom >= MAX_ZOOM}
                  onClick={onZoomIn}
                  aria-label="Aumentar zoom"
                  title="Aumentar zoom (Ctrl++)"
                  className="ferrum-btn ferrum-hoverable inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: 'var(--surface-card)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Font size section */}
            <div
              className="space-y-2 border-t pt-3.5"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={fontSliderId}
                  className="inline-flex items-center gap-1.5 text-2xs font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <Type className="h-3.5 w-3.5" aria-hidden="true" />
                  Tamaño de letra
                </label>
                <button
                  type="button"
                  onClick={onResetFontSize}
                  disabled={fontSize === DEFAULT_FONT_SIZE}
                  title={`Restablecer tamaño de letra a ${DEFAULT_FONT_SIZE}px`}
                  className="tabular-nums rounded px-1.5 py-0.5 text-2xs font-semibold transition-colors disabled:opacity-100"
                  style={{
                    color:
                      fontSize === DEFAULT_FONT_SIZE ? 'var(--text-primary)' : 'var(--accent-text)',
                  }}
                >
                  {fontSize} px
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={fontSize <= MIN_FONT_SIZE}
                  onClick={onDecreaseFontSize}
                  aria-label="Reducir tamaño de letra"
                  title="Reducir letra"
                  className="ferrum-btn ferrum-hoverable inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border text-2xs font-semibold"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: 'var(--surface-card)',
                    color: 'var(--text-primary)',
                  }}
                >
                  A-
                </button>

                <input
                  id={fontSliderId}
                  type="range"
                  min={MIN_FONT_SIZE}
                  max={MAX_FONT_SIZE}
                  step={1}
                  value={fontSize}
                  onChange={(e) => onChangeFontSize(Number(e.target.value))}
                  aria-label="Tamaño de letra en píxeles"
                  className="ferrum-range min-w-0 flex-1"
                />

                <button
                  type="button"
                  disabled={fontSize >= MAX_FONT_SIZE}
                  onClick={onIncreaseFontSize}
                  aria-label="Aumentar tamaño de letra"
                  title="Aumentar letra"
                  className="ferrum-btn ferrum-hoverable inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border text-2xs font-semibold"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: 'var(--surface-card)',
                    color: 'var(--text-primary)',
                  }}
                >
                  A+
                </button>
              </div>

              <div className="grid grid-cols-4 gap-1 pt-1">
                {FONT_SIZE_PRESETS.map((preset) => {
                  const active = fontSize === preset.size;
                  return (
                    <button
                      key={preset.size}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onChangeFontSize(preset.size)}
                      className="ferrum-btn ferrum-hoverable rounded-md border px-1.5 py-1 text-center text-2xs font-medium"
                      style={{
                        borderColor: active ? 'var(--accent)' : 'var(--border-subtle)',
                        backgroundColor: active ? 'var(--surface-selected)' : 'var(--surface-card)',
                        color: active ? 'var(--accent-text)' : 'var(--text-secondary)',
                      }}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="text-2xs" style={{ color: 'var(--text-muted)' }}>
              Atajos: Ctrl + / - / 0 o Ctrl + rueda del mouse para ajustar el zoom.
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
