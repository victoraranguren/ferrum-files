import { describe, expect, it } from 'vitest';
import { getGroupSelectionState, toggleGroupSelection } from '@/shared/lib/bulk-selection';

describe('bulk-selection helpers', () => {
  it('computes none, some, and all states accurately', () => {
    const group = ['/a.mp4', '/b.mp4', '/c.mp4'];
    expect(getGroupSelectionState(new Set(), group)).toBe('none');
    expect(getGroupSelectionState(new Set(), [])).toBe('none');
    expect(getGroupSelectionState(new Set(['/a.mp4']), group)).toBe('some');
    expect(getGroupSelectionState(new Set(['/a.mp4', '/b.mp4', '/c.mp4']), group)).toBe('all');
  });

  it('upgrades partial selection to all and clears only target group when full', () => {
    const videos = ['/v1.mp4', '/v2.mp4'];
    const archives = ['/a1.zip', '/a2.zip'];

    const initial = new Set(['/v1.mp4', '/a1.zip']);
    const upgraded = toggleGroupSelection(initial, videos);
    expect(upgraded).toEqual(new Set(['/v1.mp4', '/v2.mp4', '/a1.zip']));

    const clearedVideos = toggleGroupSelection(upgraded, videos);
    expect(clearedVideos).toEqual(new Set(['/a1.zip']));
    expect(getGroupSelectionState(clearedVideos, archives)).toBe('some');
  });
});
