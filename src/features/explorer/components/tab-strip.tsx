import { Folder, Home, Moon, Palette, Plus, Sparkles, Sun, X } from 'lucide-react';
import type { ExplorerTab } from '@/features/explorer/types/explorer';
import type { ThemeMode } from '@/core/theme/use-theme';
import { AppearancePopover } from '@/features/explorer/components/appearance-popover';

interface TabStripProps {
  tabs: ExplorerTab[];
  activeTabId: string;
  theme: ThemeMode;
  zoom: number;
  fontSize: number;
  isDefaultAppearance: boolean;
  hasCustomStyle: boolean;
  onSelectTab: (tabId: string) => void;
  onCloseTab: (tabId: string) => void;
  onNewTab: () => void;
  onToggleTheme: () => void;
  onOpenThemeStudio: () => void;
  onChangeZoom: (zoom: number) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  onChangeFontSize: (size: number) => void;
  onIncreaseFontSize: () => void;
  onDecreaseFontSize: () => void;
  onResetFontSize: () => void;
  onResetAppearance: () => void;
}

export function TabStrip({
  tabs,
  activeTabId,
  theme,
  zoom,
  fontSize,
  isDefaultAppearance,
  hasCustomStyle,
  onSelectTab,
  onCloseTab,
  onNewTab,
  onToggleTheme,
  onOpenThemeStudio,
  onChangeZoom,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onChangeFontSize,
  onIncreaseFontSize,
  onDecreaseFontSize,
  onResetFontSize,
  onResetAppearance,
}: TabStripProps) {
  return (
    <div
      className="flex min-h-10 shrink-0 items-end justify-between gap-2 border-b px-2 pt-1.5"
      style={{
        backgroundColor: 'var(--surface-base)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="flex min-w-0 flex-1 items-end gap-1 overflow-x-auto">
        {tabs.map((tab) => {
          const isActive = tab.id === activeTabId;
          const activePane = tab[tab.activeSlot];
          const Icon =
            activePane.mode === 'home'
              ? Home
              : activePane.mode === 'cleaner'
                ? Sparkles
                : Folder;

          return (
            <div
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectTab(tab.id)}
              onMouseDown={(e) => {
                if (e.button === 1 && tabs.length > 1) {
                  e.preventDefault();
                  onCloseTab(tab.id);
                }
              }}
              className="group flex min-h-8 max-w-[230px] min-w-[120px] cursor-pointer items-center justify-between gap-2 rounded-t-lg border border-b-0 px-3 py-1 text-xs"
              style={{
                backgroundColor: isActive ? 'var(--surface-panel)' : 'transparent',
                borderColor: isActive ? 'var(--border-subtle)' : 'transparent',
                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
              }}
            >
              <div className="flex min-w-0 items-center gap-2">
                <Icon
                  className="h-3.5 w-3.5 shrink-0"
                  style={{
                    color:
                      activePane.mode === 'cleaner'
                        ? 'var(--warning)'
                        : activePane.mode === 'home'
                          ? 'var(--accent-text)'
                          : '#f59e0b',
                  }}
                  aria-hidden="true"
                />
                <span className="truncate font-medium">{tab.title}</span>
              </div>

              {tabs.length > 1 ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onCloseTab(tab.id);
                  }}
                  aria-label={`Cerrar pestaña ${tab.title}`}
                  className="ferrum-hoverable inline-flex h-5 w-5 shrink-0 items-center justify-center rounded opacity-60 hover:opacity-100"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          );
        })}

        <button
          type="button"
          onClick={onNewTab}
          title="Nueva pestaña (Ctrl+T)"
          aria-label="Abrir nueva pestaña"
          className="ferrum-btn ferrum-hoverable mb-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
          style={{ color: 'var(--text-secondary)' }}
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="mb-1 flex shrink-0 items-center gap-1 pr-1">
        <span
          className="hidden pr-1 text-2xs font-semibold tracking-wide md:inline"
          style={{ color: 'var(--text-muted)' }}
        >
          FERRUM FILES
        </span>

        <AppearancePopover
          zoom={zoom}
          fontSize={fontSize}
          isDefault={isDefaultAppearance}
          onChangeZoom={onChangeZoom}
          onZoomIn={onZoomIn}
          onZoomOut={onZoomOut}
          onResetZoom={onResetZoom}
          onChangeFontSize={onChangeFontSize}
          onIncreaseFontSize={onIncreaseFontSize}
          onDecreaseFontSize={onDecreaseFontSize}
          onResetFontSize={onResetFontSize}
          onResetAll={onResetAppearance}
        />

        <button
          type="button"
          onClick={onOpenThemeStudio}
          title="Temas, fondos y transparencia"
          aria-label="Personalizar temas, fondos y transparencia"
          className="ferrum-btn ferrum-hoverable inline-flex h-7 w-7 items-center justify-center rounded-lg border"
          style={{
            borderColor: hasCustomStyle ? 'var(--border-strong)' : 'transparent',
            color: hasCustomStyle ? 'var(--accent-text)' : 'var(--text-secondary)',
          }}
        >
          <Palette className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
          aria-label={theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
          className="ferrum-btn ferrum-hoverable inline-flex h-7 w-7 items-center justify-center rounded-lg"
          style={{ color: 'var(--text-secondary)' }}
        >
          {theme === 'dark' ? (
            <Sun className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Moon className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}
