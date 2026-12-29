import { useEffect, useRef, useState } from 'react';
import {
  Archive,
  ArrowRightLeft,
  BarChart3,
  CheckSquare,
  ChevronRight,
  ClipboardPaste,
  Code2,
  Columns2,
  Copy,
  CopyPlus,
  ExternalLink,
  Eye,
  FileCode,
  FileText,
  Flame,
  FolderPlus,
  LayoutGrid,
  PackageOpen,
  Pencil,
  PieChart,
  Pin,
  PinOff,
  RefreshCw,
  Scissors,
  Shield,
  Sparkles,
  Terminal,
  Trash2,
} from 'lucide-react';
import type { InstalledApp } from '@/shared/types/file-system';
import type { ContextMenuState, LayoutMode } from '@/features/explorer/types/explorer';
import {
  isArchiveEntry,
  isExecutableCandidate,
} from '@/features/explorer/lib/context-menu-rules';

export interface ContextMenuProps {
  menu: ContextMenuState | null;
  availableApps: InstalledApp[];
  hasClipboard: boolean;
  canTransferToOtherPane: boolean;
  isEntryPinned: boolean;
  layoutMode: LayoutMode;
  showHidden: boolean;
  weightMode: boolean;
  onClose: () => void;
  onOpen: () => void;
  onOpenWithApp: (appId: string) => void;
  onOpenInNewTab: () => void;
  onOpenInOtherPane: () => void;
  onTogglePin: () => void;
  onPreview: () => void;
  onInspectProperties: () => void;
  onOpenCleaner: () => void;
  onOpenTerminal: () => void;
  onNewFolder: () => void;
  onNewTextFile: () => void;
  onNewMarkdownFile: () => void;
  onNewBashScript: () => void;
  onCut: () => void;
  onCopy: () => void;
  onDuplicate: () => void;
  onPaste: () => void;
  onMoveToOtherPane: () => void;
  onRename: () => void;
  onCopyPath: (mode: 'full' | 'name' | 'quoted') => void;
  onCompress: (format: 'zip' | 'tar.gz' | '7z') => void;
  onExtract: (intoSubfolder: boolean) => void;
  onToggleExecutable: () => void;
  onTrash: () => void;
  onDeletePermanent: () => void;
  onSelectAll: () => void;
  onInvertSelection: () => void;
  onRefresh: () => void;
  onToggleLayout: () => void;
  onToggleHidden: () => void;
  onToggleWeightMode: () => void;
}

const ITEM_CLASS =
  'ferrum-hoverable flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-xs';

interface SubMenuProps {
  id: string;
  label: string;
  icon: React.ReactNode;
  activeId: string | null;
  setActiveId: (id: string | null) => void;
  flipLeft: boolean;
  children: React.ReactNode;
}

