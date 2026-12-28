/**
 * Progressive enhancement fallbacks recommended by Modern Web Guidance:
 * 1. Light-dismiss for <dialog closedby="any"> when closedBy is unsupported.
 * 2. Roving tabindex keyboard navigation for role="toolbar" when native focusgroup is unsupported.
 */

export function attachDialogLightDismissFallback(dialog: HTMLDialogElement): () => void {
  if ('closedBy' in HTMLDialogElement.prototype) {
    return () => {};
  }

  let pressedOutside = false;

  const isOutside = (e: PointerEvent) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };

  const onPointerDown = (e: PointerEvent) => {
    pressedOutside = isOutside(e);
  };

  const onPointerUp = (e: PointerEvent) => {
    if (pressedOutside && isOutside(e)) {
      dialog.close('');
    }
    pressedOutside = false;
  };

  dialog.addEventListener('pointerdown', onPointerDown);
  dialog.addEventListener('pointerup', onPointerUp);

  return () => {
    dialog.removeEventListener('pointerdown', onPointerDown);
    dialog.removeEventListener('pointerup', onPointerUp);
  };
}

export function attachToolbarRovingTabindex(toolbar: HTMLElement): () => void {
  if ('focusGroup' in HTMLElement.prototype) {
    return () => {};
  }

  const getControls = () =>
    Array.from(toolbar.querySelectorAll<HTMLButtonElement>('button:not([hidden])'));

  const syncInitial = () => {
    const controls = getControls();
    if (controls.length === 0) return;
    const hasActive = controls.some((btn) => btn.tabIndex === 0);
    if (!hasActive) {
      controls.forEach((btn, idx) => {
        btn.tabIndex = idx === 0 ? 0 : -1;
      });
    }
  };

  syncInitial();

  const onFocusIn = (e: FocusEvent) => {
    const target = e.target as HTMLElement | null;
    if (!target || target.tagName !== 'BUTTON') return;
    const controls = getControls();
    controls.forEach((btn) => {
      btn.tabIndex = btn === target ? 0 : -1;
    });
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const controls = getControls();
    if (controls.length === 0) return;
    const currentIndex = controls.findIndex((btn) => btn === document.activeElement);
    if (currentIndex === -1) return;

    const vertical = toolbar.getAttribute('aria-orientation') === 'vertical';
    const rtl = getComputedStyle(toolbar).direction === 'rtl';
    let nextIndex: number | null = null;

    if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = controls.length - 1;
    } else if (vertical) {
      if (e.key === 'ArrowDown') nextIndex = (currentIndex + 1) % controls.length;
      if (e.key === 'ArrowUp') nextIndex = (currentIndex - 1 + controls.length) % controls.length;
    } else {
      const step = rtl ? -1 : 1;
      if (e.key === 'ArrowRight') nextIndex = (currentIndex + step + controls.length) % controls.length;
      if (e.key === 'ArrowLeft') nextIndex = (currentIndex - step + controls.length) % controls.length;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      controls.forEach((btn, idx) => {
        btn.tabIndex = idx === nextIndex ? 0 : -1;
      });
      controls[nextIndex]?.focus();
    }
  };

  toolbar.addEventListener('focusin', onFocusIn);
  toolbar.addEventListener('keydown', onKeyDown);

  return () => {
    toolbar.removeEventListener('focusin', onFocusIn);
    toolbar.removeEventListener('keydown', onKeyDown);
  };
}
