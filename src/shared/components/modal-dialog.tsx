import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { attachDialogLightDismissFallback } from '@/shared/lib/dom-fallbacks';

interface ModalDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  widthClass?: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function ModalDialog({
  open,
  onClose,
  title,
  subtitle,
  widthClass = 'w-[min(92vw,720px)]',
  children,
  footer,
}: ModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close('');
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const cleanupFallback = attachDialogLightDismissFallback(dialog);

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };

    dialog.addEventListener('close', handleClose);
    return () => {
      cleanupFallback();
      dialog.removeEventListener('close', handleClose);
    };
  }, [onClose]);

  const closedByProp = { closedby: 'any' } as Record<string, string>;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className={`ferrum-dialog ${widthClass}`}
      {...closedByProp}
    >
      <header
        className="flex items-start justify-between gap-4 border-b px-5 py-4"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="min-w-0">
          <h1
            id={titleId}
            className="truncate text-sm font-semibold tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            {title}
          </h1>
          {subtitle ? (
            <p
              className="mt-0.5 truncate text-xs"
              style={{ color: 'var(--text-secondary)' }}
              data-selectable="true"
            >
              {subtitle}
            </p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar diálogo"
          className="ferrum-btn ferrum-hoverable inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-transparent"
          style={{ color: 'var(--text-secondary)' }}
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </header>

      <div className="ferrum-scroll min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>

      {footer ? (
        <footer
          className="flex items-center justify-end gap-2 border-t px-5 py-3"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--surface-card)' }}
        >
          {footer}
        </footer>
      ) : null}
    </dialog>
  );
}
