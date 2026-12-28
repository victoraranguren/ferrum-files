import { useCallback, useEffect, useRef, useState } from 'react';
import type React from 'react';

export function clampSidebarWidth(width: number, minWidth: number, maxWidth: number): number {
  if (!Number.isFinite(width)) return minWidth;
  return Math.round(Math.min(maxWidth, Math.max(minWidth, width)));
}

function readStoredWidth(
  storageKey: string,
  defaultWidth: number,
  minWidth: number,
  maxWidth: number,
): number {
  if (typeof window === 'undefined') return defaultWidth;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return defaultWidth;
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return defaultWidth;
    return clampSidebarWidth(parsed, minWidth, maxWidth);
  } catch {
    return defaultWidth;
  }
}

function persistWidth(storageKey: string, width: number): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(storageKey, String(width));
  } catch {
    // Ignore storage quota or sandbox errors
  }
}

export interface UseResizableSidebarOptions {
  storageKey: string;
  defaultWidth: number;
  minWidth: number;
  maxWidth: number;
}

export interface ResizableSidebarResult {
  width: number;
  isDragging: boolean;
  resetWidth: () => void;
  handleProps: {
    role: 'separator';
    'aria-orientation': 'vertical';
    'aria-label': string;
    'aria-valuemin': number;
    'aria-valuemax': number;
    'aria-valuenow': number;
    tabIndex: number;
    title: string;
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => void;
    onDoubleClick: () => void;
    onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => void;
  };
}

export function useResizableSidebar({
  storageKey,
  defaultWidth,
  minWidth,
  maxWidth,
}: UseResizableSidebarOptions): ResizableSidebarResult {
  const [width, setWidth] = useState<number>(() =>
    readStoredWidth(storageKey, defaultWidth, minWidth, maxWidth),
  );
  const [isDragging, setIsDragging] = useState(false);

  const widthRef = useRef(width);
  widthRef.current = width;

  const cleanupDragRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      cleanupDragRef.current?.();
    };
  }, []);

  const resetWidth = useCallback(() => {
    const next = clampSidebarWidth(defaultWidth, minWidth, maxWidth);
    widthRef.current = next;
    setWidth(next);
    persistWidth(storageKey, next);
  }, [defaultWidth, maxWidth, minWidth, storageKey]);

  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (e.button !== 0) return;
      e.preventDefault();

      cleanupDragRef.current?.();

      const startX = e.clientX;
      const startWidth = widthRef.current;
      const prevUserSelect = document.body.style.userSelect;
      const prevCursor = document.body.style.cursor;

      setIsDragging(true);
      document.body.style.userSelect = 'none';
      document.body.style.cursor = 'col-resize';

      const onPointerMove = (moveEvent: PointerEvent) => {
        const next = clampSidebarWidth(
          startWidth + (moveEvent.clientX - startX),
          minWidth,
          maxWidth,
        );
        widthRef.current = next;
        setWidth(next);
      };

      const finishDrag = () => {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', finishDrag);
        window.removeEventListener('pointercancel', finishDrag);
        document.body.style.userSelect = prevUserSelect;
        document.body.style.cursor = prevCursor;
        cleanupDragRef.current = null;
        setIsDragging(false);
        persistWidth(storageKey, widthRef.current);
      };

      cleanupDragRef.current = () => {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', finishDrag);
        window.removeEventListener('pointercancel', finishDrag);
        document.body.style.userSelect = prevUserSelect;
        document.body.style.cursor = prevCursor;
        cleanupDragRef.current = null;
      };

      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', finishDrag);
      window.addEventListener('pointercancel', finishDrag);
    },
    [maxWidth, minWidth, storageKey],
  );

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLElement>) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const next = clampSidebarWidth(widthRef.current - 16, minWidth, maxWidth);
        widthRef.current = next;
        setWidth(next);
        persistWidth(storageKey, next);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        const next = clampSidebarWidth(widthRef.current + 16, minWidth, maxWidth);
        widthRef.current = next;
        setWidth(next);
        persistWidth(storageKey, next);
      } else if (e.key === 'Home') {
        e.preventDefault();
        resetWidth();
      }
    },
    [maxWidth, minWidth, resetWidth, storageKey],
  );

  return {
    width,
    isDragging,
    resetWidth,
    handleProps: {
      role: 'separator',
      'aria-orientation': 'vertical',
      'aria-label': 'Ajustar ancho del panel lateral',
      'aria-valuemin': minWidth,
      'aria-valuemax': maxWidth,
      'aria-valuenow': width,
      tabIndex: 0,
      title: 'Arrastra para ajustar el ancho (doble clic para restablecer)',
      onPointerDown,
      onDoubleClick: resetWidth,
      onKeyDown,
    },
  };
}
