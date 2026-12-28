import { describe, expect, it } from 'vitest';
import { clampSidebarWidth } from '@/shared/hooks/use-resizable-sidebar';

describe('clampSidebarWidth', () => {
  it('clamps below min and above max', () => {
    expect(clampSidebarWidth(100, 170, 420)).toBe(170);
    expect(clampSidebarWidth(600, 170, 420)).toBe(420);
  });

  it('keeps values within bounds and rounds decimals', () => {
    expect(clampSidebarWidth(240.6, 170, 420)).toBe(241);
    expect(clampSidebarWidth(192, 140, 340)).toBe(192);
  });

  it('falls back to minWidth for non-finite values', () => {
    expect(clampSidebarWidth(Number.NaN, 170, 420)).toBe(170);
    expect(clampSidebarWidth(Number.POSITIVE_INFINITY, 140, 340)).toBe(140);
  });
});
