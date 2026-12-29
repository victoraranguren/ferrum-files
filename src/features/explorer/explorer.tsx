import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { listen } from '@tauri-apps/api/event';
import { getCurrentWebview } from '@tauri-apps/api/webview';
import type {
  DriveInfo,
  FileEntry,
  NavigateEvent,
  PlaceItem,
  StartupContext,
} from '@/shared/types/file-system';
import { NavigateEventSchema } from '@/shared/types/file-system';
import type {
  ClipboardState,
  ContextMenuState,
  ExplorerTab,
  LayoutMode,
  PaneSlot,
  PaneState,
  SortDirection,
  SortField,
} from '@/features/explorer/types/explorer';
import {
  copyItems,
  createFile,
  createFolder,
  deleteItemsPermanently,
  getPlacesAndDrives,
  getStartupPath,
  listDirectory,
  mountDrive,
  moveItems,
  openInTerminal,
  openItem,
  readSystemClipboardFiles,
  renameItem,
  searchDirectory,
  syncSystemClipboard,
  trashItems,
  undoLastAction,
  unmountDrive,
} from '@/features/explorer/services/explorer-ipc';
import { TabStrip } from '@/features/explorer/components/tab-strip';
import { CommandBar } from '@/features/explorer/components/command-bar';
import { AddressBar } from '@/features/explorer/components/address-bar';
import { Sidebar } from '@/features/explorer/components/sidebar';
import { HomeView } from '@/features/explorer/components/home-view';
import { FilePane } from '@/features/explorer/components/file-pane';
import { ContextMenu } from '@/features/explorer/components/context-menu';
import {
  NamePromptDialog,
  type NamePromptRequest,
} from '@/features/explorer/components/name-prompt-dialog';
import { StatusBar } from '@/features/explorer/components/status-bar';
import { PreviewPane } from '@/features/explorer/components/preview-pane';
import { ThemeStudioModal } from '@/features/explorer/components/theme-studio-modal';
import { WallpaperBackdrop } from '@/shared/components/wallpaper-backdrop';
import { FolderProperties, computeDirectorySizes } from '@/features/folder-properties';
import {
  openCleanerForFolder,
  PcCleaner,
  setCleanerActiveTab,
  useCleanerRunning,
} from '@/features/pc-cleaner';
import {
  ConfirmTrashDialog,
  type DeleteRequest,
} from '@/shared/components/confirm-trash-dialog';
import { formatBytes } from '@/shared/lib/format';
import { useTheme } from '@/core/theme/use-theme';
import {
  clampZoom,
  useAppearance,
  ZOOM_KEY_STEP,
  ZOOM_STEP,
} from '@/core/appearance/use-appearance';

function createInitialPane(homePath: string, mode: PaneState['mode'] = 'home'): PaneState {
  return {
    mode,
    path: homePath,
    history: mode === 'directory' ? [homePath] : [],
    historyIndex: mode === 'directory' ? 0 : -1,
    listing: null,
    searchQuery: '',
    searchResults: [],
    filterQuery: '',
    selectedPaths: [],
    loading: false,
    error: null,
    weightMode: false,
    loadingWeights: false,
    weightsByPath: {},
  };
}

function titleFromPath(path: string, mode: PaneState['mode']): string {
  if (mode === 'home') return 'Inicio';
  if (mode === 'cleaner') return 'Limpiador PC';
  if (mode === 'search') return 'Búsqueda';
  if (path === '/') return 'Sistema (/)';
  const parts = path.replace(/\/+$/, '').split('/');
  return parts[parts.length - 1] || path;
}

let tabCounter = 1;

interface ExplorerProps {
  initialContext?: StartupContext;
}

