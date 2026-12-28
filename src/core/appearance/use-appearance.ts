import { useCallback, useEffect, useState } from 'react';
import { z } from 'zod';
import { isTauriRuntime } from '@/core/ipc/invoke';

export const MIN_ZOOM = 75;
export const MAX_ZOOM = 150;
export const ZOOM_STEP = 5;
export const ZOOM_KEY_STEP = 10;
export const DEFAULT_ZOOM = 100;

export const MIN_FONT_SIZE = 11;
export const MAX_FONT_SIZE = 20;
export const FONT_SIZE_STEP = 1;
export const DEFAULT_FONT_SIZE = 14;

export const FONT_SIZE_PRESETS: ReadonlyArray<{ label: string; size: number }> = [
  { label: 'Compacta', size: 12 },
  { label: 'Normal', size: 14 },
  { label: 'Grande', size: 16 },
  { label: 'Extra', size: 18 },
];

const STORAGE_KEY = 'ferrum-files-appearance';

const AppearanceStorageSchema = z.object({
  zoom: z.number().finite(),
  fontSize: z.number().finite(),
});

export interface AppearanceSettings {
  zoom: number;
  fontSize: number;
}

export function clampZoom(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_ZOOM;
  const rounded = Math.round(value / ZOOM_STEP) * ZOOM_STEP;
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, rounded));
}

export function clampFontSize(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_FONT_SIZE;
  const rounded = Math.round(value);
  return Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, rounded));
}

export function parseStoredAppearance(raw: string | null): AppearanceSettings {
  if (!raw) {
    return { zoom: DEFAULT_ZOOM, fontSize: DEFAULT_FONT_SIZE };
  }
  try {
    const parsed = AppearanceStorageSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) {
      return { zoom: DEFAULT_ZOOM, fontSize: DEFAULT_FONT_SIZE };
    }
    return {
      zoom: clampZoom(parsed.data.zoom),
      fontSize: clampFontSize(parsed.data.fontSize),
    };
  } catch {
    return { zoom: DEFAULT_ZOOM, fontSize: DEFAULT_FONT_SIZE };
  }
}

function readInitialAppearance(): AppearanceSettings {
  if (typeof window === 'undefined') {
    return { zoom: DEFAULT_ZOOM, fontSize: DEFAULT_FONT_SIZE };
  }
  return parseStoredAppearance(window.localStorage.getItem(STORAGE_KEY));
}

async function applyWebviewZoom(zoomPercent: number): Promise<void> {
  if (typeof document === 'undefined') return;
  const factor = zoomPercent / 100;

  if (isTauriRuntime()) {
    try {
      const { getCurrentWebview } = await import('@tauri-apps/api/webview');
      document.documentElement.style.removeProperty('zoom');
      await getCurrentWebview().setZoom(factor);
      return;
    } catch {
      // Fallback to CSS zoom if the native webview call fails
    }
  }

  if (zoomPercent === 100) {
    document.documentElement.style.removeProperty('zoom');
  } else {
    document.documentElement.style.setProperty('zoom', `${zoomPercent}%`);
  }
}

export function useAppearance() {
  const [settings, setSettings] = useState<AppearanceSettings>(readInitialAppearance);

  useEffect(() => {
    document.documentElement.style.setProperty('--app-font-size', `${settings.fontSize}px`);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    void applyWebviewZoom(settings.zoom);
  }, [settings.zoom]);

  const setZoom = useCallback((next: number) => {
    setSettings((prev) => {
      const clamped = clampZoom(next);
      return clamped === prev.zoom ? prev : { ...prev, zoom: clamped };
    });
  }, []);

  const zoomIn = useCallback((step = ZOOM_KEY_STEP) => {
    setSettings((prev) => {
      const clamped = clampZoom(prev.zoom + step);
      return clamped === prev.zoom ? prev : { ...prev, zoom: clamped };
    });
  }, []);

  const zoomOut = useCallback((step = ZOOM_KEY_STEP) => {
    setSettings((prev) => {
      const clamped = clampZoom(prev.zoom - step);
      return clamped === prev.zoom ? prev : { ...prev, zoom: clamped };
    });
  }, []);

  const resetZoom = useCallback(() => {
    setSettings((prev) => (prev.zoom === DEFAULT_ZOOM ? prev : { ...prev, zoom: DEFAULT_ZOOM }));
  }, []);

  const setFontSize = useCallback((next: number) => {
    setSettings((prev) => {
      const clamped = clampFontSize(next);
      return clamped === prev.fontSize ? prev : { ...prev, fontSize: clamped };
    });
  }, []);

  const increaseFontSize = useCallback(() => {
    setSettings((prev) => {
      const clamped = clampFontSize(prev.fontSize + FONT_SIZE_STEP);
      return clamped === prev.fontSize ? prev : { ...prev, fontSize: clamped };
    });
  }, []);

  const decreaseFontSize = useCallback(() => {
    setSettings((prev) => {
      const clamped = clampFontSize(prev.fontSize - FONT_SIZE_STEP);
      return clamped === prev.fontSize ? prev : { ...prev, fontSize: clamped };
    });
  }, []);

  const resetFontSize = useCallback(() => {
    setSettings((prev) =>
      prev.fontSize === DEFAULT_FONT_SIZE ? prev : { ...prev, fontSize: DEFAULT_FONT_SIZE },
    );
  }, []);

  const resetAppearance = useCallback(() => {
    setSettings({ zoom: DEFAULT_ZOOM, fontSize: DEFAULT_FONT_SIZE });
  }, []);

  return {
    zoom: settings.zoom,
    fontSize: settings.fontSize,
    isDefault: settings.zoom === DEFAULT_ZOOM && settings.fontSize === DEFAULT_FONT_SIZE,
    setZoom,
    zoomIn,
    zoomOut,
    resetZoom,
    setFontSize,
    increaseFontSize,
    decreaseFontSize,
    resetFontSize,
    resetAppearance,
  };
}
