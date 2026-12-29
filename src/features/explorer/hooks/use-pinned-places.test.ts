import { describe, expect, it } from 'vitest';
import {
  labelFromFolderPath,
  parsePinnedPlaces,
} from '@/features/explorer/hooks/use-pinned-places';

describe('use-pinned-places helpers', () => {
  it('parses unique pinned entries and ignores invalid payloads', () => {
    expect(parsePinnedPlaces('{bad')).toEqual([]);
    const parsed = parsePinnedPlaces(
      JSON.stringify([
        { path: '/home/victor/Dev', label: 'Dev' },
        { path: '/home/victor/Dev', label: 'Duplicate' },
        { path: '/mnt/ssd', label: 'SSD' },
      ]),
    );
    expect(parsed).toHaveLength(2);
    expect(parsed[0]?.label).toBe('Dev');
    expect(parsed[1]?.path).toBe('/mnt/ssd');
  });

  it('derives clean folder labels from paths', () => {
    expect(labelFromFolderPath('/home/victor/Projects/')).toBe('Projects');
    expect(labelFromFolderPath('/')).toBe('/');
  });
});
