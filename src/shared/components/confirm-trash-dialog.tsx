import { useEffect, useState } from 'react';
import { AlertTriangle, Trash2 } from 'lucide-react';
import { ModalDialog } from '@/shared/components/modal-dialog';
import { formatBytes } from '@/shared/lib/format';

export interface DeleteRequest {
  paths: string[];
  labels: string[];
  estimatedBytes?: number;
  allowPermanent?: boolean;
  defaultPermanent?: boolean;
}

interface ConfirmTrashDialogProps {
  request: DeleteRequest | null;
  busy: boolean;
  onCancel: () => void;
  onConfirm: (permanent: boolean) => void;
}

export function ConfirmTrashDialog({
  request,
  busy,
  onCancel,
  onConfirm,
}: ConfirmTrashDialogProps) {
  const [permanent, setPermanent] = useState(false);

  useEffect(() => {
    setPermanent(Boolean(request?.defaultPermanent));
  }, [request]);

  const count = request?.paths.length ?? 0;
  const preview = request?.labels.slice(0, 6) ?? [];
  const remaining = Math.max(0, count - preview.length);

  return (
    <ModalDialog
      open={Boolean(request)}
      onClose={onCancel}
      title={
        permanent
          ? `Eliminar definitivamente ${count} elemento${count === 1 ? '' : 's'}`
          : `Mover ${count} elemento${count === 1 ? '' : 's'} a la papelera`
      }
      subtitle={
        request?.estimatedBytes && request.estimatedBytes > 0
          ? `Espacio estimado a liberar: ${formatBytes(request.estimatedBytes)}`
          : undefined
      }
      widthClass="w-[min(92vw,520px)]"
      footer={
        <>
          <button
            type="button"
            autoFocus
            disabled={busy}
            onClick={onCancel}
            className="ferrum-btn ferrum-hoverable rounded-lg border px-3.5 py-1.5 text-xs font-medium"
            style={{
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
              backgroundColor: 'var(--surface-panel)',
            }}
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onConfirm(permanent)}
            className="ferrum-btn inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white"
            style={{ backgroundColor: permanent ? 'var(--danger)' : 'var(--warning)' }}
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            {busy
              ? 'Procesando...'
              : permanent
                ? 'Eliminar para siempre'
                : 'Mover a la papelera'}
          </button>
        </>
      }
    >
      <div className="space-y-3">
        <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {permanent
            ? 'Esta acción borra los archivos directamente del disco sin pasar por la papelera y no se puede deshacer.'
            : 'Los elementos seleccionados se enviarán a la papelera estándar de Linux y podrás restaurarlos cuando quieras.'}
        </p>

        <ul
          className="max-h-40 space-y-1 overflow-y-auto rounded-lg border p-2.5 text-xs"
          style={{
            borderColor: 'var(--border-subtle)',
            backgroundColor: 'var(--surface-card)',
          }}
        >
          {preview.map((label, idx) => (
            <li
              key={`${label}-${idx}`}
              className="truncate font-mono text-2xs"
              style={{ color: 'var(--text-primary)' }}
            >
              {label}
            </li>
          ))}
          {remaining > 0 ? (
            <li className="text-2xs" style={{ color: 'var(--text-muted)' }}>
              Y {remaining} elemento{remaining === 1 ? '' : 's'} más...
            </li>
          ) : null}
        </ul>

        {request?.allowPermanent !== false ? (
          <label
            className="flex cursor-pointer items-start gap-2.5 rounded-lg border p-2.5 text-xs"
            style={{
              borderColor: permanent ? 'var(--danger)' : 'var(--border-subtle)',
              backgroundColor: 'var(--surface-card)',
            }}
          >
            <input
              type="checkbox"
              checked={permanent}
              onChange={(e) => setPermanent(e.target.checked)}
              className="mt-0.5"
            />
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5 font-medium" style={{ color: 'var(--text-primary)' }}>
                <AlertTriangle className="h-3.5 w-3.5" style={{ color: 'var(--danger)' }} aria-hidden="true" />
                Eliminar permanentemente (sin papelera)
              </div>
              <p className="text-2xs" style={{ color: 'var(--text-muted)' }}>
                Útil para liberar espacio al instante en carpetas enormes como target o node_modules.
              </p>
            </div>
          </label>
        ) : null}
      </div>
    </ModalDialog>
  );
}
