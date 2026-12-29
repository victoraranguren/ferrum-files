import { useMemo, useRef, useState } from 'react';
import { Check, ImagePlus, Palette, RotateCcw, Sparkles, Upload } from 'lucide-react';
import { ModalDialog } from '@/shared/components/modal-dialog';
import { THEME_PRESETS, type ThemeCategory } from '@/core/theme/themes';
import { STOCK_WALLPAPERS, localPathToMediaUrl } from '@/core/theme/wallpapers';
import {
  MAX_SURFACE_OPACITY,
  MAX_WALLPAPER_BLUR,
  MAX_WALLPAPER_BRIGHTNESS,
  MIN_SURFACE_OPACITY,
  MIN_WALLPAPER_BLUR,
  MIN_WALLPAPER_BRIGHTNESS,
  useTheme,
} from '@/core/theme/use-theme';

interface ThemeStudioModalProps {
  open: boolean;
  onClose: () => void;
}

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Formato de imagen no compatible'));
      img.onload = () => {
        const maxDim = 1920;
        const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
        const width = Math.max(1, Math.round(img.naturalWidth * scale));
        const height = Math.max(1, Math.round(img.naturalHeight * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('No se pudo procesar la imagen'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

type FilterCategory = 'all' | ThemeCategory;

const CATEGORY_TABS: ReadonlyArray<{ id: FilterCategory; label: string }> = [
  { id: 'all', label: 'Todos' },
  { id: 'classic', label: 'Clásicos' },
  { id: 'shonen', label: 'Shonen' },
  { id: 'seinen', label: 'Seinen' },
];

export function ThemeStudioModal({ open, onClose }: ThemeStudioModalProps) {
  const {
    config,
    isDefaultStyle,
    setPreset,
    setWallpaper,
    setCustomWallpaper,
    setSurfaceOpacity,
    setWallpaperBlur,
    setWallpaperBrightness,
    resetThemeConfig,
  } = useTheme();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [categoryFilter, setCategoryFilter] = useState<FilterCategory>('all');
  const [pairWallpaper, setPairWallpaper] = useState(true);
  const [customPathDraft, setCustomPathDraft] = useState(
    config.customWallpaper.startsWith('data:') ? '' : config.customWallpaper,
  );
  const [error, setError] = useState<string | null>(null);
  const [busyUpload, setBusyUpload] = useState(false);

  const visiblePresets = useMemo(
    () =>
      categoryFilter === 'all'
        ? THEME_PRESETS
        : THEME_PRESETS.filter((p) => p.category === categoryFilter),
    [categoryFilter],
  );

  const visibleWallpapers = useMemo(
    () =>
      categoryFilter === 'all'
        ? STOCK_WALLPAPERS
        : STOCK_WALLPAPERS.filter((w) => w.category === categoryFilter),
    [categoryFilter],
  );

  const hasWallpaper = config.wallpaperId !== 'none';
  const customPreviewUrl = config.customWallpaper
    ? localPathToMediaUrl(config.customWallpaper)
    : '';

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setBusyUpload(true);
    setError(null);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setCustomWallpaper(dataUrl);
      setCustomPathDraft('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cargar la imagen');
    } finally {
      setBusyUpload(false);
    }
  };

  const handleApplyPath = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customPathDraft.trim();
    if (!trimmed) return;
    setError(null);
    setCustomWallpaper(trimmed);
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Temas, fondos y transparencia"
      subtitle="Personaliza la paleta, elige una ilustración o imagen propia y ajusta el nivel de cristal."
      widthClass="w-[min(94vw,760px)]"
      footer={
        <div className="flex w-full items-center justify-between gap-2">
          <button
            type="button"
            disabled={isDefaultStyle}
            onClick={() => {
              resetThemeConfig();
              setCustomPathDraft('');
              setError(null);
            }}
            className="ferrum-btn ferrum-hoverable inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium"
            style={{
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--surface-panel)',
              color: 'var(--text-secondary)',
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Restablecer
          </button>
          <button
            type="button"
            onClick={onClose}
            className="ferrum-btn rounded-lg px-4 py-1.5 text-xs font-semibold text-white"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            Listo
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Category filter bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Categorías de temas"
            className="inline-flex items-center gap-1 rounded-lg border p-1"
            style={{
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--surface-card)',
            }}
          >
            {CATEGORY_TABS.map((tab) => {
              const active = categoryFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategoryFilter(tab.id)}
                  className="ferrum-btn rounded-md px-3 py-1 text-xs font-medium"
                  style={{
                    backgroundColor: active ? 'var(--surface-selected)' : 'transparent',
                    color: active ? 'var(--accent-text)' : 'var(--text-secondary)',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <label
            className="inline-flex cursor-pointer items-center gap-2 text-2xs"
            style={{ color: 'var(--text-secondary)' }}
          >
            <input
              type="checkbox"
              checked={pairWallpaper}
              onChange={(e) => setPairWallpaper(e.target.checked)}
              className="h-3.5 w-3.5"
            />
            Aplicar fondo del tema
          </label>
        </div>

        {/* 1. Color themes */}
        <section className="space-y-2.5">
          <h3
            className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Palette className="h-3.5 w-3.5" aria-hidden="true" />
            Tema de color
          </h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {visiblePresets.map((preset) => {
              const active = config.presetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    setPreset(preset.id, { applyRecommendedWallpaper: pairWallpaper })
                  }
                  className="ferrum-btn ferrum-hoverable flex flex-col gap-2 rounded-xl border p-2.5 text-left"
                  style={{
                    borderColor: active ? 'var(--accent)' : 'var(--border-subtle)',
                    backgroundColor: active ? 'var(--surface-selected)' : 'var(--surface-card)',
                  }}
                >
                  <div
                    className="flex h-10 w-full overflow-hidden rounded-lg border"
                    style={{
                      borderColor: 'rgba(128,128,128,0.2)',
                      backgroundColor: preset.swatch.bg,
                    }}
                  >
                    <div
                      className="h-full w-1/3"
                      style={{ backgroundColor: preset.swatch.panel }}
                    />
                    <div className="flex flex-1 items-center justify-center p-1.5">
                      <span
                        className="h-2 w-8 rounded-full"
                        style={{ backgroundColor: preset.swatch.accent }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-1">
                    <div className="min-w-0">
                      <span
                        className="block truncate text-xs font-medium"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {preset.name}
                      </span>
                      {preset.subtitle ? (
                        <span
                          className="block truncate text-2xs"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          {preset.subtitle}
                        </span>
                      ) : null}
                    </div>
                    {active ? (
                      <Check
                        className="h-3.5 w-3.5 shrink-0"
                        style={{ color: 'var(--accent-text)' }}
                        aria-hidden="true"
                      />
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. Wallpapers */}
        <section className="space-y-2.5">
          <h3
            className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Fondo de pantalla
          </h3>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {/* Solid / None */}
            <button
              type="button"
              aria-pressed={config.wallpaperId === 'none'}
              onClick={() => setWallpaper('none')}
              className="ferrum-btn ferrum-hoverable flex flex-col gap-1.5 rounded-xl border p-1.5 text-left"
              style={{
                borderColor:
                  config.wallpaperId === 'none' ? 'var(--accent)' : 'var(--border-subtle)',
                backgroundColor:
                  config.wallpaperId === 'none'
                    ? 'var(--surface-selected)'
                    : 'var(--surface-card)',
              }}
            >
              <div
                className="flex h-16 w-full items-center justify-center rounded-lg border text-2xs"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--surface-canvas)',
                  color: 'var(--text-muted)',
                }}
              >
                Sólido
              </div>
              <span
                className="truncate px-1 text-2xs font-medium"
                style={{ color: 'var(--text-primary)' }}
              >
                Sin fondo
              </span>
            </button>

            {/* Stock illustrated wallpapers */}
            {visibleWallpapers.map((wp) => {
              const active = config.wallpaperId === wp.id;
              return (
                <button
                  key={wp.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setWallpaper(wp.id)}
                  className="ferrum-btn ferrum-hoverable flex flex-col gap-1.5 rounded-xl border p-1.5 text-left"
                  style={{
                    borderColor: active ? 'var(--accent)' : 'var(--border-subtle)',
                    backgroundColor: active ? 'var(--surface-selected)' : 'var(--surface-card)',
                  }}
                >
                  <div
                    className="relative h-16 w-full overflow-hidden rounded-lg border"
                    style={{
                      borderColor: 'var(--border-subtle)',
                      backgroundImage: `url("${wp.dataUrl}")`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }}
                  >
                    {active ? (
                      <span
                        className="absolute top-1.5 right-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full text-white"
                        style={{ backgroundColor: 'var(--accent)' }}
                      >
                        <Check className="h-3 w-3" aria-hidden="true" />
                      </span>
                    ) : null}
                  </div>
                  <div className="min-w-0 px-1">
                    <span
                      className="block truncate text-2xs font-medium"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {wp.name}
                    </span>
                    {wp.series ? (
                      <span
                        className="block truncate text-2xs"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {wp.series}
                      </span>
                    ) : null}
                  </div>
                </button>
              );
            })}

            {/* Custom image */}
            <button
              type="button"
              aria-pressed={config.wallpaperId === 'custom'}
              onClick={() => {
                if (config.customWallpaper) {
                  setWallpaper('custom');
                } else {
                  fileInputRef.current?.click();
                }
              }}
              className="ferrum-btn ferrum-hoverable flex flex-col gap-1.5 rounded-xl border p-1.5 text-left"
              style={{
                borderColor:
                  config.wallpaperId === 'custom' ? 'var(--accent)' : 'var(--border-subtle)',
                backgroundColor:
                  config.wallpaperId === 'custom'
                    ? 'var(--surface-selected)'
                    : 'var(--surface-card)',
              }}
            >
              <div
                className="relative flex h-16 w-full items-center justify-center overflow-hidden rounded-lg border"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--surface-canvas)',
                  backgroundImage: customPreviewUrl
                    ? `url("${customPreviewUrl.replace(/"/g, '\\"')}")`
                    : undefined,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              >
                {!customPreviewUrl ? (
                  <ImagePlus
                    className="h-5 w-5"
                    style={{ color: 'var(--text-muted)' }}
                    aria-hidden="true"
                  />
                ) : null}
              </div>
              <span
                className="truncate px-1 text-2xs font-medium"
                style={{ color: 'var(--text-primary)' }}
              >
                Imagen propia
              </span>
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => void handleFileChange(e)}
            className="hidden"
          />

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              disabled={busyUpload}
              onClick={() => fileInputRef.current?.click()}
              className="ferrum-btn ferrum-hoverable inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium"
              style={{
                borderColor: 'var(--border-strong)',
                backgroundColor: 'var(--surface-card)',
                color: 'var(--text-primary)',
              }}
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              {busyUpload ? 'Cargando...' : 'Elegir imagen del equipo'}
            </button>

            <form onSubmit={handleApplyPath} className="flex min-w-[220px] flex-1 items-center gap-1.5">
              <input
                type="text"
                value={customPathDraft}
                onChange={(e) => setCustomPathDraft(e.target.value)}
                placeholder="/ruta/a/tu/fondo.jpg"
                aria-label="Ruta local de imagen de fondo"
                className="min-w-0 flex-1 rounded-lg border px-2.5 py-1.5 font-mono text-2xs outline-none"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--surface-panel)',
                  color: 'var(--text-primary)',
                }}
              />
              <button
                type="submit"
                disabled={!customPathDraft.trim()}
                className="ferrum-btn ferrum-hoverable rounded-lg border px-2.5 py-1.5 text-2xs font-medium"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--surface-card)',
                  color: 'var(--text-primary)',
                }}
              >
                Usar ruta
              </button>
            </form>
          </div>

          {error ? (
            <p className="text-2xs" style={{ color: 'var(--danger)' }}>
              {error}
            </p>
          ) : null}
        </section>

        {/* 3. Transparency & atmosphere sliders */}
        <section
          className="space-y-3 border-t pt-4"
          style={{
            borderColor: 'var(--border-subtle)',
            opacity: hasWallpaper ? 1 : 0.55,
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <h3
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'var(--text-secondary)' }}
            >
              Transparencia y ambiente
            </h3>
            {!hasWallpaper ? (
              <span className="text-2xs" style={{ color: 'var(--text-muted)' }}>
                Selecciona un fondo para activar la transparencia
              </span>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="space-y-1.5">
              <div className="flex items-center justify-between text-2xs">
                <span style={{ color: 'var(--text-secondary)' }}>Opacidad de paneles</span>
                <span className="tabular-nums font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {config.surfaceOpacity}%
                </span>
              </div>
              <input
                type="range"
                min={MIN_SURFACE_OPACITY}
                max={MAX_SURFACE_OPACITY}
                step={1}
                disabled={!hasWallpaper}
                value={config.surfaceOpacity}
                onChange={(e) => setSurfaceOpacity(Number(e.target.value))}
                className="ferrum-range w-full"
              />
            </label>

            <label className="space-y-1.5">
              <div className="flex items-center justify-between text-2xs">
                <span style={{ color: 'var(--text-secondary)' }}>Desenfoque del fondo</span>
                <span className="tabular-nums font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {config.wallpaperBlur} px
                </span>
              </div>
              <input
                type="range"
                min={MIN_WALLPAPER_BLUR}
                max={MAX_WALLPAPER_BLUR}
                step={1}
                disabled={!hasWallpaper}
                value={config.wallpaperBlur}
                onChange={(e) => setWallpaperBlur(Number(e.target.value))}
                className="ferrum-range w-full"
              />
            </label>

            <label className="space-y-1.5">
              <div className="flex items-center justify-between text-2xs">
                <span style={{ color: 'var(--text-secondary)' }}>Brillo del fondo</span>
                <span className="tabular-nums font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {config.wallpaperBrightness}%
                </span>
              </div>
              <input
                type="range"
                min={MIN_WALLPAPER_BRIGHTNESS}
                max={MAX_WALLPAPER_BRIGHTNESS}
                step={5}
                disabled={!hasWallpaper}
                value={config.wallpaperBrightness}
                onChange={(e) => setWallpaperBrightness(Number(e.target.value))}
                className="ferrum-range w-full"
              />
            </label>
          </div>
        </section>
      </div>
    </ModalDialog>
  );
}
