import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { z } from 'zod';
import {
  getThemePreset,
  THEME_PRESET_IDS,
  type ThemePresetId,
} from '@/core/theme/themes';
import {
  resolveWallpaperCssUrl,
  WALLPAPER_IDS,
  type WallpaperId,
} from '@/core/theme/wallpapers';

export type ThemeMode = 'dark' | 'light';

export const MIN_SURFACE_OPACITY = 55;
export const MAX_SURFACE_OPACITY = 100;
export const DEFAULT_SURFACE_OPACITY = 100;
export const WALLPAPER_DEFAULT_OPACITY = 82;

export const MIN_WALLPAPER_BLUR = 0;
export const MAX_WALLPAPER_BLUR = 24;
export const DEFAULT_WALLPAPER_BLUR = 4;

export const MIN_WALLPAPER_BRIGHTNESS = 40;
export const MAX_WALLPAPER_BRIGHTNESS = 120;
export const DEFAULT_WALLPAPER_BRIGHTNESS = 90;

const LEGACY_THEME_KEY = 'ferrum-files-theme';
const CONFIG_STORAGE_KEY = 'ferrum-files-theme-config';

const ThemePresetSchema = z.enum(THEME_PRESET_IDS as [ThemePresetId, ...ThemePresetId[]]);
const WallpaperIdSchema = z.enum(WALLPAPER_IDS as [WallpaperId, ...WallpaperId[]]);

const ThemeConfigSchema = z.object({
  presetId: ThemePresetSchema,
  wallpaperId: WallpaperIdSchema,
  customWallpaper: z.string(),
  surfaceOpacity: z.number().finite(),
  wallpaperBlur: z.number().finite(),
  wallpaperBrightness: z.number().finite(),
});

export interface ThemeConfig {
  presetId: ThemePresetId;
  wallpaperId: WallpaperId;
  customWallpaper: string;
  surfaceOpacity: number;
  wallpaperBlur: number;
  wallpaperBrightness: number;
}

export function clampSurfaceOpacity(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_SURFACE_OPACITY;
  return Math.round(Math.min(MAX_SURFACE_OPACITY, Math.max(MIN_SURFACE_OPACITY, value)));
}

export function clampWallpaperBlur(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_WALLPAPER_BLUR;
  return Math.round(Math.min(MAX_WALLPAPER_BLUR, Math.max(MIN_WALLPAPER_BLUR, value)));
}

export function clampWallpaperBrightness(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_WALLPAPER_BRIGHTNESS;
  return Math.round(
    Math.min(MAX_WALLPAPER_BRIGHTNESS, Math.max(MIN_WALLPAPER_BRIGHTNESS, value)),
  );
}

export function createDefaultThemeConfig(mode: ThemeMode = 'dark'): ThemeConfig {
  return {
    presetId: mode === 'light' ? 'paper' : 'obsidian',
    wallpaperId: 'none',
    customWallpaper: '',
    surfaceOpacity: DEFAULT_SURFACE_OPACITY,
    wallpaperBlur: DEFAULT_WALLPAPER_BLUR,
    wallpaperBrightness: DEFAULT_WALLPAPER_BRIGHTNESS,
  };
}

export function parseStoredThemeConfig(
  raw: string | null,
  legacyMode: string | null = null,
): ThemeConfig {
  const fallbackMode: ThemeMode = legacyMode === 'light' ? 'light' : 'dark';
  const fallback = createDefaultThemeConfig(fallbackMode);

  if (!raw) return fallback;
  try {
    const parsed = ThemeConfigSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return fallback;
    return {
      presetId: parsed.data.presetId,
      wallpaperId: parsed.data.wallpaperId,
      customWallpaper: parsed.data.customWallpaper,
      surfaceOpacity: clampSurfaceOpacity(parsed.data.surfaceOpacity),
      wallpaperBlur: clampWallpaperBlur(parsed.data.wallpaperBlur),
      wallpaperBrightness: clampWallpaperBrightness(parsed.data.wallpaperBrightness),
    };
  } catch {
    return fallback;
  }
}

