import { describe, expect, it } from 'vitest';
import {
  clampSidebarWidth,
  computeResizedWidth,
} from '@/shared/hooks/use-resizable-sidebar';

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

  it('computes resized width correctly for right and left panel edges', () => {
    // Left sidebar with right handle: dragging right widens
    expect(computeResizedWidth(240, 40, 'right', 170, 420)).toBe(280);
    expect(computeResizedWidth(240, -100, 'right', 170, 420)).toBe(170);
    // Right panel with left handle: dragging left widens
    expect(computeResizedWidth(340, -60, 'left', 260, 620)).toBe(400);
    expect(computeResizedWidth(340, 120, 'left', 260, 620)).toBe(260);
  });
});
