import { useCallback, useMemo, useState } from 'react';
import { z } from 'zod';
import type { PlaceItem } from '@/shared/types/file-system';

const STORAGE_KEY = 'ferrum-pinned-places';

const PinnedPlacesSchema = z.array(
  z.object({
    path: z.string().min(1),
    label: z.string().min(1),
  }),
);

export interface PinnedPlaceEntry {
  path: string;
  label: string;
}

export function parsePinnedPlaces(raw: string | null): PinnedPlaceEntry[] {
  if (!raw) return [];
  try {
    const parsed = PinnedPlacesSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return [];
    const seen = new Set<string>();
    const unique: PinnedPlaceEntry[] = [];
    for (const item of parsed.data) {
      if (!seen.has(item.path)) {
        seen.add(item.path);
        unique.push(item);
      }
    }
    return unique;
  } catch {
    return [];
  }
}

export function labelFromFolderPath(path: string): string {
  const clean = path.replace(/\/+$/, '');
  if (!clean) return '/';
  const parts = clean.split('/');
  return parts[parts.length - 1] || path;
}

function readStoredPins(): PinnedPlaceEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    return parsePinnedPlaces(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return [];
  }
}

function persistPins(entries: PinnedPlaceEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota errors
  }
}

export function usePinnedPlaces() {
  const [entries, setEntries] = useState<PinnedPlaceEntry[]>(readStoredPins);

  const pinnedPaths = useMemo(() => new Set(entries.map((e) => e.path)), [entries]);

  const pinnedPlaces = useMemo<PlaceItem[]>(
    () =>
      entries.map((entry) => ({
        id: `pin:${entry.path}`,
        label: entry.label,
        path: entry.path,
        icon: 'pin',
      })),
    [entries],
  );

  const isPinned = useCallback((path: string) => pinnedPaths.has(path), [pinnedPaths]);

  const togglePin = useCallback((path: string, label?: string): boolean => {
    let added = false;
    setEntries((prev) => {
      const exists = prev.some((e) => e.path === path);
      const next = exists
        ? prev.filter((e) => e.path !== path)
        : [...prev, { path, label: label?.trim() || labelFromFolderPath(path) }];
      added = !exists;
      persistPins(next);
      return next;
    });
    return added;
  }, []);

  const unpin = useCallback((path: string) => {
    setEntries((prev) => {
      const next = prev.filter((e) => e.path !== path);
      persistPins(next);
      return next;
    });
  }, []);

  return {
    pinnedPlaces,
    pinnedPaths,
    isPinned,
    togglePin,
    unpin,
  };
}
