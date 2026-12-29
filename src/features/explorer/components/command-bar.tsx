import { useEffect, useRef } from 'react';
import {
  ArrowDownUp,
  BarChart3,
  ClipboardPaste,
  Columns2,
  Copy,
  Eye,
  EyeOff,
  FilePlus2,
  FolderPlus,
  Info,
  LayoutGrid,
  List,
  PanelRight,
  Pencil,
  PieChart,
  Scissors,
  Sparkles,
  Terminal,
  Trash2,
  Undo2,
} from 'lucide-react';
import type {
  LayoutMode,
  SortDirection,
  SortField,
} from '@/features/explorer/types/explorer';
import { attachToolbarRovingTabindex } from '@/shared/lib/dom-fallbacks';

interface CommandBarProps {
  inDirectory: boolean;
  selectionCount: number;
  hasClipboard: boolean;
  canUndo: boolean;
  splitEnabled: boolean;
  previewOpen: boolean;
  inspectorOpen: boolean;
  weightMode: boolean;
  showHidden: boolean;
  cleanerActive: boolean;
  layoutMode: LayoutMode;
  sortField: SortField;
  sortDirection: SortDirection;
  onNewFolder: () => void;
  onNewFile: () => void;
  onCut: () => void;
  onCopy: () => void;
  onPaste: () => void;
  onRename: () => void;
  onTrash: () => void;
  onUndo: () => void;
  onOpenPropertiesModal: () => void;
  onTogglePreview: () => void;
  onToggleInspector: () => void;
  onToggleWeightMode: () => void;
  onToggleSplit: () => void;
  onOpenTerminal: () => void;
  onToggleHidden: () => void;
  onChangeSort: (field: SortField) => void;
  onToggleLayout: () => void;
  onOpenCleaner: () => void;
}

