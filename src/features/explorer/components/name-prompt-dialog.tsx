import { useEffect, useRef, useState } from 'react';
import { ModalDialog } from '@/shared/components/modal-dialog';

export interface NamePromptRequest {
  kind: 'new-folder' | 'new-file' | 'new-markdown' | 'new-bash' | 'rename';
  title: string;
  placeholder: string;
  initialValue: string;
  confirmLabel: string;
  targetPath: string;
}

interface NamePromptDialogProps {
  request: NamePromptRequest | null;
  onCancel: () => void;
  onSubmit: (value: string) => void;
}

export function NamePromptDialog({ request, onCancel, onSubmit }: NamePromptDialogProps) {
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (request) {
      setValue(request.initialValue);
      setTimeout(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      }, 20);
    }
  }, [request]);

  return (
    <ModalDialog
      open={Boolean(request)}
      onClose={onCancel}
      title={request?.title ?? ''}
      widthClass="w-[min(92vw,440px)]"
      footer={
        <>
          <button
            type="button"
            onClick={onCancel}
            className="ferrum-btn ferrum-hoverable rounded-lg border px-3.5 py-1.5 text-xs font-medium"
            style={{
              borderColor: 'var(--border-strong)',
              backgroundColor: 'var(--surface-panel)',
              color: 'var(--text-primary)',
            }}
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={!value.trim()}
            onClick={() => value.trim() && onSubmit(value.trim())}
            className="ferrum-btn rounded-lg px-4 py-1.5 text-xs font-semibold text-white"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            {request?.confirmLabel ?? 'Guardar'}
          </button>
        </>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (value.trim()) onSubmit(value.trim());
        }}
      >
        <label className="block space-y-1.5">
          <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            Nombre
          </span>
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={request?.placeholder ?? ''}
            className="w-full rounded-lg border px-3 py-2 text-xs outline-none"
            style={{
              borderColor: 'var(--border-strong)',
              backgroundColor: 'var(--surface-card)',
              color: 'var(--text-primary)',
            }}
          />
        </label>
      </form>
    </ModalDialog>
  );
}
