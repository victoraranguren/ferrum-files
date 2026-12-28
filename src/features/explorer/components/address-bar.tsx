import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronRight,
  Home,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type { BreadcrumbSegment } from '@/shared/types/file-system';
import type { PaneViewMode } from '@/features/explorer/types/explorer';

interface AddressBarProps {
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
  onBack: () => void;
  onForward: () => void;
  onUp: () => void;
  onRefresh: () => void;
  onNavigate: (path: string) => void;
  onFilterChange: (value: string) => void;
  onDeepSearch: (query: string) => void;
  onClearSearch: () => void;
}

export function AddressBar({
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
  onBack,
  onForward,
  onUp,
  onRefresh,
  onNavigate,
  onFilterChange,
  onDeepSearch,
  onClearSearch,
}: AddressBarProps) {
  const [editing, setEditing] = useState(false);
  const [draftPath, setDraftPath] = useState(path);
  const pathInputRef = useRef<HTMLInputElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setDraftPath(path);
  }, [path]);

  useEffect(() => {
    if (editingPathTrigger > 0) {
      setEditing(true);
      setTimeout(() => {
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

  const submitPath = () => {
    setEditing(false);
    const trimmed = draftPath.trim();
    if (trimmed) {
      onNavigate(trimmed);
    }
  };

  return (
    <div
      className="flex min-h-11 shrink-0 items-center gap-2 border-b px-3 py-1.5"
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
          className="ferrum-btn ferrum-hoverable inline-flex h-7 w-7 items-center justify-center rounded-md"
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
          className="ferrum-btn ferrum-hoverable inline-flex h-7 w-7 items-center justify-center rounded-md"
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
          className="ferrum-btn ferrum-hoverable inline-flex h-7 w-7 items-center justify-center rounded-md"
          style={{ color: 'var(--text-secondary)' }}
        >
          <ArrowUp className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onRefresh}
          title="Actualizar (F5)"
          aria-label="Actualizar vista"
          className="ferrum-btn ferrum-hoverable inline-flex h-7 w-7 items-center justify-center rounded-md"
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
            setTimeout(() => {
              pathInputRef.current?.focus();
              pathInputRef.current?.select();
            }, 0);
          }
        }}
        className="flex min-h-8 min-w-0 flex-1 cursor-text items-center overflow-hidden rounded-lg border px-2.5 py-1"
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
            <Home className="h-3.5 w-3.5" style={{ color: 'var(--accent-text)' }} aria-hidden="true" />
            <span>Inicio</span>
          </div>
        ) : mode === 'cleaner' ? (
          <div className="flex items-center gap-1.5 text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
            <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--warning)' }} aria-hidden="true" />
            <span>Limpiador Inteligente del PC</span>
          </div>
        ) : (
          <nav
            aria-label="Ruta de carpetas"
            className="flex min-w-0 items-center gap-0.5 overflow-x-auto"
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

      {/* Instant filter + Enter for Rust deep search */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (filterQuery.trim()) {
            onDeepSearch(filterQuery.trim());
          }
        }}
        className="flex min-h-8 w-56 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1 lg:w-64"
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
          placeholder="Filtrar o Enter para buscar..."
          aria-label="Filtrar carpeta actual o presionar Enter para búsqueda profunda"
          className="min-w-0 flex-1 bg-transparent text-xs outline-none"
          style={{ color: 'var(--text-primary)' }}
        />
        {filterQuery || mode === 'search' ? (
          <button
            type="button"
            onClick={onClearSearch}
            aria-label="Limpiar búsqueda"
            className="ferrum-hoverable inline-flex h-5 w-5 items-center justify-center rounded"
            style={{ color: 'var(--text-muted)' }}
          >
            <X className="h-3 w-3" aria-hidden="true" />
          </button>
        ) : null}
      </form>
    </div>
  );
}