function readInitialConfig(): ThemeConfig {
  if (typeof window === 'undefined') {
    return createDefaultThemeConfig('dark');
  }
  try {
    const raw = window.localStorage.getItem(CONFIG_STORAGE_KEY);
    const legacy = window.localStorage.getItem(LEGACY_THEME_KEY);
    if (!raw && !legacy) {
      const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
      return createDefaultThemeConfig(prefersLight ? 'light' : 'dark');
    }
    return parseStoredThemeConfig(raw, legacy);
  } catch {
    return createDefaultThemeConfig('dark');
  }
}

function rgba(rgbTriplet: string, alpha: number): string {
  const clamped = Math.min(1, Math.max(0, alpha));
  return `rgba(${rgbTriplet}, ${clamped.toFixed(3)})`;
}

export function applyThemeConfig(config: ThemeConfig): void {
  if (typeof document === 'undefined') return;
  const preset = getThemePreset(config.presetId);
  const root = document.documentElement;
  const style = root.style;
  const hasWallpaper = Boolean(
    resolveWallpaperCssUrl(config.wallpaperId, config.customWallpaper),
  );
  const alpha = hasWallpaper ? config.surfaceOpacity / 100 : 1;
  const chromeAlpha = hasWallpaper ? Math.min(0.96, alpha + 0.06) : 1;
  const cardAlpha = hasWallpaper ? Math.min(0.94, alpha + 0.03) : 1;
  const elevatedAlpha = hasWallpaper ? Math.max(0.94, alpha) : 1;

  root.setAttribute('data-theme', preset.mode);
  root.setAttribute('data-preset', preset.id);
  root.setAttribute('data-wallpaper', hasWallpaper ? 'true' : 'false');

  style.setProperty('--surface-canvas', hasWallpaper ? rgba(preset.rgbCanvas, alpha * 0.9) : `rgb(${preset.rgbCanvas})`);
  style.setProperty('--surface-base', hasWallpaper ? rgba(preset.rgbBase, chromeAlpha) : `rgb(${preset.rgbBase})`);
  style.setProperty('--surface-panel', hasWallpaper ? rgba(preset.rgbPanel, chromeAlpha) : `rgb(${preset.rgbPanel})`);
  style.setProperty('--surface-card', hasWallpaper ? rgba(preset.rgbCard, cardAlpha) : `rgb(${preset.rgbCard})`);
  style.setProperty('--surface-elevated', hasWallpaper ? rgba(preset.rgbElevated, elevatedAlpha) : `rgb(${preset.rgbElevated})`);
  style.setProperty('--surface-hover', hasWallpaper ? rgba(preset.rgbHover, Math.min(0.96, alpha + 0.08)) : `rgb(${preset.rgbHover})`);

  style.setProperty('--surface-selected', preset.surfaceSelected);
  style.setProperty('--border-subtle', preset.borderSubtle);
  style.setProperty('--border-strong', preset.borderStrong);
  style.setProperty('--text-primary', preset.textPrimary);
  style.setProperty('--text-secondary', preset.textSecondary);
  style.setProperty('--text-muted', preset.textMuted);
  style.setProperty('--accent', preset.accent);
  style.setProperty('--accent-text', preset.accentText);
  style.setProperty('--danger', preset.danger);
  style.setProperty('--warning', preset.warning);
  style.setProperty('--success', preset.success);
  style.setProperty('--scrollbar-thumb', preset.scrollbarThumb);
}

let currentConfig: ThemeConfig = readInitialConfig();
const listeners = new Set<() => void>();

function emit(): void {
  for (const listener of listeners) {
    listener();
  }
}

function persistAndApply(next: ThemeConfig): void {
  currentConfig = next;
  applyThemeConfig(next);
  if (typeof window !== 'undefined') {
    const preset = getThemePreset(next.presetId);
    try {
      window.localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(next));
      window.localStorage.setItem(LEGACY_THEME_KEY, preset.mode);
    } catch {
      // Ignore storage quota errors (e.g. oversized custom wallpaper)
    }
  }
  emit();
}

function updateConfig(updater: (prev: ThemeConfig) => ThemeConfig): void {
  persistAndApply(updater(currentConfig));
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): ThemeConfig {
  return currentConfig;
}

