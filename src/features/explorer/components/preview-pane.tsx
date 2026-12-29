import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Eye,
  Film,
  FolderOpen,
  Loader2,
  Music,
  PieChart,
  Play,
  Trash2,
  X,
} from 'lucide-react';
import type { FileEntry } from '@/shared/types/file-system';
import type { FilePreview } from '@/features/explorer/types/preview';
import { getFilePreview } from '@/features/explorer/services/explorer-ipc';
import { FileIcon } from '@/shared/components/file-icon';
import { useResizableSidebar } from '@/shared/hooks/use-resizable-sidebar';
import {
  CATEGORY_META,
  formatBytes,
  formatDateShort,
} from '@/shared/lib/format';

interface PreviewPaneProps {
  selectedPaths: string[];
  selectedEntries: FileEntry[];
  showHidden: boolean;
  onClose: () => void;
  onOpenFile: (path: string) => void;
  onNavigateFolder: (path: string) => void;
  onInspectProperties: (path: string) => void;
  onCopyPaths: (paths: string[]) => void;
  onTrashPaths: () => void;
}

export function PreviewPane({
  selectedPaths,
  selectedEntries,
  showHidden,
  onClose,
  onOpenFile,
  onNavigateFolder,
  onInspectProperties,
  onCopyPaths,
  onTrashPaths,
}: PreviewPaneProps) {
  const { width, isDragging, handleProps } = useResizableSidebar({
    storageKey: 'ferrum-preview-pane-width',
    defaultWidth: 340,
    minWidth: 260,
    maxWidth: 620,
    edge: 'left',
    ariaLabel: 'Ajustar ancho del panel de vista previa',
  });

  const targetPath = selectedPaths.length === 1 ? (selectedPaths[0] ?? null) : null;

  const [preview, setPreview] = useState<FilePreview | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageDims, setImageDims] = useState<{ w: number; h: number } | null>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [copiedPath, setCopiedPath] = useState(false);

  const [playingMediaUrl, setPlayingMediaUrl] = useState<string | null>(null);
  const [loadingMedia, setLoadingMedia] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);

  const reqSeqRef = useRef(0);
  const blobUrlRef = useRef<string | null>(null);

  const revokeBlob = () => {
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
    }
    setPlayingMediaUrl(null);
    setMediaError(null);
    setLoadingMedia(false);
  };

  useEffect(() => {
    return () => {
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    revokeBlob();
    setImageDims(null);
    setImgFailed(false);
    setCopiedText(false);
    setCopiedPath(false);

    if (!targetPath) {
      setPreview(null);
      setError(null);
      setLoading(false);
      return;
    }

    const seq = reqSeqRef.current + 1;
    reqSeqRef.current = seq;
    setLoading(true);
    setError(null);

    void getFilePreview(targetPath, showHidden)
      .then((data) => {
        if (reqSeqRef.current !== seq) return;
        setPreview(data);
        setLoading(false);
      })
      .catch((err) => {
        if (reqSeqRef.current !== seq) return;
        setPreview(null);
        setError(err instanceof Error ? err.message : 'No se pudo cargar la vista previa');
        setLoading(false);
      });
  }, [targetPath, showHidden]);

  const handleLoadInlineMedia = async (url: string) => {
    revokeBlob();
    setLoadingMedia(true);
    setMediaError(null);
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`No se pudo cargar el archivo (${response.status})`);
      }
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      blobUrlRef.current = objectUrl;
      setPlayingMediaUrl(objectUrl);
    } catch (err) {
      setMediaError(err instanceof Error ? err.message : 'No se pudo reproducir el archivo');
    } finally {
      setLoadingMedia(false);
    }
  };

  // Auto-load lightweight audio files for instant Windows-like preview playback
  useEffect(() => {
    if (preview?.kind === 'audio' && preview.canInlinePlay && preview.mediaUrl) {
      void handleLoadInlineMedia(preview.mediaUrl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preview?.path, preview?.kind, preview?.canInlinePlay, preview?.mediaUrl]);

  const multiTotalBytes = useMemo(
    () => selectedEntries.reduce((sum, entry) => sum + (entry.isDir ? 0 : entry.size), 0),
    [selectedEntries],
  );

  const handleCopyText = async () => {
    if (!preview?.textContent) return;
    try {
      await navigator.clipboard.writeText(preview.textContent);
      setCopiedText(true);
      window.setTimeout(() => setCopiedText(false), 1800);
    } catch {
      // Ignore clipboard write error
    }
  };

  const handleCopyPath = async () => {
    if (!preview?.path) return;
    try {
      await navigator.clipboard.writeText(preview.path);
      setCopiedPath(true);
      window.setTimeout(() => setCopiedPath(false), 1800);
    } catch {
      // Ignore clipboard write error
    }
  };

  const textLines = useMemo(() => {
    if (!preview?.textContent) return [];
    return preview.textContent.split('\n');
  }, [preview?.textContent]);

  return (
    <div className="relative flex h-full shrink-0" style={{ width: `${width}px` }}>
      <div
        {...handleProps}
        className="group/resize absolute top-0 left-0 z-10 flex h-full w-2 -translate-x-1/2 cursor-col-resize items-center justify-center outline-none"
      >
        <span
          aria-hidden="true"
          className={`h-full w-0.5 transition-colors ${
            isDragging
              ? 'bg-[var(--accent)]'
              : 'bg-transparent group-hover/resize:bg-[var(--accent)] group-focus-visible/resize:bg-[var(--accent)]'
          }`}
        />
      </div>

      <aside
        aria-label="Panel de vista previa"
        className="flex h-full w-full flex-col border-l"
        style={{
          backgroundColor: 'var(--surface-panel)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        {/* Header */}
        <header
          className="flex shrink-0 items-center justify-between gap-2 border-b px-3.5 py-2.5"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex min-w-0 items-center gap-2">
            <Eye
              className="h-4 w-4 shrink-0"
              style={{ color: 'var(--accent-text)' }}
              aria-hidden="true"
            />
            <h2
              className="truncate text-xs font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              Vista previa
            </h2>
            <kbd
              className="hidden rounded border px-1.5 py-0.5 font-mono text-2xs sm:inline"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-muted)',
              }}
            >
              Alt+P
            </kbd>
          </div>
          <button
            type="button"
            onClick={onClose}
            title="Cerrar vista previa (Alt+P)"
            aria-label="Cerrar vista previa"
            className="ferrum-hoverable inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md"
            style={{ color: 'var(--text-muted)' }}
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </header>

        {/* Body */}
        <div className="ferrum-scroll flex min-h-0 flex-1 flex-col overflow-y-auto p-3.5">
          {selectedPaths.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 px-4 text-center">
              <div
                className="flex h-12 w-12 items-center justify-center rounded-xl border"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--surface-card)',
                }}
              >
                <Eye
                  className="h-5 w-5"
                  style={{ color: 'var(--text-muted)' }}
                  aria-hidden="true"
                />
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                Selecciona un archivo o carpeta para ver una vista previa.
              </p>
            </div>
          ) : selectedPaths.length > 1 ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 px-4 text-center">
              <div
                className="flex h-12 w-12 items-center justify-center rounded-xl border"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--surface-card)',
                }}
              >
                <Copy
                  className="h-5 w-5"
                  style={{ color: 'var(--accent-text)' }}
                  aria-hidden="true"
                />
              </div>
              <div>
                <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {selectedPaths.length} elementos seleccionados
                </p>
                {multiTotalBytes > 0 ? (
                  <p className="tabular-nums mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                    {formatBytes(multiTotalBytes)} en archivos
                  </p>
                ) : null}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onCopyPaths(selectedPaths)}
                  className="ferrum-btn ferrum-hoverable inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: 'var(--surface-card)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copiar
                </button>
                <button
                  type="button"
                  onClick={onTrashPaths}
                  className="ferrum-btn ferrum-hoverable inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: 'var(--surface-card)',
                    color: 'var(--danger)',
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Papelera
                </button>
              </div>
            </div>
          ) : loading ? (
            <div className="flex h-full items-center justify-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Cargando vista previa...</span>
            </div>
          ) : error ? (
            <div className="flex h-full items-center justify-center px-4 text-center text-xs" style={{ color: 'var(--danger)' }}>
              {error}
            </div>
          ) : preview ? (
            <div className="flex flex-1 flex-col gap-3.5">
              {/* File title row */}
              <div className="flex items-start gap-2.5">
                <FileIcon
                  isDir={preview.isDir}
                  category={preview.category}
                  className="mt-0.5 h-6 w-6 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <h3
                    className="break-words text-sm font-semibold leading-snug"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {preview.name}
                  </h3>
                  <p className="mt-0.5 text-2xs" style={{ color: 'var(--text-muted)' }}>
                    {preview.isDir
                      ? 'Carpeta'
                      : `${CATEGORY_META[preview.category].shortLabel}${preview.extension ? ` (.${preview.extension})` : ''}`}
                  </p>
                </div>
              </div>

              {/* Preview surface */}
              {preview.kind === 'image' && preview.mediaUrl && !imgFailed ? (
                <div
                  className="flex items-center justify-center overflow-hidden rounded-xl border p-2"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: 'var(--surface-card)',
                  }}
                >
                  <img
                    src={preview.mediaUrl}
                    alt={preview.name}
                    onLoad={(e) => {
                      const target = e.currentTarget;
                      if (target.naturalWidth && target.naturalHeight) {
                        setImageDims({ w: target.naturalWidth, h: target.naturalHeight });
                      }
                    }}
                    onError={() => setImgFailed(true)}
                    className="max-h-[42vh] w-auto rounded-lg object-contain"
                  />
                </div>
              ) : null}

              {preview.kind === 'pdf' ? (
                <div
                  className="flex flex-col items-center gap-2.5 overflow-hidden rounded-xl border p-2.5"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: 'var(--surface-card)',
                  }}
                >
                  {preview.thumbnailUrl && !imgFailed ? (
                    <>
                      <img
                        src={preview.thumbnailUrl}
                        alt={`Primera página de ${preview.name}`}
                        onError={() => setImgFailed(true)}
                        className="max-h-[42vh] w-auto rounded-md border object-contain shadow-sm"
                        style={{ borderColor: 'var(--border-subtle)' }}
                      />
                      <span className="text-2xs" style={{ color: 'var(--text-muted)' }}>
                        Página 1 · PDF
                      </span>
                    </>
                  ) : (
                    <div className="flex flex-col items-center gap-2 py-8 text-center">
                      <FileIcon isDir={false} category="document" className="h-10 w-10" />
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        Vista previa PDF no disponible
                      </p>
                    </div>
                  )}
                </div>
              ) : null}

              {preview.kind === 'video' ? (
                <div
                  className="flex flex-col items-center gap-2.5 overflow-hidden rounded-xl border p-2.5"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: 'var(--surface-card)',
                  }}
                >
                  {playingMediaUrl ? (
                    <video
                      src={playingMediaUrl}
                      controls
                      autoPlay
                      className="max-h-[38vh] w-full rounded-lg bg-black"
                    />
                  ) : preview.thumbnailUrl && !imgFailed ? (
                    <div className="relative flex w-full items-center justify-center overflow-hidden rounded-lg bg-black">
                      <img
                        src={preview.thumbnailUrl}
                        alt={`Fotograma de ${preview.name}`}
                        onError={() => setImgFailed(true)}
                        className="max-h-[34vh] w-full object-contain"
                      />
                      {preview.canInlinePlay && preview.mediaUrl ? (
                        <button
                          type="button"
                          disabled={loadingMedia}
                          onClick={() => preview.mediaUrl && void handleLoadInlineMedia(preview.mediaUrl)}
                          className="absolute inline-flex items-center gap-1.5 rounded-full bg-black/75 px-3.5 py-2 text-xs font-medium text-white backdrop-blur transition-opacity hover:bg-black/90"
                        >
                          {loadingMedia ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                          )}
                          Reproducir aquí
                        </button>
                      ) : null}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2 py-8 text-center">
                      <Film className="h-9 w-9" style={{ color: 'var(--accent-text)' }} aria-hidden="true" />
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        Sin miniatura de video disponible
                      </p>
                      {preview.canInlinePlay && preview.mediaUrl ? (
                        <button
                          type="button"
                          disabled={loadingMedia}
                          onClick={() => preview.mediaUrl && void handleLoadInlineMedia(preview.mediaUrl)}
                          className="ferrum-btn inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-white"
                          style={{ backgroundColor: 'var(--accent)' }}
                        >
                          <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                          Reproducir aquí
                        </button>
                      ) : null}
                    </div>
                  )}
                  {mediaError ? (
                    <p className="text-2xs" style={{ color: 'var(--danger)' }}>
                      {mediaError}
                    </p>
                  ) : null}
                </div>
              ) : null}

              {preview.kind === 'audio' ? (
                <div
                  className="flex flex-col items-center gap-3 rounded-xl border p-4"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: 'var(--surface-card)',
                  }}
                >
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-xl"
                    style={{ backgroundColor: 'var(--surface-hover)' }}
                  >
                    <Music className="h-6 w-6" style={{ color: 'var(--accent-text)' }} aria-hidden="true" />
                  </div>
                  {loadingMedia ? (
                    <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      Cargando audio...
                    </div>
                  ) : playingMediaUrl ? (
                    <audio src={playingMediaUrl} controls className="w-full" />
                  ) : (
                    <p className="text-center text-2xs" style={{ color: 'var(--text-muted)' }}>
                      {mediaError ?? 'Archivo de audio demasiado grande para reproducción directa.'}
                    </p>
                  )}
                </div>
              ) : null}

              {preview.kind === 'text' && preview.textContent !== null ? (
                <div
                  className="flex flex-col overflow-hidden rounded-xl border"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: 'var(--surface-canvas)',
                  }}
                >
                  <div
                    className="flex items-center justify-between gap-2 border-b px-2.5 py-1.5"
                    style={{
                      borderColor: 'var(--border-subtle)',
                      backgroundColor: 'var(--surface-card)',
                    }}
                  >
                    <span className="tabular-nums text-2xs" style={{ color: 'var(--text-muted)' }}>
                      {preview.lineCount ?? textLines.length} líneas
                      {preview.textTruncated ? ' · primeros 64 KB' : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopyText()}
                      className="ferrum-hoverable inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-2xs font-medium"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {copiedText ? (
                        <>
                          <Check className="h-3 w-3" style={{ color: '#10b981' }} aria-hidden="true" />
                          Copiado
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" aria-hidden="true" />
                          Copiar
                        </>
                      )}
                    </button>
                  </div>
                  <div className="ferrum-scroll max-h-[42vh] overflow-auto p-2.5 font-mono text-2xs leading-relaxed">
                    <table className="w-full border-collapse">
                      <tbody>
                        {textLines.map((line, index) => (
                          <tr key={index}>
                            <td
                              className="tabular-nums select-none pr-2.5 text-right align-top"
                              style={{ color: 'var(--text-muted)', opacity: 0.6 }}
                            >
                              {index + 1}
                            </td>
                            <td
                              className="whitespace-pre-wrap break-all align-top"
                              style={{ color: 'var(--text-primary)' }}
                            >
                              {line || ' '}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : null}

              {preview.kind === 'folder' && preview.folderSummary ? (
                <div
                  className="flex flex-col overflow-hidden rounded-xl border"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: 'var(--surface-card)',
                  }}
                >
                  <div
                    className="tabular-nums flex items-center justify-between gap-2 border-b px-3 py-2 text-2xs"
                    style={{
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <span>
                      {preview.folderSummary.directDirs} carpeta(s) ·{' '}
                      {preview.folderSummary.directFiles} archivo(s)
                    </span>
                    <span style={{ color: 'var(--text-muted)' }}>
                      {formatBytes(preview.folderSummary.directBytes)}
                    </span>
                  </div>
                  {preview.folderSummary.sampleItems.length === 0 ? (
                    <p className="p-4 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
                      Carpeta vacía
                    </p>
                  ) : (
                    <ul className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                      {preview.folderSummary.sampleItems.map((item) => (
                        <li key={item.path}>
                          <button
                            type="button"
                            onClick={() =>
                              item.isDir ? onNavigateFolder(item.path) : onOpenFile(item.path)
                            }
                            className="ferrum-hoverable flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs"
                          >
                            <FileIcon
                              isDir={item.isDir}
                              category={item.category}
                              className="h-3.5 w-3.5 shrink-0"
                            />
                            <span
                              className="min-w-0 flex-1 truncate"
                              style={{ color: 'var(--text-primary)' }}
                            >
                              {item.name}
                            </span>
                            {!item.isDir ? (
                              <span
                                className="tabular-nums shrink-0 text-2xs"
                                style={{ color: 'var(--text-muted)' }}
                              >
                                {formatBytes(item.size)}
                              </span>
                            ) : null}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : null}

              {preview.kind === 'binary' || (preview.kind === 'image' && imgFailed) ? (
                <div
                  className="flex flex-col items-center gap-2.5 rounded-xl border px-4 py-8 text-center"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: 'var(--surface-card)',
                  }}
                >
                  <FileIcon
                    isDir={false}
                    category={preview.category}
                    className="h-10 w-10"
                  />
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Sin vista previa disponible para este archivo.
                  </p>
                </div>
              ) : null}

              {/* Details metadata grid */}
              <div
                className="space-y-1.5 rounded-xl border p-3 text-2xs"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--surface-card)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span style={{ color: 'var(--text-muted)' }}>Tamaño</span>
                  <span className="tabular-nums font-medium" style={{ color: 'var(--text-primary)' }}>
                    {formatBytes(preview.size)}
                  </span>
                </div>
                {imageDims ? (
                  <div className="flex items-center justify-between gap-2">
                    <span style={{ color: 'var(--text-muted)' }}>Dimensiones</span>
                    <span className="tabular-nums font-medium" style={{ color: 'var(--text-primary)' }}>
                      {imageDims.w} × {imageDims.h} px
                    </span>
                  </div>
                ) : null}
                <div className="flex items-center justify-between gap-2">
                  <span style={{ color: 'var(--text-muted)' }}>Modificado</span>
                  <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                    {formatDateShort(preview.modifiedMs)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span style={{ color: 'var(--text-muted)' }}>Tipo</span>
                  <span
                    className="truncate font-mono font-medium"
                    style={{ color: 'var(--text-primary)' }}
                    title={preview.mimeType}
                  >
                    {preview.mimeType}
                  </span>
                </div>
                <div
                  className="mt-1 flex items-center gap-1.5 border-t pt-1.5"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <span
                    className="min-w-0 flex-1 truncate font-mono"
                    style={{ color: 'var(--text-muted)' }}
                    title={preview.path}
                  >
                    {preview.path}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopyPath()}
                    title="Copiar ruta"
                    aria-label="Copiar ruta"
                    className="ferrum-hoverable inline-flex h-5 w-5 shrink-0 items-center justify-center rounded"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {copiedPath ? (
                      <Check className="h-3 w-3" style={{ color: '#10b981' }} aria-hidden="true" />
                    ) : (
                      <Copy className="h-3 w-3" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {/* Action bar */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    preview.isDir ? onNavigateFolder(preview.path) : onOpenFile(preview.path)
                  }
                  className="ferrum-btn inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white"
                  style={{ backgroundColor: 'var(--accent)' }}
                >
                  {preview.isDir ? (
                    <>
                      <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      Abrir carpeta
                    </>
                  ) : (
                    <>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      Abrir
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onInspectProperties(preview.path)}
                  title="Propiedades y distribución de peso"
                  className="ferrum-btn ferrum-hoverable inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: 'var(--surface-card)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <PieChart className="h-3.5 w-3.5" style={{ color: 'var(--accent-text)' }} aria-hidden="true" />
                  Peso
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </aside>
    </div>
  );
}
