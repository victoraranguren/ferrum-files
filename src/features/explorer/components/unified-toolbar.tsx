import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowDownUp,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BarChart3,
  Check,
  ChevronRight,
  ClipboardPaste,
  Columns2,
  Copy,
  Eye,
  EyeOff,
  FilePlus2,
  FolderPlus,
  Home,
  Info,
  LayoutGrid,
  List,
  PanelRight,
  Pencil,
  PieChart,
  RefreshCw,
  Scissors,
  Search,
  Sparkles,
  Terminal,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import type { BreadcrumbSegment } from '@/shared/types/file-system';
import type {
  LayoutMode,
  PaneViewMode,
  SortDirection,
  SortField,
} from '@/features/explorer/types/explorer';
import { attachToolbarRovingTabindex } from '@/shared/lib/dom-fallbacks';

const SORT_OPTIONS: ReadonlyArray<{ field: SortField; label: string }> = [
  { field: 'name', label: 'Nombre' },
  { field: 'size', label: 'Peso' },
  { field: 'modified', label: 'Modificado' },
  { field: 'category', label: 'Tipo' },
];

interface UnifiedToolbarProps {
  mode: PaneViewMode;
  path: string;
  breadcrumbs: BreadcrumbSegment[];
  canGoBack: boolean;
  canGoForward: boolean;
  canGoUp: boolean;
  loading: boolean;
  filterQuery: string;
  editingPathTrigger: number;
  searchFocusTrigger: number;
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
  onBack: () => void;
  onForward: () => void;
  onUp: () => void;
  onRefresh: () => void;
  onNavigate: (path: string) => void;
  onFilterChange: (value: string) => void;
  onDeepSearch: (query: string) => void;
  onClearSearch: () => void;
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

export function UnifiedToolbar({
  mode,
  path,
  breadcrumbs,
  canGoBack,
  canGoForward,
  canGoUp,
  loading,
  filterQuery,
  editingPathTrigger,
  searchFocusTrigger,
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
  onBack,
  onForward,
  onUp,
  onRefresh,
  onNavigate,
  onFilterChange,
  onDeepSearch,
  onClearSearch,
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
}: UnifiedToolbarProps) {
  const [editing, setEditing] = useState(false);
  const [draftPath, setDraftPath] = useState(path);
  const [sortMenuOpen, setSortMenuOpen] = useState(false);

  const pathInputRef = useRef<HTMLInputElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const actionsRef = useRef<HTMLDivElement | null>(null);
  const sortRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setDraftPath(path);
  }, [path]);

  useEffect(() => {
    if (editingPathTrigger > 0) {
      setEditing(true);
      window.setTimeout(() => {
        pathInputRef.current?.focus();
        pathInputRef.current?.select();
      }, 0);
    }
  }, [editingPathTrigger]);

  useEffect(() => {
    if (searchFocusTrigger > 0) {
      searchInputRef.current?.focus();
      searchInputRef.current?.select();
    }
  }, [searchFocusTrigger]);

  useEffect(() => {
    const el = actionsRef.current;
    if (!el) return;
    return attachToolbarRovingTabindex(el);
  }, []);

  useEffect(() => {
    if (!sortMenuOpen) return;
    const onMouseDown = (e: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setSortMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSortMenuOpen(false);
    };
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [sortMenuOpen]);

  const submitPath = () => {
    setEditing(false);
    const trimmed = draftPath.trim();
    if (trimmed) {
      onNavigate(trimmed);
    }
  };

  const hasSelection = selectionCount > 0;
  const singleSelected = selectionCount === 1;
  const showEditGroup = hasSelection || hasClipboard || canUndo;
  const activeSortLabel = SORT_OPTIONS.find((o) => o.field === sortField)?.label ?? 'Nombre';

  const iconBtn =
    'ferrum-btn ferrum-hoverable inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-transparent';

  return (
    <div
      className="flex min-h-11 shrink-0 items-center gap-1.5 border-b px-2.5 py-1.5"
      style={{
        backgroundColor: 'var(--surface-panel)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      {/* Navigation controls */}
      <div className="flex shrink-0 items-center gap-0.5">
        <button
          type="button"
          aria-disabled={!canGoBack}
          onClick={() => canGoBack && onBack()}
          title="Atrás (Alt+Izquierda)"
          aria-label="Atrás"
          className={iconBtn}
          style={{ color: 'var(--text-secondary)' }}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-disabled={!canGoForward}
          onClick={() => canGoForward && onForward()}
          title="Adelante (Alt+Derecha)"
          aria-label="Adelante"
          className={iconBtn}
          style={{ color: 'var(--text-secondary)' }}
        >
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-disabled={!canGoUp}
          onClick={() => canGoUp && onUp()}
          title="Subir carpeta (Alt+Arriba)"
          aria-label="Subir un nivel"
          className={iconBtn}
          style={{ color: 'var(--text-secondary)' }}
        >
          <ArrowUp className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onRefresh}
          title="Actualizar (F5)"
          aria-label="Actualizar vista"
          className={iconBtn}
          style={{ color: 'var(--text-secondary)' }}
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
        </button>
      </div>

      {/* Breadcrumbs / Editable Address Input */}
      <div
        onClick={() => {
          if (!editing) {
            setEditing(true);
            window.setTimeout(() => {
              pathInputRef.current?.focus();
              pathInputRef.current?.select();
            }, 0);
          }
        }}
        className="flex min-h-8 min-w-[140px] flex-1 cursor-text items-center overflow-hidden rounded-lg border px-2.5 py-1"
        style={{
          borderColor: editing ? 'var(--accent)' : 'var(--border-subtle)',
          backgroundColor: 'var(--surface-elevated)',
        }}
      >
        {editing ? (
          <input
            ref={pathInputRef}
            type="text"
            value={draftPath}
            onChange={(e) => setDraftPath(e.target.value)}
            onBlur={() => setEditing(false)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submitPath();
              if (e.key === 'Escape') {
                setDraftPath(path);
                setEditing(false);
              }
            }}
            aria-label="Ruta actual"
            className="w-full bg-transparent font-mono text-xs outline-none"
            style={{ color: 'var(--text-primary)' }}
          />
        ) : mode === 'home' ? (
          <div className="flex items-center gap-1.5 text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
            <Home className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent-text)' }} aria-hidden="true" />
            <span className="truncate">Inicio</span>
          </div>
        ) : mode === 'cleaner' ? (
          <div className="flex items-center gap-1.5 text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
            <Sparkles className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--warning)' }} aria-hidden="true" />
            <span className="truncate">Limpiador PC</span>
          </div>
        ) : (
          <nav
            aria-label="Ruta de carpetas"
            className="ferrum-scroll flex min-w-0 items-center gap-0.5 overflow-x-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {breadcrumbs.map((seg, idx) => (
              <div key={seg.path} className="flex shrink-0 items-center">
                {idx > 0 ? (
                  <ChevronRight
                    className="mx-0.5 h-3.5 w-3.5 shrink-0"
                    style={{ color: 'var(--text-muted)' }}
                    aria-hidden="true"
                  />
                ) : null}
                <button
                  type="button"
                  onClick={() => onNavigate(seg.path)}
                  className="ferrum-hoverable rounded px-1.5 py-0.5 text-xs font-medium"
                  style={{
                    color:
                      idx === breadcrumbs.length - 1
                        ? 'var(--text-primary)'
                        : 'var(--text-secondary)',
                  }}
                >
                  {seg.label}
                </button>
              </div>
            ))}
          </nav>
        )}
      </div>

      {/* Compact Filter + Enter Deep Search */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (filterQuery.trim()) {
            onDeepSearch(filterQuery.trim());
          }
        }}
        className="flex min-h-8 w-36 shrink-0 items-center gap-1.5 rounded-lg border px-2 py-1 lg:w-44 xl:w-52"
        style={{
          borderColor: 'var(--border-subtle)',
          backgroundColor: 'var(--surface-elevated)',
        }}
      >
        <Search className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
        <input
          ref={searchInputRef}
          type="search"
          value={filterQuery}
          onChange={(e) => onFilterChange(e.target.value)}
          placeholder="Filtrar / Enter..."
          aria-label="Filtrar carpeta actual o presionar Enter para búsqueda profunda"
          className="min-w-0 flex-1 bg-transparent text-xs outline-none"
          style={{ color: 'var(--text-primary)' }}
        />
        {filterQuery || mode === 'search' ? (
          <button
            type="button"
            onClick={onClearSearch}
            aria-label="Limpiar búsqueda"
            className="ferrum-hoverable inline-flex h-5 w-5 shrink-0 items-center justify-center rounded"
            style={{ color: 'var(--text-muted)' }}
          >
            <X className="h-3 w-3" aria-hidden="true" />
          </button>
        ) : null}
      </form>

      <span
        role="separator"
        aria-orientation="vertical"
        className="h-5 shrink-0 border-l"
        style={{ borderColor: 'var(--border-subtle)' }}
      />

      {/* Icon-only action toolbar (kept separate from inputs so arrow keys work inside inputs) */}
      <div
        ref={actionsRef}
        role="toolbar"
        aria-label="Acciones rápidas"
        className="flex shrink-0 items-center gap-0.5"
      >
        {/* Create */}
        <button
          type="button"
          aria-disabled={!inDirectory}
          onClick={() => inDirectory && onNewFolder()}
          title="Nueva carpeta (Ctrl+Shift+N)"
          aria-label="Nueva carpeta"
          className={iconBtn}
          style={{ color: '#f59e0b' }}
        >
          <FolderPlus className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-disabled={!inDirectory}
          onClick={() => inDirectory && onNewFile()}
          title="Nuevo archivo"
          aria-label="Nuevo archivo"
          className={iconBtn}
          style={{ color: 'var(--text-secondary)' }}
        >
          <FilePlus2 className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Edit operations: always visible on xl, or dynamically whenever active */}
        <div className={showEditGroup ? 'flex items-center gap-0.5' : 'hidden items-center gap-0.5 xl:flex'}>
          <span
            role="separator"
            aria-orientation="vertical"
            className="mx-0.5 h-5 border-l"
            style={{ borderColor: 'var(--border-subtle)' }}
          />
          <button
            type="button"
            aria-disabled={!hasSelection}
            onClick={() => hasSelection && onCut()}
            title="Cortar (Ctrl+X)"
            aria-label="Cortar"
            className={iconBtn}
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
            className={iconBtn}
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
            className={iconBtn}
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
            className={iconBtn}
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
            className={iconBtn}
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
            className={iconBtn}
            style={{ color: 'var(--text-secondary)' }}
          >
            <Undo2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <span
          role="separator"
          aria-orientation="vertical"
          className="mx-0.5 h-5 border-l"
          style={{ borderColor: 'var(--border-subtle)' }}
        />

        {/* Power tools */}
        <button
          type="button"
          aria-disabled={!inDirectory && !hasSelection}
          onClick={() => (inDirectory || hasSelection) && onOpenPropertiesModal()}
          title="Propiedades y distribución de peso (Alt+Enter)"
          aria-label="Propiedades y peso"
          className={iconBtn}
          style={{ color: 'var(--accent-text)' }}
        >
          <PieChart className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-pressed={weightMode}
          aria-disabled={!inDirectory}
          onClick={() => inDirectory && onToggleWeightMode()}
          title="Modo peso (barras de peso por carpeta)"
          aria-label="Modo peso"
          className={iconBtn}
          style={{ color: weightMode ? 'var(--accent-text)' : 'var(--text-secondary)' }}
        >
          <BarChart3 className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-pressed={splitEnabled}
          onClick={onToggleSplit}
          title="Vista dividida (F3)"
          aria-label="Vista dividida"
          className={iconBtn}
          style={{ color: splitEnabled ? 'var(--accent-text)' : 'var(--text-secondary)' }}
        >
          <Columns2 className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-disabled={!inDirectory}
          onClick={() => inDirectory && onOpenTerminal()}
          title="Abrir terminal aquí (F4)"
          aria-label="Abrir terminal en esta carpeta"
          className={iconBtn}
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
          className={iconBtn}
          style={{ color: showHidden ? 'var(--accent-text)' : 'var(--text-secondary)' }}
        >
          {showHidden ? (
            <Eye className="h-4 w-4" aria-hidden="true" />
          ) : (
            <EyeOff className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        <span
          role="separator"
          aria-orientation="vertical"
          className="mx-0.5 h-5 border-l"
          style={{ borderColor: 'var(--border-subtle)' }}
        />

        {/* Sort popover trigger */}
        <div ref={sortRef} className="relative">
          <button
            type="button"
            aria-expanded={sortMenuOpen}
            aria-haspopup="menu"
            onClick={() => setSortMenuOpen((v) => !v)}
            title={`Ordenar por ${activeSortLabel} (${sortDirection === 'asc' ? 'ascendente' : 'descendente'})`}
            aria-label="Ordenar archivos"
            className={iconBtn}
            style={{ color: sortMenuOpen ? 'var(--accent-text)' : 'var(--text-secondary)' }}
          >
            <ArrowDownUp className="h-4 w-4" aria-hidden="true" />
          </button>

          {sortMenuOpen ? (
            <div
              role="menu"
              aria-label="Ordenar por"
              className="ferrum-popover absolute top-full right-0 z-50 mt-1.5 w-40 rounded-xl border p-1 shadow-2xl"
              style={{
                backgroundColor: 'var(--surface-elevated)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            >
              {SORT_OPTIONS.map((option) => {
                const active = sortField === option.field;
                return (
                  <button
                    key={option.field}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onChangeSort(option.field);
                      setSortMenuOpen(false);
                    }}
                    className="ferrum-hoverable flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-xs"
                    style={{
                      color: active ? 'var(--accent-text)' : 'var(--text-primary)',
                      fontWeight: active ? 600 : 400,
                    }}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {active ? (
                        <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      ) : (
                        <span className="inline-block h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      )}
                      {option.label}
                    </span>
                    {active ? (
                      sortDirection === 'asc' ? (
                        <ArrowUp className="h-3 w-3 shrink-0" aria-hidden="true" />
                      ) : (
                        <ArrowDown className="h-3 w-3 shrink-0" aria-hidden="true" />
                      )
                    ) : null}
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>

        <button
          type="button"
          onClick={onToggleLayout}
          title={layoutMode === 'details' ? 'Cambiar a cuadrícula' : 'Cambiar a lista de detalles'}
          aria-label="Cambiar vista de archivos"
          className={iconBtn}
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
          className={iconBtn}
          style={{ color: previewOpen ? 'var(--accent-text)' : 'var(--text-secondary)' }}
        >
          <PanelRight className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          aria-pressed={inspectorOpen}
          onClick={onToggleInspector}
          title="Panel inspector y peso"
          aria-label="Alternar panel inspector"
          className={iconBtn}
          style={{ color: inspectorOpen ? 'var(--accent-text)' : 'var(--text-secondary)' }}
        >
          <Info className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          aria-pressed={cleanerActive}
          onClick={onOpenCleaner}
          title="Limpiador PC"
          aria-label="Abrir Limpiador PC"
          className={iconBtn}
          style={{
            color: 'var(--warning)',
            backgroundColor: cleanerActive ? 'rgba(249, 115, 22, 0.16)' : undefined,
          }}
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