function SubMenu({
  id,
  label,
  icon,
  activeId,
  setActiveId,
  flipLeft,
  children,
}: SubMenuProps) {
  const open = activeId === id;

  return (
    <div
      className="relative"
      onMouseEnter={() => setActiveId(id)}
    >
      <button
        type="button"
        role="menuitem"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation();
          setActiveId(open ? null : id);
        }}
        className={`${ITEM_CLASS} justify-between`}
        style={{
          backgroundColor: open ? 'var(--surface-hover)' : undefined,
        }}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          {icon}
          <span className="truncate">{label}</span>
        </span>
        <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-60" aria-hidden="true" />
      </button>

      {open ? (
        <div
          role="menu"
          className={`absolute top-0 z-50 w-52 rounded-xl border p-1.5 shadow-2xl ${
            flipLeft ? 'right-full mr-1' : 'left-full ml-1'
          }`}
          style={{
            backgroundColor: 'var(--surface-elevated)',
            borderColor: 'var(--border-strong)',
            color: 'var(--text-primary)',
          }}
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}

export function ContextMenu({
  menu,
  availableApps,
  hasClipboard,
  canTransferToOtherPane,
  isEntryPinned,
  layoutMode,
  showHidden,
  weightMode,
  onClose,
  onOpen,
  onOpenWithApp,
  onOpenInNewTab,
  onOpenInOtherPane,
  onTogglePin,
  onPreview,
  onInspectProperties,
  onOpenCleaner,
  onOpenTerminal,
  onNewFolder,
  onNewTextFile,
  onNewMarkdownFile,
  onNewBashScript,
  onCut,
  onCopy,
  onDuplicate,
  onPaste,
  onMoveToOtherPane,
  onRename,
  onCopyPath,
  onCompress,
  onExtract,
  onToggleExecutable,
  onTrash,
  onDeletePermanent,
  onSelectAll,
  onInvertSelection,
  onRefresh,
  onToggleLayout,
  onToggleHidden,
  onToggleWeightMode,
}: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [activeSubmenu, setActiveSubmenu] = useState<string | null>(null);

  useEffect(() => {
    setActiveSubmenu(null);
  }, [menu]);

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

  const menuWidth = 264;
  const estHeight = menu.entry ? 520 : 340;
  const left = Math.min(menu.x, Math.max(8, window.innerWidth - menuWidth - 12));
  const top = Math.min(menu.y, Math.max(8, window.innerHeight - estHeight - 12));
  const flipSubmenuLeft = left + menuWidth + 220 > window.innerWidth;

  const entry = menu.entry;
  const showExtract = entry ? isArchiveEntry(entry) : false;
  const showExecToggle = entry ? isExecutableCandidate(entry) : false;

  const runAndClose = (fn: () => void) => () => {
    fn();
    onClose();
  };

  const divider = (
    <div className="my-1 border-t" style={{ borderColor: 'var(--border-subtle)' }} />
  );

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
      {entry ? (
        <>
          <button
            type="button"
            role="menuitem"
            onClick={runAndClose(onOpen)}
            onMouseEnter={() => setActiveSubmenu(null)}
            className={`${ITEM_CLASS} font-semibold`}
          >
            <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Abrir
          </button>

          <SubMenu
            id="open-with"
            label="Abrir con"
            icon={<Code2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
            activeId={activeSubmenu}
            setActiveId={setActiveSubmenu}
            flipLeft={flipSubmenuLeft}
          >
            {availableApps.map((app) => (
              <button
                key={app.id}
                type="button"
                role="menuitem"
                onClick={runAndClose(() => onOpenWithApp(app.id))}
                className={ITEM_CLASS}
              >
                <Code2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {app.label}
              </button>
            ))}
            {availableApps.length > 0 ? divider : null}
            <button
              type="button"
              role="menuitem"
              onClick={runAndClose(() => onOpenWithApp('system-dialog'))}
              className={ITEM_CLASS}
            >
              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Otra aplicación del sistema...
            </button>
          </SubMenu>

          {entry.isDir ? (
            <>
              <button
                type="button"
                role="menuitem"
                onClick={runAndClose(onOpenInNewTab)}
                onMouseEnter={() => setActiveSubmenu(null)}
                className={ITEM_CLASS}
              >
                <FolderPlus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Abrir en nueva pestaña
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={runAndClose(onOpenInOtherPane)}
                onMouseEnter={() => setActiveSubmenu(null)}
                className={ITEM_CLASS}
              >
                <Columns2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Abrir en el otro panel
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={runAndClose(onTogglePin)}
                onMouseEnter={() => setActiveSubmenu(null)}
                className={ITEM_CLASS}
              >
                {isEntryPinned ? (
                  <PinOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Pin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
                {isEntryPinned ? 'Quitar de Lugares' : 'Fijar en Lugares'}
              </button>
            </>
          ) : (
            <button
              type="button"
              role="menuitem"
              onClick={runAndClose(onPreview)}
              onMouseEnter={() => setActiveSubmenu(null)}
              className={ITEM_CLASS}
            >
              <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Vista previa rápida
            </button>
          )}

          <button
            type="button"
            role="menuitem"
            onClick={runAndClose(onOpenTerminal)}
            onMouseEnter={() => setActiveSubmenu(null)}
            className={ITEM_CLASS}
          >
            <Terminal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Abrir en Konsole aquí
          </button>

          {divider}

          <button
            type="button"
            role="menuitem"
            onClick={runAndClose(onInspectProperties)}
            onMouseEnter={() => setActiveSubmenu(null)}
            className={ITEM_CLASS}
            style={{ color: 'var(--accent-text)' }}
          >
            <PieChart className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Propiedades y peso por tipo
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={runAndClose(onOpenCleaner)}
            onMouseEnter={() => setActiveSubmenu(null)}
            className={ITEM_CLASS}
            style={{ color: 'var(--warning)' }}
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Limpiador PC en esta carpeta
          </button>

          {divider}

          <button
            type="button"
            role="menuitem"
            onClick={runAndClose(onCut)}
            onMouseEnter={() => setActiveSubmenu(null)}
            className={ITEM_CLASS}
          >
            <Scissors className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Cortar
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={runAndClose(onCopy)}
            onMouseEnter={() => setActiveSubmenu(null)}
            className={ITEM_CLASS}
          >
            <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Copiar
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={runAndClose(onDuplicate)}
            onMouseEnter={() => setActiveSubmenu(null)}
            className={ITEM_CLASS}
          >
            <CopyPlus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Duplicar aquí (Ctrl+D)
          </button>

          {canTransferToOtherPane ? (
            <button
              type="button"
              role="menuitem"
              onClick={runAndClose(onMoveToOtherPane)}
              onMouseEnter={() => setActiveSubmenu(null)}
              className={ITEM_CLASS}
            >
              <ArrowRightLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Mover al otro panel
            </button>
          ) : null}

          <button
            type="button"
            role="menuitem"
            onClick={runAndClose(onRename)}
            onMouseEnter={() => setActiveSubmenu(null)}
            className={ITEM_CLASS}
          >
            <Pencil className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Renombrar (F2)
          </button>

          <SubMenu
            id="copy-path"
            label="Copiar ruta"
            icon={<Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
            activeId={activeSubmenu}
            setActiveId={setActiveSubmenu}
            flipLeft={flipSubmenuLeft}
          >
            <button
              type="button"
              role="menuitem"
              onClick={runAndClose(() => onCopyPath('full'))}
              className={ITEM_CLASS}
            >
              Ruta completa
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={runAndClose(() => onCopyPath('name'))}
              className={ITEM_CLASS}
            >
              Solo nombre
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={runAndClose(() => onCopyPath('quoted'))}
              className={ITEM_CLASS}
            >
              Entre comillas (terminal)
            </button>
          </SubMenu>

          <SubMenu
            id="compress"
            label="Comprimir"
            icon={<Archive className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
            activeId={activeSubmenu}
            setActiveId={setActiveSubmenu}
            flipLeft={flipSubmenuLeft}
          >
            <button
              type="button"
              role="menuitem"
              onClick={runAndClose(() => onCompress('zip'))}
              className={ITEM_CLASS}
            >
              Comprimir como .zip
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={runAndClose(() => onCompress('tar.gz'))}
              className={ITEM_CLASS}
            >
              Comprimir como .tar.gz
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={runAndClose(() => onCompress('7z'))}
              className={ITEM_CLASS}
            >
              Comprimir como .7z
            </button>
          </SubMenu>

          {showExtract ? (
            <SubMenu
              id="extract"
              label="Extraer"
              icon={<PackageOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
              activeId={activeSubmenu}
              setActiveId={setActiveSubmenu}
              flipLeft={flipSubmenuLeft}
            >
              <button
                type="button"
                role="menuitem"
                onClick={runAndClose(() => onExtract(false))}
                className={ITEM_CLASS}
              >
                Extraer aquí
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={runAndClose(() => onExtract(true))}
                className={ITEM_CLASS}
              >
                Extraer en carpeta nueva
              </button>
            </SubMenu>
          ) : null}

          {showExecToggle ? (
            <button
              type="button"
              role="menuitem"
              onClick={runAndClose(onToggleExecutable)}
              onMouseEnter={() => setActiveSubmenu(null)}
              className={ITEM_CLASS}
            >
              <Shield className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {entry.isExecutable ? 'Quitar permiso ejecutable' : 'Hacer ejecutable (chmod +x)'}
            </button>
          ) : null}

          {divider}

          <button
            type="button"
            role="menuitem"
            onClick={runAndClose(onTrash)}
            onMouseEnter={() => setActiveSubmenu(null)}
            className={ITEM_CLASS}
            style={{ color: 'var(--warning)' }}
          >
            <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Mover a la papelera (Supr)
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={runAndClose(onDeletePermanent)}
            onMouseEnter={() => setActiveSubmenu(null)}
            className={ITEM_CLASS}
            style={{ color: 'var(--danger)' }}
          >
            <Flame className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Eliminar permanentemente (Shift+Supr)
          </button>
        </>
      ) : (
        <>
          <SubMenu
            id="create-new"
            label="Crear nuevo"
            icon={<FolderPlus className="h-3.5 w-3.5 shrink-0" style={{ color: '#f59e0b' }} aria-hidden="true" />}
            activeId={activeSubmenu}
            setActiveId={setActiveSubmenu}
            flipLeft={flipSubmenuLeft}
          >
            <button
              type="button"
              role="menuitem"
              onClick={runAndClose(onNewFolder)}
              className={ITEM_CLASS}
            >
              <FolderPlus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Carpeta
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={runAndClose(onNewTextFile)}
              className={ITEM_CLASS}
            >
              <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Archivo de texto vacío
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={runAndClose(onNewMarkdownFile)}
              className={ITEM_CLASS}
            >
              <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Documento Markdown (.md)
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={runAndClose(onNewBashScript)}
              className={ITEM_CLASS}
            >
              <FileCode className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Script Bash (.sh)
            </button>
          </SubMenu>

          {hasClipboard ? (
            <button
              type="button"
              role="menuitem"
              onClick={runAndClose(onPaste)}
              onMouseEnter={() => setActiveSubmenu(null)}
              className={ITEM_CLASS}
            >
              <ClipboardPaste className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Pegar aquí
            </button>
          ) : null}

          <button
            type="button"
            role="menuitem"
            onClick={runAndClose(onSelectAll)}
            onMouseEnter={() => setActiveSubmenu(null)}
            className={ITEM_CLASS}
          >
            <CheckSquare className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Seleccionar todo (Ctrl+A)
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={runAndClose(onInvertSelection)}
            onMouseEnter={() => setActiveSubmenu(null)}
            className={ITEM_CLASS}
          >
            <ArrowRightLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Invertir selección
          </button>

          {divider}

          <SubMenu
            id="open-dir-in"
            label="Abrir en"
            icon={<Terminal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
            activeId={activeSubmenu}
            setActiveId={setActiveSubmenu}
            flipLeft={flipSubmenuLeft}
          >
            <button
              type="button"
              role="menuitem"
              onClick={runAndClose(onOpenTerminal)}
              className={ITEM_CLASS}
            >
              <Terminal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Konsole aquí (F4)
            </button>
            {availableApps
              .filter((app) => app.id !== 'ark')
              .map((app) => (
                <button
                  key={app.id}
                  type="button"
                  role="menuitem"
                  onClick={runAndClose(() => onOpenWithApp(app.id))}
                  className={ITEM_CLASS}
                >
                  <Code2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {app.label}
                </button>
              ))}
          </SubMenu>

          <button
            type="button"
            role="menuitem"
            onClick={runAndClose(() => onCopyPath('full'))}
            onMouseEnter={() => setActiveSubmenu(null)}
            className={ITEM_CLASS}
          >
            <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Copiar ruta de esta carpeta
          </button>

          {divider}

          <SubMenu
            id="view-options"
            label="Ver y ordenar"
            icon={<LayoutGrid className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
            activeId={activeSubmenu}
            setActiveId={setActiveSubmenu}
            flipLeft={flipSubmenuLeft}
          >
            <button
              type="button"
              role="menuitem"
              onClick={runAndClose(onRefresh)}
              className={ITEM_CLASS}
            >
              <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Actualizar (F5)
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={runAndClose(onToggleLayout)}
              className={ITEM_CLASS}
            >
              <LayoutGrid className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {layoutMode === 'details' ? 'Cambiar a cuadrícula' : 'Cambiar a lista'}
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={runAndClose(onToggleHidden)}
              className={ITEM_CLASS}
            >
              <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {showHidden ? 'Ocultar archivos ocultos' : 'Mostrar archivos ocultos'}
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={runAndClose(onToggleWeightMode)}
              className={ITEM_CLASS}
            >
              <BarChart3 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {weightMode ? 'Desactivar modo peso' : 'Activar modo peso'}
            </button>
          </SubMenu>

          <button
            type="button"
            role="menuitem"
            onClick={runAndClose(onInspectProperties)}
            onMouseEnter={() => setActiveSubmenu(null)}
            className={ITEM_CLASS}
            style={{ color: 'var(--accent-text)' }}
          >
            <PieChart className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Propiedades de esta carpeta
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={runAndClose(onOpenCleaner)}
            onMouseEnter={() => setActiveSubmenu(null)}
            className={ITEM_CLASS}
            style={{ color: 'var(--warning)' }}
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Limpiador PC en esta carpeta
          </button>
        </>
      )}
    </div>
  );
}