export function useTheme() {
  const config = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  const preset = getThemePreset(config.presetId);
  const activeWallpaperUrl = resolveWallpaperCssUrl(config.wallpaperId, config.customWallpaper);

  useEffect(() => {
    applyThemeConfig(config);
  }, [config]);

  const toggleTheme = useCallback(() => {
    updateConfig((prev) => {
      const current = getThemePreset(prev.presetId);
      return {
        ...prev,
        presetId: current.mode === 'dark' ? 'paper' : 'obsidian',
      };
    });
  }, []);

  const setPreset = useCallback(
    (presetId: ThemePresetId, options?: { applyRecommendedWallpaper?: boolean }) => {
      updateConfig((prev) => {
        const preset = getThemePreset(presetId);
        if (options?.applyRecommendedWallpaper && preset.recommendedWallpaper) {
          const nextOpacity =
            prev.surfaceOpacity === DEFAULT_SURFACE_OPACITY
              ? WALLPAPER_DEFAULT_OPACITY
              : prev.surfaceOpacity;
          return {
            ...prev,
            presetId,
            wallpaperId: preset.recommendedWallpaper,
            surfaceOpacity: nextOpacity,
          };
        }
        return { ...prev, presetId };
      });
    },
    [],
  );

  const setWallpaper = useCallback((wallpaperId: WallpaperId) => {
    updateConfig((prev) => {
      const switchingFromSolid =
        prev.wallpaperId === 'none' &&
        wallpaperId !== 'none' &&
        prev.surfaceOpacity === DEFAULT_SURFACE_OPACITY;
      const resetToSolid = wallpaperId === 'none';
      return {
        ...prev,
        wallpaperId,
        surfaceOpacity: resetToSolid
          ? DEFAULT_SURFACE_OPACITY
          : switchingFromSolid
            ? WALLPAPER_DEFAULT_OPACITY
            : prev.surfaceOpacity,
      };
    });
  }, []);

  const setCustomWallpaper = useCallback((customWallpaper: string) => {
    updateConfig((prev) => {
      const hasCustom = customWallpaper.trim().length > 0;
      const switchingFromSolid =
        hasCustom &&
        prev.wallpaperId === 'none' &&
        prev.surfaceOpacity === DEFAULT_SURFACE_OPACITY;
      return {
        ...prev,
        customWallpaper: customWallpaper.trim(),
        wallpaperId: hasCustom ? 'custom' : prev.wallpaperId === 'custom' ? 'none' : prev.wallpaperId,
        surfaceOpacity: switchingFromSolid ? WALLPAPER_DEFAULT_OPACITY : prev.surfaceOpacity,
      };
    });
  }, []);

  const setSurfaceOpacity = useCallback((surfaceOpacity: number) => {
    updateConfig((prev) => ({ ...prev, surfaceOpacity: clampSurfaceOpacity(surfaceOpacity) }));
  }, []);

  const setWallpaperBlur = useCallback((wallpaperBlur: number) => {
    updateConfig((prev) => ({ ...prev, wallpaperBlur: clampWallpaperBlur(wallpaperBlur) }));
  }, []);

  const setWallpaperBrightness = useCallback((wallpaperBrightness: number) => {
    updateConfig((prev) => ({
      ...prev,
      wallpaperBrightness: clampWallpaperBrightness(wallpaperBrightness),
    }));
  }, []);

  const resetThemeConfig = useCallback(() => {
    updateConfig(() => createDefaultThemeConfig('dark'));
  }, []);

  const isDefaultStyle =
    (config.presetId === 'obsidian' || config.presetId === 'paper') &&
    config.wallpaperId === 'none' &&
    config.surfaceOpacity === DEFAULT_SURFACE_OPACITY;

  return {
    theme: preset.mode,
    presetId: config.presetId,
    config,
    activeWallpaperUrl,
    isDefaultStyle,
    toggleTheme,
    setPreset,
    setWallpaper,
    setCustomWallpaper,
    setSurfaceOpacity,
    setWallpaperBlur,
    setWallpaperBrightness,
    resetThemeConfig,
  };
}
