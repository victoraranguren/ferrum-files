import { useEffect, useRef } from 'react';
import {
  ArrowRightLeft,
  ClipboardPaste,
  Copy,
  ExternalLink,
  FolderPlus,
  Pencil,
  PieChart,
  Scissors,
  Sparkles,
  Terminal,
  Trash2,
} from 'lucide-react';
import type { ContextMenuState } from '@/features/explorer/types/explorer';

interface ContextMenuProps {
  menu: ContextMenuState | null;
  hasClipboard: boolean;
  canTransferToOtherPane: boolean;
  onClose: () => void;
  onOpen: () => void;
  onOpenInNewTab: () => void;
  onInspectProperties: () => void;
  onOpenCleaner: () => void;
  onOpenTerminal: () => void;
  onNewFolder: () => void;
  onCut: () => void;
  onCopy: () => void;
  onPaste: () => void;
  onMoveToOtherPane: () => void;
  onRename: () => void;
  onTrash: () => void;
}

export function ContextMenu({
  menu,
  hasClipboard,
  canTransferToOtherPane,
  onClose,
  onOpen,
  onOpenInNewTab,
  onInspectProperties,
  onOpenCleaner,
  onOpenTerminal,
  onNewFolder,
  onCut,
  onCopy,
  onPaste,
  onMoveToOtherPane,
  onRename,
  onTrash,
}: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menu) return;

    const handleGlobalClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    window.addEventListener('mousedown', handleGlobalClick);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('mousedown', handleGlobalClick);
      window.removeEventListener('keydown', handleKey);
    };
  }, [menu, onClose]);

  if (!menu) return null;

  const menuWidth = 244;
  const menuHeight = menu.entry ? 356 : 216;
  const left = Math.min(menu.x, Math.max(8, window.innerWidth - menuWidth - 12));
  const top = Math.min(menu.y, Math.max(8, window.innerHeight - menuHeight - 12));

  const itemClass =
    'ferrum-hoverable flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-xs';

  return (
    <div
      ref={menuRef}
      role="menu"
      aria-label="Menú contextual"
      style={{
        left: `${left}px`,
        top: `${top}px`,
        width: `${menuWidth}px`,
        backgroundColor: 'var(--surface-elevated)',
        borderColor: 'var(--border-strong)',
        color: 'var(--text-primary)',
      }}
      className="fixed z-50 rounded-xl border p-1.5 shadow-2xl"
    >
      {menu.entry ? (
        <>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onOpen();
              onClose();
            }}
            className={`${itemClass} font-semibold`}
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            Abrir
          </button>

          {menu.entry.isDir ? (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onOpenInNewTab();
                onClose();
              }}
              className={itemClass}
            >
              <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
              Abrir en nueva pestaña
            </button>
          ) : null}

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onInspectProperties();
              onClose();
            }}
            className={itemClass}
            style={{ color: 'var(--accent-text)' }}
          >
            <PieChart className="h-3.5 w-3.5" aria-hidden="true" />
            Propiedades y peso por tipo
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onOpenCleaner();
              onClose();
            }}
            className={itemClass}
            style={{ color: 'var(--warning)' }}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Limpiador PC en esta carpeta
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onOpenTerminal();
              onClose();
            }}
            className={itemClass}
          >
            <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
            Abrir terminal aquí
          </button>

          <div className="my-1 border-t" style={{ borderColor: 'var(--border-subtle)' }} />

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onCut();
              onClose();
            }}
            className={itemClass}
          >
            <Scissors className="h-3.5 w-3.5" aria-hidden="true" />
            Cortar
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onCopy();
              onClose();
            }}
            className={itemClass}
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            Copiar
          </button>

          {canTransferToOtherPane ? (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onMoveToOtherPane();
                onClose();
              }}
              className={itemClass}
            >
              <ArrowRightLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Mover al otro panel
            </button>
          ) : null}

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onRename();
              onClose();
            }}
            className={itemClass}
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            Renombrar (F2)
          </button>

          <div className="my-1 border-t" style={{ borderColor: 'var(--border-subtle)' }} />

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onTrash();
              onClose();
            }}
            className={itemClass}
            style={{ color: 'var(--danger)' }}
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Mover a la papelera
          </button>
        </>
      ) : (
        <>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onNewFolder();
              onClose();
            }}
            className={itemClass}
          >
            <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
            Nueva carpeta
          </button>
          {hasClipboard ? (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onPaste();
                onClose();
              }}
              className={itemClass}
            >
              <ClipboardPaste className="h-3.5 w-3.5" aria-hidden="true" />
              Pegar aquí
            </button>
          ) : null}
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onInspectProperties();
              onClose();
            }}
            className={itemClass}
            style={{ color: 'var(--accent-text)' }}
          >
            <PieChart className="h-3.5 w-3.5" aria-hidden="true" />
            Propiedades de esta carpeta
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onOpenCleaner();
              onClose();
            }}
            className={itemClass}
            style={{ color: 'var(--warning)' }}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Limpiador PC en esta carpeta
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onOpenTerminal();
              onClose();
            }}
            className={itemClass}
          >
            <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
            Abrir terminal aquí
          </button>
        </>
      )}
    </div>
  );
}
