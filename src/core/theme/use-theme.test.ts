import { describe, expect, it } from 'vitest';
import {
  clampSurfaceOpacity,
  clampWallpaperBlur,
  clampWallpaperBrightness,
  parseStoredThemeConfig,
} from '@/core/theme/use-theme';
import { THEME_PRESETS } from '@/core/theme/themes';
import {
  localPathToMediaUrl,
  resolveWallpaperCssUrl,
  STOCK_WALLPAPERS,
} from '@/core/theme/wallpapers';

describe('theme config helpers', () => {
  it('clamps opacity, blur, and brightness within safe ranges', () => {
    expect(clampSurfaceOpacity(10)).toBe(55);
    expect(clampSurfaceOpacity(150)).toBe(100);
    expect(clampSurfaceOpacity(82.4)).toBe(82);
    expect(clampWallpaperBlur(-5)).toBe(0);
    expect(clampWallpaperBlur(60)).toBe(24);
    expect(clampWallpaperBrightness(10)).toBe(40);
    expect(clampWallpaperBrightness(200)).toBe(120);
  });

  it('migrates legacy light/dark preference and falls back cleanly on invalid JSON', () => {
    expect(parseStoredThemeConfig(null, 'light').presetId).toBe('paper');
    expect(parseStoredThemeConfig(null, 'dark').presetId).toBe('obsidian');
    expect(parseStoredThemeConfig('{broken', 'dark').wallpaperId).toBe('none');

    const parsed = parseStoredThemeConfig(
      JSON.stringify({
        presetId: 'konoha-sage',
        wallpaperId: 'konoha-moon',
        customWallpaper: '',
        surfaceOpacity: 20,
        wallpaperBlur: 80,
        wallpaperBrightness: 95,
      }),
    );
    expect(parsed.presetId).toBe('konoha-sage');
    expect(parsed.wallpaperId).toBe('konoha-moon');
    expect(parsed.surfaceOpacity).toBe(55);
    expect(parsed.wallpaperBlur).toBe(24);
    expect(parsed.wallpaperBrightness).toBe(95);
  });

  it('ensures all Shonen and Seinen presets pair with valid illustrated wallpapers', () => {
    const stockIds = new Set(STOCK_WALLPAPERS.map((w) => w.id));
    const shonen = THEME_PRESETS.filter((p) => p.category === 'shonen');
    const seinen = THEME_PRESETS.filter((p) => p.category === 'seinen');
    expect(shonen.length).toBeGreaterThanOrEqual(5);
    expect(seinen.length).toBeGreaterThanOrEqual(5);

    for (const preset of [...shonen, ...seinen]) {
      expect(preset.recommendedWallpaper).toBeDefined();
      expect(stockIds.has(preset.recommendedWallpaper as (typeof STOCK_WALLPAPERS)[number]['id'])).toBe(true);
    }
  });

  it('resolves stock SVG wallpapers and local custom paths via ferrum-media', () => {
    expect(resolveWallpaperCssUrl('none', '')).toBeNull();
    expect(resolveWallpaperCssUrl('aurora-peaks', '')).toContain('data:image/svg+xml');
    expect(resolveWallpaperCssUrl('blood-eclipse', '')).toContain('data:image/svg+xml');
    expect(localPathToMediaUrl('/home/victor/Imágenes/mi fondo.jpg')).toBe(
      'ferrum-media://localhost/home/victor/Im%C3%A1genes/mi%20fondo.jpg',
    );
  });
});