export function Explorer({ initialContext }: ExplorerProps = {}) {
  const { theme, isDefaultStyle, toggleTheme } = useTheme();
  const [themeStudioOpen, setThemeStudioOpen] = useState(false);
  const cleanerScanning = useCleanerRunning();
  const {
    zoom,
    fontSize,
    isDefault: isDefaultAppearance,
    setZoom,
    zoomIn,
    zoomOut,
    resetZoom,
    setFontSize,
    increaseFontSize,
    decreaseFontSize,
    resetFontSize,
    resetAppearance,
  } = useAppearance();

  const [homePath, setHomePath] = useState<string>('');
  const [places, setPlaces] = useState<PlaceItem[]>([]);
  const [drives, setDrives] = useState<DriveInfo[]>([]);
  const [busyDriveId, setBusyDriveId] = useState<string | null>(null);

  const [tabs, setTabs] = useState<ExplorerTab[]>(() => [
    {
      id: 'tab-1',
      title: 'Inicio',
      splitEnabled: false,
      activeSlot: 'primary',
      primary: createInitialPane('', 'home'),
      secondary: createInitialPane('', 'directory'),
    },
  ]);
  const [activeTabId, setActiveTabId] = useState<string>('tab-1');

  const [showHidden, setShowHidden] = useState(false);
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('details');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [clipboard, setClipboard] = useState<ClipboardState | null>(null);
  const [canUndo, setCanUndo] = useState(false);

  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [inspectorTarget, setInspectorTarget] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('ferrum-preview-pane-open') === '1';
    } catch {
      return false;
    }
  });
  const [propertiesModalPath, setPropertiesModalPath] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState(0);

  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);
  const [namePrompt, setNamePrompt] = useState<NamePromptRequest | null>(null);
  const [deleteRequest, setDeleteRequest] = useState<DeleteRequest | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const [editingPathTrigger, setEditingPathTrigger] = useState(0);
  const [searchFocusTrigger, setSearchFocusTrigger] = useState(0);
  const [dragOver, setDragOver] = useState(false);

  const statusTimerRef = useRef<number | null>(null);

  const announce = useCallback((message: string) => {
    setStatusMessage(message);
    if (statusTimerRef.current !== null) {
      window.clearTimeout(statusTimerRef.current);
    }
    statusTimerRef.current = window.setTimeout(() => {
      setStatusMessage('');
    }, 4500);
  }, []);

  const activeTab = useMemo(
    () => tabs.find((t) => t.id === activeTabId) ?? tabs[0]!,
    [tabs, activeTabId],
  );
  const activePane = activeTab[activeTab.activeSlot];

  const updatePane = useCallback(
    (tabId: string, slot: PaneSlot, updater: (pane: PaneState) => PaneState) => {
      setTabs((prev) =>
        prev.map((tab) => {
          if (tab.id !== tabId) return tab;
          const nextPane = updater(tab[slot]);
          const nextTitle =
            tab.activeSlot === slot ? titleFromPath(nextPane.path, nextPane.mode) : tab.title;
          return {
            ...tab,
            title: nextTitle,
            [slot]: nextPane,
          };
        }),
      );
    },
    [],
  );

  const loadDirectoryIntoPane = useCallback(
    async (
      tabId: string,
      slot: PaneSlot,
      path: string,
      options?: { pushHistory?: boolean; hiddenOverride?: boolean; selectPath?: string | null },
    ) => {
      const hidden = options?.hiddenOverride ?? showHidden;
      const pushHistory = options?.pushHistory ?? true;

      updatePane(tabId, slot, (prev) => {
        const nextHistory = pushHistory
          ? [...prev.history.slice(0, prev.historyIndex + 1), path]
          : prev.history;
        const nextIndex = pushHistory ? nextHistory.length - 1 : prev.historyIndex;

        return {
          ...prev,
          mode: 'directory',
          path,
          history: nextHistory,
          historyIndex: nextIndex,
          selectedPaths: [],
          filterQuery: '',
          loading: true,
          error: null,
          weightsByPath: prev.path === path ? prev.weightsByPath : {},
        };
      });

      try {
        const listing = await listDirectory(path, hidden);
        const initialSelection =
          options?.selectPath && listing.entries.some((e) => e.path === options.selectPath)
            ? [options.selectPath]
            : [];
        updatePane(tabId, slot, (prev) => ({
          ...prev,
          path: listing.path,
          listing,
          selectedPaths: initialSelection,
          loading: false,
          error: null,
        }));
      } catch (err) {
        updatePane(tabId, slot, (prev) => ({
          ...prev,
          loading: false,
          error: err instanceof Error ? err.message : 'No se pudo cargar la carpeta',
        }));
      }
    },
    [showHidden, updatePane],
  );

  const loadWeightsForPane = useCallback(
    async (tabId: string, slot: PaneSlot, path: string, hidden: boolean) => {
      updatePane(tabId, slot, (prev) => ({ ...prev, loadingWeights: true }));
      try {
        const weights = await computeDirectorySizes(path, hidden);
        const map: Record<string, (typeof weights)[number]> = {};
        for (const w of weights) {
          map[w.path] = w;
        }
        updatePane(tabId, slot, (prev) => ({
          ...prev,
          loadingWeights: false,
          weightsByPath: map,
        }));
      } catch {
        updatePane(tabId, slot, (prev) => ({ ...prev, loadingWeights: false }));
      }
    },
    [updatePane],
  );

  const refreshPlaces = useCallback(async () => {
    try {
      const summary = await getPlacesAndDrives();
      setHomePath(summary.homePath);
      setPlaces(summary.places);
      setDrives(summary.drives);
    } catch (err) {
      announce(err instanceof Error ? err.message : 'Error al leer unidades del sistema');
    }
  }, [announce]);

  useEffect(() => {
    void refreshPlaces();
  }, [refreshPlaces]);

  // Apply startup CLI context (`ferrum /path`, `--select`, `--properties`)
  const startupCheckedRef = useRef(false);
  useEffect(() => {
    if (startupCheckedRef.current) return;
    startupCheckedRef.current = true;

    const applyStartup = (
      startupDir: string | null | undefined,
      selectPath?: string | null,
      openProps?: boolean,
    ) => {
      if (startupDir) {
        void loadDirectoryIntoPane('tab-1', 'primary', startupDir, {
          pushHistory: true,
          selectPath,
        });
      }
      if (openProps && (selectPath || startupDir)) {
        setPropertiesModalPath(selectPath ?? startupDir ?? null);
      }
    };

    if (initialContext) {
      applyStartup(
        initialContext.startupPath,
        initialContext.selectPath,
        initialContext.openProperties,
      );
      return;
    }

    void getStartupPath()
      .then((startupDir) => applyStartup(startupDir))
      .catch(() => {
        // Ignore outside Tauri runtime
      });
  }, [initialContext, loadDirectoryIntoPane]);

  // Listen for D-Bus org.freedesktop.FileManager1 navigation events ("Show in folder" from browsers)
  useEffect(() => {
    let unlisten: (() => void) | undefined;
    void listen<NavigateEvent>('ferrum://navigate', (event) => {
      const parsed = NavigateEventSchema.safeParse(event.payload);
      if (!parsed.success) return;
      const { path, selectPath, openProperties } = parsed.data;
      void loadDirectoryIntoPane(activeTab.id, activeTab.activeSlot, path, {
        pushHistory: true,
        selectPath,
      });
      if (openProperties) {
        setPropertiesModalPath(selectPath ?? path);
      }
      if (selectPath) {
        announce(`Mostrando ${selectPath.split('/').pop() ?? selectPath}`);
      }
    })
      .then((fn) => {
        unlisten = fn;
      })
      .catch(() => {
        // Ignore outside Tauri runtime
      });

    return () => {
      unlisten?.();
    };
  }, [activeTab.id, activeTab.activeSlot, loadDirectoryIntoPane, announce]);

  // Keep inspector synced with active folder or single selected folder when open
  useEffect(() => {
    if (!inspectorOpen) return;
    if (activePane.selectedPaths.length === 1) {
      setInspectorTarget(activePane.selectedPaths[0] ?? null);
    } else if (activePane.mode === 'directory' && activePane.path) {
      setInspectorTarget(activePane.path);
    }
  }, [inspectorOpen, activePane.mode, activePane.path, activePane.selectedPaths]);

  const refreshActivePanes = useCallback(
    (hiddenOverride?: boolean) => {
      if (activeTab.primary.mode === 'directory' && activeTab.primary.path) {
        void loadDirectoryIntoPane(activeTab.id, 'primary', activeTab.primary.path, {
          pushHistory: false,
          hiddenOverride,
        });
      }
      if (activeTab.splitEnabled && activeTab.secondary.mode === 'directory' && activeTab.secondary.path) {
        void loadDirectoryIntoPane(activeTab.id, 'secondary', activeTab.secondary.path, {
          pushHistory: false,
          hiddenOverride,
        });
      }
      setRefreshToken((n) => n + 1);
      void refreshPlaces();
    },
    [activeTab, loadDirectoryIntoPane, refreshPlaces],
  );

  // Listen for external OS file drops onto the Ferrum window
  useEffect(() => {
    let unlisten: (() => void) | undefined;
    try {
      void getCurrentWebview()
        .onDragDropEvent((event) => {
          const payload = event.payload;
          if (payload.type === 'over' || payload.type === 'enter') {
            setDragOver(true);
            return;
          }
          setDragOver(false);
          if (payload.type === 'drop' && payload.paths.length > 0) {
            const targetDir = activePane.mode === 'directory' ? activePane.path : '';
            if (!targetDir) {
              announce('Abre una carpeta para soltar archivos aquí');
              return;
            }
            void copyItems(payload.paths, targetDir)
              .then((res) => {
                announce(`Se importaron ${res.affectedCount} archivo(s)`);
                refreshActivePanes();
              })
              .catch((err) => {
                announce(err instanceof Error ? err.message : 'No se pudieron copiar los archivos');
              });
          }
        })
        .then((fn) => {
          unlisten = fn;
        })
        .catch(() => {
          // Ignore outside Tauri runtime
        });
    } catch {
      // Ignore outside Tauri runtime
    }

    return () => {
      unlisten?.();
    };
  }, [activePane.mode, activePane.path, announce, refreshActivePanes]);

  const navigateSlot = useCallback(
    (slot: PaneSlot, path: string) => {
      void loadDirectoryIntoPane(activeTab.id, slot, path, { pushHistory: true });
    },
    [activeTab.id, loadDirectoryIntoPane],
  );

  const navigateActive = useCallback(
    (path: string) => {
      navigateSlot(activeTab.activeSlot, path);
    },
    [activeTab.activeSlot, navigateSlot],
  );

  const handleOpenOrMountDrive = useCallback(
    async (drive: DriveInfo) => {
      if (drive.isMounted && drive.mountPoint) {
        navigateActive(drive.mountPoint);
        return;
      }

      const target = drive.objectPath ?? drive.devicePath ?? drive.id;
      setBusyDriveId(drive.id);
      try {
        const mountPoint = await mountDrive(target);
        await refreshPlaces();
        announce(`Unidad "${drive.name}" montada en ${mountPoint}`);
        navigateActive(mountPoint);
      } catch (err) {
        announce(err instanceof Error ? err.message : 'No se pudo montar la unidad');
      } finally {
        setBusyDriveId(null);
      }
    },
    [announce, navigateActive, refreshPlaces],
  );

  const handleUnmountDrive = useCallback(
    async (drive: DriveInfo) => {
      const target = drive.objectPath ?? drive.devicePath ?? drive.id;
      setBusyDriveId(drive.id);
      try {
        if (
          drive.mountPoint &&
          activePane.mode === 'directory' &&
          activePane.path.startsWith(drive.mountPoint)
        ) {
          updatePane(activeTab.id, activeTab.activeSlot, (prev) => ({
            ...prev,
            mode: 'home',
            selectedPaths: [],
            error: null,
          }));
        }
        await unmountDrive(target);
        await refreshPlaces();
        announce(`Unidad "${drive.name}" desmontada`);
      } catch (err) {
        announce(err instanceof Error ? err.message : 'No se pudo desmontar la unidad');
      } finally {
        setBusyDriveId(null);
      }
    },
    [activePane.mode, activePane.path, activeTab.activeSlot, activeTab.id, announce, refreshPlaces, updatePane],
  );

  const setActiveSlot = useCallback(
    (slot: PaneSlot) => {
      setTabs((prev) =>
        prev.map((tab) => {
          if (tab.id !== activeTab.id) return tab;
          const nextPane = tab[slot];
          return {
            ...tab,
            activeSlot: slot,
            title: titleFromPath(nextPane.path, nextPane.mode),
          };
        }),
      );
    },
    [activeTab.id],
  );

  const handleOpenEntry = useCallback(
    async (slot: PaneSlot, entry: FileEntry) => {
      if (entry.isDir) {
        navigateSlot(slot, entry.path);
        return;
      }
      try {
        await openItem(entry.path);
      } catch (err) {
        announce(err instanceof Error ? err.message : 'No se pudo abrir el archivo');
      }
    },
    [navigateSlot, announce],
  );

  const handleNewTab = useCallback(
    (initialPath?: string) => {
      tabCounter += 1;
      const id = `tab-${tabCounter}`;
      const target = initialPath ?? '';
      const mode: PaneState['mode'] = target ? 'directory' : 'home';
      const newTab: ExplorerTab = {
        id,
        title: titleFromPath(target, mode),
        splitEnabled: false,
        activeSlot: 'primary',
        primary: createInitialPane(target || homePath, mode),
        secondary: createInitialPane(homePath, 'directory'),
      };
      setTabs((prev) => [...prev, newTab]);
      setActiveTabId(id);
      if (target) {
        void loadDirectoryIntoPane(id, 'primary', target, { pushHistory: true });
      }
    },
    [homePath, loadDirectoryIntoPane],
  );

  const handleCloseTab = useCallback(
    (tabId: string) => {
      setTabs((prev) => {
        if (prev.length <= 1) return prev;
        const idx = prev.findIndex((t) => t.id === tabId);
        const filtered = prev.filter((t) => t.id !== tabId);
        if (tabId === activeTabId) {
          const fallback = filtered[Math.max(0, idx - 1)] ?? filtered[0]!;
          setActiveTabId(fallback.id);
        }
        return filtered;
      });
    },
    [activeTabId],
  );

  const handleToggleSplit = useCallback(() => {
    const nextSplit = !activeTab.splitEnabled;
    const seedPath =
      activeTab.primary.mode === 'directory' && activeTab.primary.path
        ? activeTab.primary.path
        : homePath || '/';

    setTabs((prev) =>
      prev.map((tab) => {
        if (tab.id !== activeTab.id) return tab;
        return {
          ...tab,
          splitEnabled: nextSplit,
          activeSlot: nextSplit ? tab.activeSlot : 'primary',
        };
      }),
    );

    if (nextSplit && !activeTab.secondary.listing) {
      void loadDirectoryIntoPane(activeTab.id, 'secondary', seedPath, { pushHistory: true });
    }
  }, [activeTab, homePath, loadDirectoryIntoPane]);

  const handleGoHome = useCallback(() => {
    updatePane(activeTab.id, activeTab.activeSlot, (prev) => ({
      ...prev,
      mode: 'home',
      selectedPaths: [],
      error: null,
    }));
  }, [activeTab.id, activeTab.activeSlot, updatePane]);

  const handleGoCleaner = useCallback(() => {
    updatePane(activeTab.id, activeTab.activeSlot, (prev) => ({
      ...prev,
      mode: 'cleaner',
      selectedPaths: [],
      error: null,
    }));
  }, [activeTab.id, activeTab.activeSlot, updatePane]);

  const handleBack = useCallback(() => {
    if (activePane.historyIndex <= 0) return;
    const prevIdx = activePane.historyIndex - 1;
    const prevPath = activePane.history[prevIdx];
    if (!prevPath) return;
    updatePane(activeTab.id, activeTab.activeSlot, (p) => ({ ...p, historyIndex: prevIdx }));
    void loadDirectoryIntoPane(activeTab.id, activeTab.activeSlot, prevPath, { pushHistory: false });
  }, [activePane, activeTab.id, activeTab.activeSlot, updatePane, loadDirectoryIntoPane]);

  const handleForward = useCallback(() => {
    if (activePane.historyIndex >= activePane.history.length - 1) return;
    const nextIdx = activePane.historyIndex + 1;
    const nextPath = activePane.history[nextIdx];
    if (!nextPath) return;
    updatePane(activeTab.id, activeTab.activeSlot, (p) => ({ ...p, historyIndex: nextIdx }));
    void loadDirectoryIntoPane(activeTab.id, activeTab.activeSlot, nextPath, { pushHistory: false });
  }, [activePane, activeTab.id, activeTab.activeSlot, updatePane, loadDirectoryIntoPane]);

  const handleUp = useCallback(() => {
    const parent = activePane.listing?.parentPath;
    if (parent) navigateActive(parent);
  }, [activePane.listing?.parentPath, navigateActive]);

  const handleDeepSearch = useCallback(
    async (query: string) => {
      const searchRoot = activePane.path || homePath || '/';
      updatePane(activeTab.id, activeTab.activeSlot, (prev) => ({
        ...prev,
        mode: 'search',
        searchQuery: query,
        loading: true,
        error: null,
        selectedPaths: [],
      }));
      try {
        const results = await searchDirectory(searchRoot, query, showHidden, 250);
        updatePane(activeTab.id, activeTab.activeSlot, (prev) => ({
          ...prev,
          searchResults: results,
          loading: false,
        }));
        announce(`${results.length} resultado(s) para "${query}"`);
      } catch (err) {
        updatePane(activeTab.id, activeTab.activeSlot, (prev) => ({
          ...prev,
          loading: false,
          error: err instanceof Error ? err.message : 'Error en la búsqueda',
        }));
      }
    },
    [activePane.path, activeTab.id, activeTab.activeSlot, homePath, showHidden, updatePane, announce],
  );

  const handleToggleWeightMode = useCallback(() => {
    const nextEnabled = !activePane.weightMode;
    updatePane(activeTab.id, activeTab.activeSlot, (prev) => ({
      ...prev,
      weightMode: nextEnabled,
      weightsByPath: nextEnabled ? prev.weightsByPath : {},
    }));
    if (nextEnabled && activePane.mode === 'directory' && activePane.path) {
      void loadWeightsForPane(activeTab.id, activeTab.activeSlot, activePane.path, showHidden);
    }
  }, [activePane, activeTab.id, activeTab.activeSlot, loadWeightsForPane, showHidden, updatePane]);

  const handleCopyOrCut = useCallback(
    (operation: 'copy' | 'cut', pathsOverride?: string[]) => {
      const targets = pathsOverride ?? activePane.selectedPaths;
      if (targets.length === 0) return;
      setClipboard({ operation, paths: targets });
      void syncSystemClipboard(targets, operation).catch(() => {
        // Best effort OS clipboard sync
      });
      announce(
        operation === 'copy'
          ? `${targets.length} elemento(s) copiado(s)`
          : `${targets.length} elemento(s) listo(s) para mover`,
      );
    },
    [activePane.selectedPaths, announce],
  );

  const handlePaste = useCallback(
    async (destinationOverride?: string) => {
      const dest = destinationOverride ?? activePane.path;
      if (!dest) return;

      let effective = clipboard;
      if (!effective || effective.paths.length === 0) {
        try {
          const osClip = await readSystemClipboardFiles();
          if (osClip && osClip.paths.length > 0) {
            effective = { operation: osClip.operation, paths: osClip.paths };
          }
        } catch {
          // Ignore OS clipboard read failure
        }
      }
      if (!effective || effective.paths.length === 0) return;

      try {
        if (effective.operation === 'copy') {
          const res = await copyItems(effective.paths, dest);
          announce(`Se copiaron ${res.affectedCount} elemento(s)`);
        } else {
          const res = await moveItems(effective.paths, dest);
          setClipboard(null);
          setCanUndo(true);
          announce(`Se movieron ${res.affectedCount} elemento(s)`);
        }
        refreshActivePanes();
      } catch (err) {
        announce(err instanceof Error ? err.message : 'Error al pegar elementos');
      }
    },
    [clipboard, activePane.path, announce, refreshActivePanes],
  );

  const handleMoveToOtherPane = useCallback(
    async (paths: string[]) => {
      if (!activeTab.splitEnabled || paths.length === 0) return;
      const otherSlot: PaneSlot = activeTab.activeSlot === 'primary' ? 'secondary' : 'primary';
      const targetDir = activeTab[otherSlot].path;
      if (!targetDir) return;
      try {
        const res = await moveItems(paths, targetDir);
        setCanUndo(true);
        announce(`Se movieron ${res.affectedCount} elemento(s) al otro panel`);
        refreshActivePanes();
      } catch (err) {
        announce(err instanceof Error ? err.message : 'No se pudo mover al otro panel');
      }
    },
    [activeTab, announce, refreshActivePanes],
  );

  const handleUndo = useCallback(async () => {
    try {
      const res = await undoLastAction();
      setCanUndo(res.remainingCount > 0);
      announce(res.message);
      if (res.undone) refreshActivePanes();
    } catch (err) {
      announce(err instanceof Error ? err.message : 'No se pudo deshacer');
    }
  }, [announce, refreshActivePanes]);

  const requestTrash = useCallback(
    (paths: string[], labels: string[], estimatedBytes?: number) => {
      if (paths.length === 0) return;
      setDeleteRequest({
        paths,
        labels,
        estimatedBytes,
        allowPermanent: true,
      });
    },
    [],
  );

  const handleConfirmDelete = useCallback(
    async (permanent: boolean) => {
      if (!deleteRequest) return;
      setDeleteBusy(true);
      try {
        const result = permanent
          ? await deleteItemsPermanently(deleteRequest.paths)
          : await trashItems(deleteRequest.paths);
        const freedLabel = result.freedBytes > 0 ? ` (${formatBytes(result.freedBytes)})` : '';
        announce(
          permanent
            ? `Eliminados ${result.affectedCount} elemento(s)${freedLabel}`
            : `Enviados ${result.affectedCount} elemento(s) a la papelera${freedLabel}`,
        );
        setDeleteRequest(null);
        refreshActivePanes();
      } catch (err) {
        announce(err instanceof Error ? err.message : 'Error al eliminar');
      } finally {
        setDeleteBusy(false);
      }
    },
    [deleteRequest, announce, refreshActivePanes],
  );

  const handleOpenNamePrompt = useCallback(
    (kind: NamePromptRequest['kind'], pathOverride?: string, currentName?: string) => {
      if (kind === 'new-folder') {
        setNamePrompt({
          kind,
          title: 'Crear nueva carpeta',
          placeholder: 'Ej. facturas-2026',
          initialValue: '',
          confirmLabel: 'Crear carpeta',
          targetPath: pathOverride ?? activePane.path,
        });
      } else if (kind === 'new-file') {
        setNamePrompt({
          kind,
          title: 'Crear nuevo archivo',
          placeholder: 'Ej. notas.md',
          initialValue: '',
          confirmLabel: 'Crear archivo',
          targetPath: pathOverride ?? activePane.path,
        });
      } else {
        const target = pathOverride ?? activePane.selectedPaths[0];
        if (!target) return;
        const name = currentName ?? target.split('/').pop() ?? '';
        setNamePrompt({
          kind: 'rename',
          title: 'Renombrar elemento',
          placeholder: name,
          initialValue: name,
          confirmLabel: 'Renombrar',
          targetPath: target,
        });
      }
    },
    [activePane.path, activePane.selectedPaths],
  );

  const handleSubmitNamePrompt = useCallback(
    async (value: string) => {
      if (!namePrompt) return;
      try {
        if (namePrompt.kind === 'new-folder') {
          await createFolder(namePrompt.targetPath, value);
          announce(`Carpeta "${value}" creada`);
        } else if (namePrompt.kind === 'new-file') {
          await createFile(namePrompt.targetPath, value);
          announce(`Archivo "${value}" creado`);
        } else {
          await renameItem(namePrompt.targetPath, value);
          setCanUndo(true);
          announce(`Renombrado a "${value}"`);
        }
        setNamePrompt(null);
        refreshActivePanes();
      } catch (err) {
        announce(err instanceof Error ? err.message : 'No se pudo guardar el nombre');
      }
    },
    [namePrompt, announce, refreshActivePanes],
  );

  const handleOpenTerminal = useCallback(
    async (pathOverride?: string) => {
      const target = pathOverride ?? activePane.path ?? homePath;
      if (!target) return;
      try {
        await openInTerminal(target);
      } catch (err) {
        announce(err instanceof Error ? err.message : 'No se pudo abrir la terminal');
      }
    },
    [activePane.path, homePath, announce],
  );

  const handleTogglePreview = useCallback(() => {
    setPreviewOpen((prev) => {
      const next = !prev;
      if (next) {
        setInspectorOpen(false);
      }
      try {
        window.localStorage.setItem('ferrum-preview-pane-open', next ? '1' : '0');
      } catch {
        // Ignore storage error
      }
      return next;
    });
  }, []);

  const openPropertiesModalForSelection = useCallback(() => {
    const target =
      activePane.selectedPaths.length === 1
        ? activePane.selectedPaths[0]
        : activePane.mode === 'directory'
          ? activePane.path
          : null;
    if (target) setPropertiesModalPath(target);
  }, [activePane.mode, activePane.path, activePane.selectedPaths]);

  const triggerTrashForSelection = useCallback(() => {
    if (activePane.selectedPaths.length === 0) return;
    const entriesMap = new Map(
      (activePane.listing?.entries ?? activePane.searchResults).map((e) => [e.path, e]),
    );
    const labels = activePane.selectedPaths.map((p) => entriesMap.get(p)?.name ?? p);
    const bytes = activePane.selectedPaths.reduce(
      (sum, p) => sum + (activePane.weightsByPath[p]?.bytes ?? entriesMap.get(p)?.size ?? 0),
      0,
    );
    requestTrash(activePane.selectedPaths, labels, bytes);
  }, [activePane, requestTrash]);

  // Global keyboard shortcuts (zero animation on keyboard actions!)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      const inInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if (e.ctrlKey && (e.key === '+' || e.key === '=' || e.code === 'NumpadAdd')) {
        e.preventDefault();
        const next = clampZoom(zoom + ZOOM_KEY_STEP);
        setZoom(next);
        announce(`Zoom: ${next}%`);
        return;
      }
      if (e.ctrlKey && (e.key === '-' || e.key === '_' || e.code === 'NumpadSubtract')) {
        e.preventDefault();
        const next = clampZoom(zoom - ZOOM_KEY_STEP);
        setZoom(next);
        announce(`Zoom: ${next}%`);
        return;
      }
      if (e.ctrlKey && (e.key === '0' || e.code === 'Numpad0')) {
        e.preventDefault();
        resetZoom();
        announce('Zoom restablecido al 100%');
        return;
      }
      if (e.ctrlKey && e.key.toLowerCase() === 't') {
        e.preventDefault();
        handleNewTab();
        return;
      }
      if (e.ctrlKey && e.key.toLowerCase() === 'w') {
        e.preventDefault();
        handleCloseTab(activeTab.id);
        return;
      }
      if (e.ctrlKey && e.key.toLowerCase() === 'l') {
        e.preventDefault();
        setEditingPathTrigger((n) => n + 1);
        return;
      }
      if (e.ctrlKey && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setSearchFocusTrigger((n) => n + 1);
        return;
      }
      if (e.ctrlKey && e.key.toLowerCase() === 'h') {
        e.preventDefault();
        setShowHidden((prev) => {
          const next = !prev;
          refreshActivePanes(next);
          return next;
        });
        return;
      }
      if (e.key === 'F3') {
        e.preventDefault();
        handleToggleSplit();
        return;
      }
      if (e.key === 'F4') {
        e.preventDefault();
        void handleOpenTerminal();
        return;
      }
      if (e.key === 'F5') {
        e.preventDefault();
        refreshActivePanes();
        return;
      }
      if (e.altKey && e.key === 'Enter') {
        e.preventDefault();
        openPropertiesModalForSelection();
        return;
      }
      if (e.altKey && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        handleTogglePreview();
        return;
      }
      if (e.altKey && e.key === 'ArrowLeft') {
        e.preventDefault();
        handleBack();
        return;
      }
      if (e.altKey && e.key === 'ArrowRight') {
        e.preventDefault();
        handleForward();
        return;
      }
      if (e.altKey && e.key === 'ArrowUp') {
        e.preventDefault();
        handleUp();
        return;
      }

      if (inInput) return;

      if (e.key === 'F2' && activePane.selectedPaths.length === 1) {
        e.preventDefault();
        handleOpenNamePrompt('rename');
      } else if (e.key === 'Delete' && activePane.selectedPaths.length > 0) {
        e.preventDefault();
        triggerTrashForSelection();
      } else if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'n' && activePane.mode === 'directory') {
        e.preventDefault();
        handleOpenNamePrompt('new-folder');
      } else if (e.ctrlKey && e.key.toLowerCase() === 'c' && activePane.selectedPaths.length > 0) {
        e.preventDefault();
        handleCopyOrCut('copy');
      } else if (e.ctrlKey && e.key.toLowerCase() === 'x' && activePane.selectedPaths.length > 0) {
        e.preventDefault();
        handleCopyOrCut('cut');
      } else if (e.ctrlKey && e.key.toLowerCase() === 'v' && clipboard && activePane.mode === 'directory') {
        e.preventDefault();
        void handlePaste();
      } else if (e.ctrlKey && e.key.toLowerCase() === 'z' && canUndo) {
        e.preventDefault();
        void handleUndo();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeTab.id,
    activePane.mode,
    activePane.selectedPaths,
    announce,
    canUndo,
    clipboard,
    handleBack,
    handleCloseTab,
    handleCopyOrCut,
    handleForward,
    handleNewTab,
    handleOpenNamePrompt,
    handleOpenTerminal,
    handlePaste,
    handleToggleSplit,
    handleTogglePreview,
    handleUndo,
    handleUp,
    openPropertiesModalForSelection,
    refreshActivePanes,
    resetZoom,
    setZoom,
    triggerTrashForSelection,
    zoom,
  ]);

  // Ctrl + Mouse Wheel zooms smoothly in 5% increments
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      if (e.deltaY < 0) {
        zoomIn(ZOOM_STEP);
      } else if (e.deltaY > 0) {
        zoomOut(ZOOM_STEP);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    return () => window.removeEventListener('wheel', onWheel);
  }, [zoomIn, zoomOut]);

  // Dispatch actions coming from KDE Plasma's Global Menu (com.canonical.dbusmenu)
  const menuActionHandlerRef = useRef<(action: string) => void>(() => {});
  menuActionHandlerRef.current = (action: string) => {
    const navigatePlace = (placeId: string) => {
      const target = places.find((p) => p.id === placeId)?.path;
      if (target) {
        navigateActive(target);
      }
    };

    switch (action) {
      case 'file.new_tab':
        handleNewTab();
        break;
      case 'file.close_tab':
        handleCloseTab(activeTab.id);
        break;
      case 'file.new_folder':
        if (activePane.mode === 'directory') {
          handleOpenNamePrompt('new-folder');
        }
        break;
      case 'file.new_file':
        if (activePane.mode === 'directory') {
          handleOpenNamePrompt('new-file');
        }
        break;
      case 'file.rename':
        if (activePane.selectedPaths.length === 1) {
          handleOpenNamePrompt('rename');
        }
        break;
      case 'file.trash':
        triggerTrashForSelection();
        break;
      case 'file.properties':
        openPropertiesModalForSelection();
        break;
      case 'edit.undo':
        if (canUndo) {
          void handleUndo();
        }
        break;
      case 'edit.cut':
        handleCopyOrCut('cut');
        break;
      case 'edit.copy':
        handleCopyOrCut('copy');
        break;
      case 'edit.paste':
        if (activePane.mode === 'directory') {
          void handlePaste();
        }
        break;
      case 'edit.search':
        setSearchFocusTrigger((n) => n + 1);
        break;
      case 'view.refresh':
        refreshActivePanes();
        break;
      case 'view.toggle_split':
        handleToggleSplit();
        break;
      case 'view.toggle_weight_mode':
        handleToggleWeightMode();
        break;
      case 'view.toggle_preview':
        handleTogglePreview();
        break;
      case 'view.toggle_inspector':
        setInspectorOpen((prev) => {
          const next = !prev;
          if (next) {
            setPreviewOpen(false);
            const target =
              activePane.selectedPaths[0] ??
              (activePane.mode === 'directory' ? activePane.path : homePath);
            setInspectorTarget(target || null);
          }
          return next;
        });
        break;
      case 'view.toggle_hidden':
        setShowHidden((prev) => {
          const next = !prev;
          refreshActivePanes(next);
          return next;
        });
        break;
      case 'view.toggle_layout':
        setLayoutMode((m) => (m === 'details' ? 'grid' : 'details'));
        break;
      case 'view.toggle_theme':
        toggleTheme();
        break;
      case 'view.open_theme_studio':
        setThemeStudioOpen(true);
        break;
      case 'view.zoom_in': {
        const next = clampZoom(zoom + ZOOM_KEY_STEP);
        setZoom(next);
        announce(`Zoom: ${next}%`);
        break;
      }
      case 'view.zoom_out': {
        const next = clampZoom(zoom - ZOOM_KEY_STEP);
        setZoom(next);
        announce(`Zoom: ${next}%`);
        break;
      }
      case 'view.zoom_reset':
        resetZoom();
        announce('Zoom restablecido al 100%');
        break;
      case 'go.home':
        handleGoHome();
        break;
      case 'go.back':
        handleBack();
        break;
      case 'go.forward':
        handleForward();
        break;
      case 'go.up':
        handleUp();
        break;
      case 'go.edit_path':
        setEditingPathTrigger((n) => n + 1);
        break;
      case 'go.place_home':
        navigatePlace('home');
        break;
      case 'go.place_downloads':
        navigatePlace('downloads');
        break;
      case 'go.place_documents':
        navigatePlace('documents');
        break;
      case 'go.place_trash':
        navigatePlace('trash');
        break;
      case 'tools.open_terminal':
        void handleOpenTerminal();
        break;
      case 'tools.cleaner':
        handleGoCleaner();
        break;
      case 'tools.cleaner_dev_bloat':
        setCleanerActiveTab('dev-bloat');
        handleGoCleaner();
        break;
      case 'tools.cleaner_large_files':
        setCleanerActiveTab('large-files');
        handleGoCleaner();
        break;
      case 'tools.cleaner_duplicates':
        setCleanerActiveTab('duplicates');
        handleGoCleaner();
        break;
      default:
        break;
    }
  };

  useEffect(() => {
    let unlisten: (() => void) | undefined;
    void listen<string>('ferrum://menu-action', (event) => {
      if (typeof event.payload === 'string') {
        menuActionHandlerRef.current(event.payload);
      }
    })
      .then((fn) => {
        unlisten = fn;
      })
      .catch(() => {
        // Ignore outside Tauri runtime
      });

    return () => {
      unlisten?.();
    };
  }, []);

  const cutPathsSet = useMemo(
    () => new Set(clipboard?.operation === 'cut' ? clipboard.paths : []),
    [clipboard],
  );

  const selectedBytes = useMemo(() => {
    const source = activePane.listing?.entries ?? activePane.searchResults;
    const map = new Map(source.map((e) => [e.path, e]));
    return activePane.selectedPaths.reduce(
      (sum, p) => sum + (activePane.weightsByPath[p]?.bytes ?? map.get(p)?.size ?? 0),
      0,
    );
  }, [activePane]);

  const selectedEntries = useMemo(() => {
    const source = activePane.listing?.entries ?? activePane.searchResults;
    const map = new Map(source.map((e) => [e.path, e]));
    return activePane.selectedPaths
      .map((p) => map.get(p))
      .filter((entry): entry is FileEntry => Boolean(entry));
  }, [activePane.listing, activePane.searchResults, activePane.selectedPaths]);

  const activeDriveFreeBytes = useMemo(() => {
    const mountedDrives = drives.filter((d) => d.isMounted && d.mountPoint);
    if (!activePane.path || mountedDrives.length === 0) {
      return mountedDrives[0]?.availableBytes ?? null;
    }
    let best: DriveInfo | null = null;
    for (const d of mountedDrives) {
      if (activePane.path.startsWith(d.mountPoint)) {
        if (!best || d.mountPoint.length > best.mountPoint.length) {
          best = d;
        }
      }
    }
    return best?.availableBytes ?? mountedDrives[0]?.availableBytes ?? null;
  }, [activePane.path, drives]);

  const handleSortClick = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection(field === 'size' || field === 'modified' ? 'desc' : 'asc');
    }
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden">
      <WallpaperBackdrop />
      <div className="relative z-10 flex h-screen w-screen flex-col overflow-hidden">
      <TabStrip
        tabs={tabs}
        activeTabId={activeTab.id}
        theme={theme}
        zoom={zoom}
        fontSize={fontSize}
        isDefaultAppearance={isDefaultAppearance}
        hasCustomStyle={!isDefaultStyle}
        onSelectTab={setActiveTabId}
        onCloseTab={handleCloseTab}
        onNewTab={() => handleNewTab()}
        onToggleTheme={toggleTheme}
        onOpenThemeStudio={() => setThemeStudioOpen(true)}
        onChangeZoom={setZoom}
        onZoomIn={() => zoomIn(ZOOM_STEP)}
        onZoomOut={() => zoomOut(ZOOM_STEP)}
        onResetZoom={resetZoom}
        onChangeFontSize={setFontSize}
        onIncreaseFontSize={increaseFontSize}
        onDecreaseFontSize={decreaseFontSize}
        onResetFontSize={resetFontSize}
        onResetAppearance={resetAppearance}
      />

      <CommandBar
        inDirectory={activePane.mode === 'directory'}
        selectionCount={activePane.selectedPaths.length}
        hasClipboard={Boolean(clipboard && clipboard.paths.length > 0)}
        canUndo={canUndo}
        splitEnabled={activeTab.splitEnabled}
        previewOpen={previewOpen}
        inspectorOpen={inspectorOpen}
        weightMode={activePane.weightMode}
        showHidden={showHidden}
        cleanerActive={activePane.mode === 'cleaner'}
        layoutMode={layoutMode}
        sortField={sortField}
        sortDirection={sortDirection}
        onNewFolder={() => handleOpenNamePrompt('new-folder')}
        onNewFile={() => handleOpenNamePrompt('new-file')}
        onCut={() => handleCopyOrCut('cut')}
        onCopy={() => handleCopyOrCut('copy')}
        onPaste={() => void handlePaste()}
        onRename={() => handleOpenNamePrompt('rename')}
        onTrash={triggerTrashForSelection}
        onUndo={() => void handleUndo()}
        onOpenPropertiesModal={openPropertiesModalForSelection}
        onTogglePreview={handleTogglePreview}
        onToggleInspector={() => {
          setInspectorOpen((prev) => {
            const next = !prev;
            if (next) {
              setPreviewOpen(false);
              const target =
                activePane.selectedPaths[0] ??
                (activePane.mode === 'directory' ? activePane.path : homePath);
              setInspectorTarget(target || null);
            }
            return next;
          });
        }}
        onToggleWeightMode={handleToggleWeightMode}
        onToggleSplit={handleToggleSplit}
        onOpenTerminal={() => void handleOpenTerminal()}
        onToggleHidden={() => {
          const next = !showHidden;
          setShowHidden(next);
          refreshActivePanes(next);
        }}
        onChangeSort={handleSortClick}
        onToggleLayout={() => setLayoutMode((m) => (m === 'details' ? 'grid' : 'details'))}
        onOpenCleaner={handleGoCleaner}
      />

      <AddressBar
        mode={activePane.mode}
        path={activePane.path}
        breadcrumbs={activePane.listing?.breadcrumbs ?? []}
        canGoBack={activePane.historyIndex > 0}
        canGoForward={activePane.historyIndex < activePane.history.length - 1}
        canGoUp={Boolean(activePane.listing?.parentPath)}
        loading={activePane.loading}
        filterQuery={activePane.filterQuery}
        editingPathTrigger={editingPathTrigger}
        searchFocusTrigger={searchFocusTrigger}
        onBack={handleBack}
        onForward={handleForward}
        onUp={handleUp}
        onRefresh={() => refreshActivePanes()}
        onNavigate={navigateActive}
        onFilterChange={(val) =>
          updatePane(activeTab.id, activeTab.activeSlot, (prev) => ({
            ...prev,
            filterQuery: val,
          }))
        }
        onDeepSearch={(q) => void handleDeepSearch(q)}
        onClearSearch={() => {
          if (activePane.mode === 'search' && activePane.path) {
            void loadDirectoryIntoPane(activeTab.id, activeTab.activeSlot, activePane.path, {
              pushHistory: false,
            });
          } else {
            updatePane(activeTab.id, activeTab.activeSlot, (prev) => ({
              ...prev,
              filterQuery: '',
            }));
          }
        }}
      />

      {/* Main Workspace */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <Sidebar
          activeMode={activePane.mode}
          activePath={activePane.path}
          places={places}
          drives={drives}
          busyDriveId={busyDriveId}
          cleanerScanning={cleanerScanning}
          onGoHome={handleGoHome}
          onGoCleaner={handleGoCleaner}
          onNavigate={navigateActive}
          onOpenDrive={(drive) => void handleOpenOrMountDrive(drive)}
          onUnmountDrive={(drive) => void handleUnmountDrive(drive)}
          onInspectPath={(path) => setPropertiesModalPath(path)}
        />

        <main
          className="relative flex min-w-0 flex-1 overflow-hidden"
          style={{
            backgroundColor: 'var(--surface-canvas)',
            outline: dragOver ? '2px dashed var(--accent)' : 'none',
            outlineOffset: '-4px',
          }}
        >
          {activePane.mode === 'home' && !activeTab.splitEnabled ? (
            <div className="min-w-0 flex-1 overflow-hidden">
              <HomeView
                places={places}
                drives={drives}
                busyDriveId={busyDriveId}
                onNavigate={navigateActive}
                onOpenDrive={(drive) => void handleOpenOrMountDrive(drive)}
                onUnmountDrive={(drive) => void handleUnmountDrive(drive)}
                onInspectPath={(path) => setPropertiesModalPath(path)}
                onOpenCleaner={handleGoCleaner}
              />
            </div>
          ) : activePane.mode === 'cleaner' && !activeTab.splitEnabled ? (
            <div className="min-w-0 flex-1 overflow-hidden">
              <PcCleaner
                defaultRootPath={homePath || '/'}
                places={places}
                drives={drives}
                refreshToken={refreshToken}
                onNavigateToFolder={navigateActive}
                onInspectFolder={(path) => setPropertiesModalPath(path)}
                onOpenFile={(path) => void openItem(path)}
                onRequestTrash={requestTrash}
              />
            </div>
          ) : (
            <div className="flex min-w-0 flex-1 divide-x overflow-hidden" style={{ borderColor: 'var(--border-subtle)' }}>
              {activeTab.primary.mode === 'home' ? (
                <div className="min-w-0 flex-1 overflow-hidden" onClick={() => setActiveSlot('primary')}>
                  <HomeView
                    places={places}
                    drives={drives}
                    busyDriveId={busyDriveId}
                    onNavigate={(p) => navigateSlot('primary', p)}
                    onOpenDrive={(drive) => void handleOpenOrMountDrive(drive)}
                    onUnmountDrive={(drive) => void handleUnmountDrive(drive)}
                    onInspectPath={(p) => setPropertiesModalPath(p)}
                    onOpenCleaner={handleGoCleaner}
                  />
                </div>
              ) : (
                <FilePane
                  slot="primary"
                  pane={activeTab.primary}
                  isActiveSlot={activeTab.activeSlot === 'primary'}
                  showSplitHeader={activeTab.splitEnabled}
                  layoutMode={layoutMode}
                  sortField={sortField}
                  sortDirection={sortDirection}
                  cutPaths={cutPathsSet}
                  onActivateSlot={() => setActiveSlot('primary')}
                  onSelectPaths={(paths) =>
                    updatePane(activeTab.id, 'primary', (p) => ({ ...p, selectedPaths: paths }))
                  }
                  onOpenEntry={(entry) => void handleOpenEntry('primary', entry)}
                  onNavigateToFolder={(p) => navigateSlot('primary', p)}
                  onInspectPath={(p) => setPropertiesModalPath(p)}
                  onSortClick={handleSortClick}
                  onOpenContextMenu={(e, entry) =>
                    setContextMenu({
                      x: e.clientX,
                      y: e.clientY,
                      slot: 'primary',
                      entry,
                      directoryPath: activeTab.primary.path,
                    })
                  }
                />
              )}

              {activeTab.splitEnabled ? (
                <FilePane
                  slot="secondary"
                  pane={activeTab.secondary}
                  isActiveSlot={activeTab.activeSlot === 'secondary'}
                  showSplitHeader
                  layoutMode={layoutMode}
                  sortField={sortField}
                  sortDirection={sortDirection}
                  cutPaths={cutPathsSet}
                  onActivateSlot={() => setActiveSlot('secondary')}
                  onSelectPaths={(paths) =>
                    updatePane(activeTab.id, 'secondary', (p) => ({ ...p, selectedPaths: paths }))
                  }
                  onOpenEntry={(entry) => void handleOpenEntry('secondary', entry)}
                  onNavigateToFolder={(p) => navigateSlot('secondary', p)}
                  onInspectPath={(p) => setPropertiesModalPath(p)}
                  onSortClick={handleSortClick}
                  onOpenContextMenu={(e, entry) =>
                    setContextMenu({
                      x: e.clientX,
                      y: e.clientY,
                      slot: 'secondary',
                      entry,
                      directoryPath: activeTab.secondary.path,
                    })
                  }
                />
              ) : null}
            </div>
          )}

          {previewOpen && activePane.mode !== 'cleaner' ? (
            <PreviewPane
              selectedPaths={activePane.selectedPaths}
              selectedEntries={selectedEntries}
              showHidden={showHidden}
              onClose={() => {
                setPreviewOpen(false);
                try {
                  window.localStorage.setItem('ferrum-preview-pane-open', '0');
                } catch {
                  // Ignore storage error
                }
              }}
              onOpenFile={(path) => void openItem(path)}
              onNavigateFolder={navigateActive}
              onInspectProperties={(path) => setPropertiesModalPath(path)}
              onCopyPaths={(paths) => handleCopyOrCut('copy', paths)}
              onTrashPaths={triggerTrashForSelection}
            />
          ) : null}

          {inspectorOpen ? (
            <FolderProperties
              targetPath={inspectorTarget}
              presentation="panel"
              refreshToken={refreshToken}
              onClose={() => setInspectorOpen(false)}
              onChangeTarget={(path) => setInspectorTarget(path)}
              onNavigateToFolder={navigateActive}
              onOpenFile={(path) => void openItem(path)}
              onRequestTrash={requestTrash}
            />
          ) : null}
        </main>
      </div>

      <StatusBar
        totalDirs={activePane.listing?.totalDirs ?? 0}
        totalFiles={activePane.listing?.totalFiles ?? activePane.searchResults.length}
        selectedCount={activePane.selectedPaths.length}
        selectedBytes={selectedBytes}
        freeBytes={activeDriveFreeBytes}
        statusMessage={statusMessage}
        zoom={zoom}
        fontSize={fontSize}
        onChangeZoom={setZoom}
        onZoomIn={() => zoomIn(ZOOM_STEP)}
        onZoomOut={() => zoomOut(ZOOM_STEP)}
        onResetZoom={resetZoom}
        onIncreaseFontSize={increaseFontSize}
        onDecreaseFontSize={decreaseFontSize}
        onResetFontSize={resetFontSize}
      />

      {/* Full Properties & Weight Distribution Modal */}
      <FolderProperties
        targetPath={propertiesModalPath}
        presentation="modal"
        refreshToken={refreshToken}
        onClose={() => setPropertiesModalPath(null)}
        onChangeTarget={(path) => setPropertiesModalPath(path)}
        onNavigateToFolder={(path) => {
          setPropertiesModalPath(null);
          navigateActive(path);
        }}
        onOpenFile={(path) => void openItem(path)}
        onRequestTrash={requestTrash}
      />

      {/* Right-click context menu */}
      <ContextMenu
        menu={contextMenu}
        hasClipboard={Boolean(clipboard && clipboard.paths.length > 0)}
        canTransferToOtherPane={activeTab.splitEnabled}
        onClose={() => setContextMenu(null)}
        onOpen={() => {
          if (contextMenu?.entry) {
            void handleOpenEntry(contextMenu.slot, contextMenu.entry);
          }
        }}
        onOpenInNewTab={() => {
          if (contextMenu?.entry?.isDir) {
            handleNewTab(contextMenu.entry.path);
          }
        }}
        onInspectProperties={() => {
          const target = contextMenu?.entry?.path ?? contextMenu?.directoryPath;
          if (target) setPropertiesModalPath(target);
        }}
        onOpenCleaner={() => {
          const target = contextMenu?.entry?.isDir
            ? contextMenu.entry.path
            : contextMenu?.directoryPath;
          if (target) openCleanerForFolder(target);
          handleGoCleaner();
        }}
        onOpenTerminal={() => {
          const target = contextMenu?.entry?.path ?? contextMenu?.directoryPath;
          if (target) void handleOpenTerminal(target);
        }}
        onNewFolder={() => handleOpenNamePrompt('new-folder', contextMenu?.directoryPath)}
        onCut={() => {
          const pane = contextMenu ? activeTab[contextMenu.slot] : activePane;
          const targets =
            pane.selectedPaths.length > 0
              ? pane.selectedPaths
              : contextMenu?.entry
                ? [contextMenu.entry.path]
                : [];
          handleCopyOrCut('cut', targets);
        }}
        onCopy={() => {
          const pane = contextMenu ? activeTab[contextMenu.slot] : activePane;
          const targets =
            pane.selectedPaths.length > 0
              ? pane.selectedPaths
              : contextMenu?.entry
                ? [contextMenu.entry.path]
                : [];
          handleCopyOrCut('copy', targets);
        }}
        onPaste={() => void handlePaste(contextMenu?.directoryPath)}
        onMoveToOtherPane={() => {
          const pane = contextMenu ? activeTab[contextMenu.slot] : activePane;
          const targets =
            pane.selectedPaths.length > 0
              ? pane.selectedPaths
              : contextMenu?.entry
                ? [contextMenu.entry.path]
                : [];
          void handleMoveToOtherPane(targets);
        }}
        onRename={() => {
          if (contextMenu?.entry) {
            handleOpenNamePrompt('rename', contextMenu.entry.path, contextMenu.entry.name);
          }
        }}
        onTrash={() => {
          if (contextMenu?.entry) {
            const pane = activeTab[contextMenu.slot];
            const paths =
              pane.selectedPaths.length > 0 ? pane.selectedPaths : [contextMenu.entry.path];
            const labels =
              paths.length === 1 ? [contextMenu.entry.name] : paths.map((p) => p.split('/').pop() ?? p);
            requestTrash(paths, labels, contextMenu.entry.size);
          }
        }}
      />

      <NamePromptDialog
        request={namePrompt}
        onCancel={() => setNamePrompt(null)}
        onSubmit={(val) => void handleSubmitNamePrompt(val)}
      />

      <ConfirmTrashDialog
        request={deleteRequest}
        busy={deleteBusy}
        onCancel={() => setDeleteRequest(null)}
        onConfirm={(permanent) => void handleConfirmDelete(permanent)}
      />

      <ThemeStudioModal
        open={themeStudioOpen}
        onClose={() => setThemeStudioOpen(false)}
      />
      </div>
    </div>
  );
}