export function CommandBar({
  inDirectory,
  selectionCount,
  hasClipboard,
  canUndo,
  splitEnabled,
  previewOpen,
  inspectorOpen,
  weightMode,
  showHidden,
  cleanerActive,
  layoutMode,
  sortField,
  sortDirection,
  onNewFolder,
  onNewFile,
  onCut,
  onCopy,
  onPaste,
  onRename,
  onTrash,
  onUndo,
  onOpenPropertiesModal,
  onTogglePreview,
  onToggleInspector,
  onToggleWeightMode,
  onToggleSplit,
  onOpenTerminal,
  onToggleHidden,
  onChangeSort,
  onToggleLayout,
  onOpenCleaner,
}: CommandBarProps) {
  const toolbarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = toolbarRef.current;
    if (!el) return;
    return attachToolbarRovingTabindex(el);
  }, []);

  const focusGroupAttr = { focusgroup: 'toolbar wrap' } as Record<string, string>;

  const hasSelection = selectionCount > 0;
  const singleSelected = selectionCount === 1;

  return (
    <div
      ref={toolbarRef}
      role="toolbar"
      aria-label="Barra de comandos"
      {...focusGroupAttr}
      className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b px-3 py-2"
      style={{
        backgroundColor: 'var(--surface-panel)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="flex flex-wrap items-center gap-1">
        {/* Nuevo */}
        <div role="group" aria-label="Crear nuevo" className="flex items-center gap-1">
          <button
            type="button"
            aria-disabled={!inDirectory}
            onClick={() => inDirectory && onNewFolder()}
            title="Nueva carpeta (Ctrl+Shift+N)"
            className="ferrum-btn ferrum-hoverable inline-flex items-center gap-1.5 rounded-lg border border-transparent px-2.5 py-1.5 text-xs font-medium"
            style={{ color: 'var(--text-primary)' }}
          >
            <FolderPlus className="h-4 w-4" style={{ color: '#f59e0b' }} aria-hidden="true" />
            <span>Nueva carpeta</span>
          </button>

          <button
            type="button"
            aria-disabled={!inDirectory}
            onClick={() => inDirectory && onNewFile()}
            title="Nuevo archivo"
            aria-label="Nuevo archivo"
            className="ferrum-btn ferrum-hoverable inline-flex items-center justify-center rounded-lg border border-transparent px-2 py-1.5"
            style={{ color: 'var(--text-secondary)' }}
          >
            <FilePlus2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <span
          role="separator"
          aria-orientation="vertical"
          className="mx-1 h-5 border-l"
          style={{ borderColor: 'var(--border-subtle)' }}
        />

        {/* Acciones de archivo */}
        <div role="group" aria-label="Operaciones de archivo" className="flex items-center gap-0.5">
          <button
            type="button"
            aria-disabled={!hasSelection}
            onClick={() => hasSelection && onCut()}
            title="Cortar (Ctrl+X)"
            aria-label="Cortar"
            className="ferrum-btn ferrum-hoverable inline-flex items-center justify-center rounded-lg border border-transparent px-2 py-1.5"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Scissors className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-disabled={!hasSelection}
            onClick={() => hasSelection && onCopy()}
            title="Copiar (Ctrl+C)"
            aria-label="Copiar"
            className="ferrum-btn ferrum-hoverable inline-flex items-center justify-center rounded-lg border border-transparent px-2 py-1.5"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Copy className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-disabled={!inDirectory || !hasClipboard}
            onClick={() => inDirectory && hasClipboard && onPaste()}
            title="Pegar (Ctrl+V)"
            aria-label="Pegar"
            className="ferrum-btn ferrum-hoverable inline-flex items-center justify-center rounded-lg border border-transparent px-2 py-1.5"
            style={{ color: hasClipboard ? 'var(--accent-text)' : 'var(--text-secondary)' }}
          >
            <ClipboardPaste className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-disabled={!singleSelected}
            onClick={() => singleSelected && onRename()}
            title="Renombrar (F2)"
            aria-label="Renombrar"
            className="ferrum-btn ferrum-hoverable inline-flex items-center justify-center rounded-lg border border-transparent px-2 py-1.5"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-disabled={!hasSelection}
            onClick={() => hasSelection && onTrash()}
            title="Mover a la papelera (Supr)"
            aria-label="Mover a la papelera"
            className="ferrum-btn ferrum-hoverable inline-flex items-center justify-center rounded-lg border border-transparent px-2 py-1.5"
            style={{ color: hasSelection ? 'var(--danger)' : 'var(--text-secondary)' }}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-disabled={!canUndo}
            onClick={() => canUndo && onUndo()}
            title="Deshacer último cambio (Ctrl+Z)"
            aria-label="Deshacer"
            className="ferrum-btn ferrum-hoverable inline-flex items-center justify-center rounded-lg border border-transparent px-2 py-1.5"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Undo2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <span
          role="separator"
          aria-orientation="vertical"
          className="mx-1 h-5 border-l"
          style={{ borderColor: 'var(--border-subtle)' }}
        />

        {/* Análisis de peso (killer feature) */}
        <div role="group" aria-label="Propiedades y análisis de espacio" className="flex items-center gap-1">
          <button
            type="button"
            aria-disabled={!inDirectory && !hasSelection}
            onClick={() => (inDirectory || hasSelection) && onOpenPropertiesModal()}
            title="Propiedades y distribución de peso (Alt+Enter)"
            className="ferrum-btn ferrum-hoverable inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium"
            style={{
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--surface-card)',
              color: 'var(--text-primary)',
            }}
          >
            <PieChart className="h-3.5 w-3.5" style={{ color: 'var(--accent-text)' }} aria-hidden="true" />
            <span>Propiedades y peso</span>
          </button>

          <button
            type="button"
            aria-pressed={weightMode}
            aria-disabled={!inDirectory}
            onClick={() => inDirectory && onToggleWeightMode()}
            title="Mostrar barras de peso de cada carpeta en la lista"
            className="ferrum-btn ferrum-hoverable inline-flex items-center gap-1.5 rounded-lg border border-transparent px-2.5 py-1.5 text-xs font-medium"
            style={{ color: weightMode ? 'var(--accent-text)' : 'var(--text-secondary)' }}
          >
            <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden xl:inline">Modo peso</span>
          </button>
        </div>

        <span
          role="separator"
          aria-orientation="vertical"
          className="mx-1 h-5 border-l"
          style={{ borderColor: 'var(--border-subtle)' }}
        />

        {/* Dolphin power tools */}
        <div role="group" aria-label="Herramientas avanzadas" className="flex items-center gap-1">
          <button
            type="button"
            aria-pressed={splitEnabled}
            onClick={onToggleSplit}
            title="Vista dividida estilo Dolphin (F3)"
            className="ferrum-btn ferrum-hoverable inline-flex items-center gap-1.5 rounded-lg border border-transparent px-2 py-1.5 text-xs font-medium"
            style={{ color: splitEnabled ? 'var(--accent-text)' : 'var(--text-secondary)' }}
          >
            <Columns2 className="h-4 w-4" aria-hidden="true" />
            <span className="hidden lg:inline">Dividir</span>
          </button>

          <button
            type="button"
            aria-disabled={!inDirectory}
            onClick={() => inDirectory && onOpenTerminal()}
            title="Abrir terminal en esta carpeta (F4)"
            aria-label="Abrir terminal en esta carpeta"
            className="ferrum-btn ferrum-hoverable inline-flex items-center justify-center rounded-lg border border-transparent px-2 py-1.5"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Terminal className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            aria-pressed={showHidden}
            onClick={onToggleHidden}
            title="Mostrar u ocultar archivos ocultos (Ctrl+H)"
            aria-label="Alternar archivos ocultos"
            className="ferrum-btn ferrum-hoverable inline-flex items-center justify-center rounded-lg border border-transparent px-2 py-1.5"
            style={{ color: showHidden ? 'var(--accent-text)' : 'var(--text-secondary)' }}
          >
            {showHidden ? (
              <Eye className="h-4 w-4" aria-hidden="true" />
            ) : (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Right controls: Sort, View, Inspector, Cleaner */}
      <div role="group" aria-label="Vista y limpieza" className="flex items-center gap-1.5">
        <div className="inline-flex items-center gap-1 rounded-lg border px-2 py-1" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--surface-card)' }}>
          <ArrowDownUp className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
          <select
            aria-label="Ordenar por"
            value={sortField}
            onChange={(e) => onChangeSort(e.target.value as SortField)}
            className="bg-transparent text-xs font-medium outline-none"
            style={{ color: 'var(--text-primary)' }}
          >
            <option value="name">Nombre ({sortDirection === 'asc' ? 'A-Z' : 'Z-A'})</option>
            <option value="size">Peso</option>
            <option value="modified">Modificado</option>
            <option value="category">Tipo</option>
          </select>
        </div>

        <button
          type="button"
          onClick={onToggleLayout}
          title={layoutMode === 'details' ? 'Cambiar a cuadrícula' : 'Cambiar a lista de detalles'}
          aria-label="Cambiar vista de archivos"
          className="ferrum-btn ferrum-hoverable inline-flex items-center justify-center rounded-lg border border-transparent px-2 py-1.5"
          style={{ color: 'var(--text-secondary)' }}
        >
          {layoutMode === 'details' ? (
            <LayoutGrid className="h-4 w-4" aria-hidden="true" />
          ) : (
            <List className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          aria-pressed={previewOpen}
          onClick={onTogglePreview}
          title="Panel de vista previa (Alt+P)"
          aria-label="Alternar panel de vista previa"
          className="ferrum-btn ferrum-hoverable inline-flex items-center gap-1.5 rounded-lg border border-transparent px-2 py-1.5 text-xs font-medium"
          style={{ color: previewOpen ? 'var(--accent-text)' : 'var(--text-secondary)' }}
        >
          <PanelRight className="h-4 w-4" aria-hidden="true" />
          <span className="hidden xl:inline">Vista previa</span>
        </button>

        <button
          type="button"
          aria-pressed={inspectorOpen}
          onClick={onToggleInspector}
          title="Panel lateral de inspector y peso"
          aria-label="Alternar panel de inspector"
          className="ferrum-btn ferrum-hoverable inline-flex items-center justify-center rounded-lg border border-transparent px-2 py-1.5"
          style={{ color: inspectorOpen ? 'var(--accent-text)' : 'var(--text-secondary)' }}
        >
          <Info className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          aria-pressed={cleanerActive}
          onClick={onOpenCleaner}
          className="ferrum-btn inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold"
          style={{
            borderColor: cleanerActive ? 'var(--warning)' : 'var(--border-subtle)',
            backgroundColor: cleanerActive ? 'rgba(249, 115, 22, 0.16)' : 'var(--surface-card)',
            color: cleanerActive ? 'var(--warning)' : 'var(--text-primary)',
          }}
        >
          <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--warning)' }} aria-hidden="true" />
          <span>Limpiar PC</span>
        </button>
      </div>
    </div>
  );
}
