import { describe, expect, it } from 'vitest';
import {
  clampFontSize,
  clampZoom,
  DEFAULT_FONT_SIZE,
  DEFAULT_ZOOM,
  MAX_FONT_SIZE,
  MAX_ZOOM,
  MIN_FONT_SIZE,
  MIN_ZOOM,
  parseStoredAppearance,
} from '@/core/appearance/use-appearance';

describe('appearance settings clamping & parsing', () => {
  it('clamps zoom to valid step boundaries', () => {
    expect(clampZoom(100)).toBe(100);
    expect(clampZoom(50)).toBe(MIN_ZOOM);
    expect(clampZoom(240)).toBe(MAX_ZOOM);
    expect(clampZoom(112)).toBe(110);
    expect(clampZoom(113)).toBe(115);
    expect(clampZoom(Number.NaN)).toBe(DEFAULT_ZOOM);
  });

  it('clamps font size to valid integer px boundaries', () => {
    expect(clampFontSize(14)).toBe(14);
    expect(clampFontSize(8)).toBe(MIN_FONT_SIZE);
    expect(clampFontSize(28)).toBe(MAX_FONT_SIZE);
    expect(clampFontSize(15.6)).toBe(16);
    expect(clampFontSize(Number.POSITIVE_INFINITY)).toBe(DEFAULT_FONT_SIZE);
  });

  it('parses stored settings and falls back safely on invalid payloads', () => {
    expect(parseStoredAppearance(null)).toEqual({
      zoom: DEFAULT_ZOOM,
      fontSize: DEFAULT_FONT_SIZE,
    });
    expect(parseStoredAppearance('not-json')).toEqual({
      zoom: DEFAULT_ZOOM,
      fontSize: DEFAULT_FONT_SIZE,
    });
    expect(parseStoredAppearance(JSON.stringify({ zoom: 125, fontSize: 16 }))).toEqual({
      zoom: 125,
      fontSize: 16,
    });
    expect(parseStoredAppearance(JSON.stringify({ zoom: 500, fontSize: 4 }))).toEqual({
      zoom: MAX_ZOOM,
      fontSize: MIN_FONT_SIZE,
    });
  });
});
