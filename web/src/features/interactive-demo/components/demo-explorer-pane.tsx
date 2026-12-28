"use client";

import { useState } from "react";
import {
  ArrowRight,
  Columns2,
  FileArchive,
  FileText,
  Folder,
  Gauge,
  HardDrive,
  Home,
  PieChart,
  Trash2,
} from "lucide-react";
import { useLocale } from "@/core/i18n/locale-context";
import {
  DEMO_CATEGORY_META,
  INITIAL_EXPLORER_ITEMS,
  formatBytes,
  type DemoFileItem,
} from "@/features/interactive-demo/data/demo-workspace";

interface DemoExplorerPaneProps {
  onOpenProperties: () => void;
}

export function DemoExplorerPane({ onOpenProperties }: DemoExplorerPaneProps) {
  const { locale, t } = useLocale();
  const [items, setItems] = useState<DemoFileItem[]>(INITIAL_EXPLORER_ITEMS);
  const [rightPaneItems, setRightPaneItems] = useState<string[]>([
    "home-snapshot-2026-12.tar.zst",
    "dotfiles-kde-plasma.tar.gz",
  ]);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_EXPLORER_ITEMS[1]?.id ?? "");
  const [weightMode, setWeightMode] = useState(true);
  const [splitView, setSplitView] = useState(false);
  const [movedNotice, setMovedNotice] = useState<string | null>(null);

  const maxBytes = items.reduce((max, item) => Math.max(max, item.bytes), 1);
  const selectedItem = items.find((item) => item.id === selectedId);

  const handleMoveToRightPane = () => {
    if (!selectedItem) return;
    setItems((prev) => prev.filter((item) => item.id !== selectedItem.id));
    setRightPaneItems((prev) => [selectedItem.name, ...prev]);
    setSelectedId("");
    setMovedNotice(`${selectedItem.name}: ${t.demo.explorer.splitMovedToast}`);
  };

  return (
    <div className="flex flex-col">
      {/* Toolbar matching Ferrum Files command bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--surface-panel)] px-3.5 py-2.5 text-xs">
        <div className="flex items-center gap-1.5 font-mono text-[var(--text-secondary)]">
          <span>/</span>
          <span>home</span>
          <span>/</span>
          <span>user</span>
          <span>/</span>
          <span className="font-semibold text-[var(--text-primary)]">Projects</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setWeightMode((v) => !v)}
            aria-pressed={weightMode}
            className={`ferrum-press inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-medium transition-colors ${
              weightMode
                ? "border-[var(--accent)] bg-[var(--surface-selected)] text-[var(--accent-text)]"
                : "border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Gauge className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.demo.explorer.weightMode}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSplitView((v) => !v);
              setMovedNotice(null);
            }}
            aria-pressed={splitView}
            className={`ferrum-press inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-medium transition-colors ${
              splitView
                ? "border-[var(--accent)] bg-[var(--surface-selected)] text-[var(--accent-text)]"
                : "border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Columns2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.demo.explorer.splitView}</span>
          </button>

          <button
            type="button"
            onClick={onOpenProperties}
            className="ferrum-press inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-2.5 py-1.5 font-medium text-[var(--text-primary)] hover:bg-[var(--surface-hover)]"
          >
            <PieChart className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden="true" />
            <span>{t.demo.explorer.openProperties}</span>
          </button>
        </div>
      </div>

      {/* Main workspace: sidebar + pure canvas file table (+ optional Split View) */}
      <div className="grid min-h-[360px] grid-cols-1 md:grid-cols-[190px_1fr]">
        {/* Sidebar */}
        <aside className="hidden border-r border-[var(--border-subtle)] bg-[var(--surface-base)] p-3 text-xs md:block">
          <p className="px-2 text-[11px] font-medium tracking-wider text-[var(--text-muted)] uppercase">
            {t.demo.explorer.placesTitle}
          </p>
          <ul className="mt-2 space-y-0.5">
            <li className="flex items-center gap-2 rounded-md px-2 py-1.5 text-[var(--text-secondary)]">
              <Home className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Home</span>
            </li>
            <li className="flex items-center gap-2 rounded-md bg-[var(--surface-selected)] px-2 py-1.5 font-medium text-[var(--accent-text)]">
              <Folder className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Projects</span>
            </li>
            <li className="flex items-center gap-2 rounded-md px-2 py-1.5 text-[var(--text-secondary)]">
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Trash</span>
            </li>
          </ul>

          <p className="mt-5 px-2 text-[11px] font-medium tracking-wider text-[var(--text-muted)] uppercase">
            {t.demo.explorer.drivesTitle}
          </p>
          <div className="mt-2 space-y-2.5 px-2">
            <div>
              <div className="flex items-center justify-between text-[var(--text-primary)]">
                <span className="flex items-center gap-1.5 font-medium">
                  <HardDrive className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                  NVMe (/)
                </span>
                <span className="tabular-nums text-[11px] text-[var(--text-muted)]">74%</span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[var(--border-subtle)]">
                <div className="h-full w-[74%] rounded-full bg-[var(--accent)]" />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between text-[var(--text-primary)]">
                <span className="flex items-center gap-1.5 font-medium">
                  <HardDrive className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                  /mnt/archive
                </span>
                <span className="tabular-nums text-[11px] text-[var(--text-muted)]">41%</span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[var(--border-subtle)]">
                <div className="h-full w-[41%] rounded-full bg-[var(--success)]" />
              </div>
            </div>
          </div>
        </aside>

        {/* Primary (+ optional Split View) canvas */}
        <div
          className={`grid bg-[var(--surface-canvas)] ${
            splitView ? "grid-cols-1 divide-y divide-[var(--border-subtle)] lg:grid-cols-[1.35fr_0.85fr] lg:divide-x lg:divide-y-0" : "grid-cols-1"
          }`}
        >
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[11px] font-medium text-[var(--text-muted)]">
                  <th className="px-4 py-2.5 font-medium">{t.demo.explorer.colName}</th>
                  <th className="hidden px-3 py-2.5 font-medium sm:table-cell">
                    {t.demo.explorer.colType}
                  </th>
                  <th className="px-3 py-2.5 font-medium">{t.demo.explorer.colSize}</th>
                  <th className="hidden px-4 py-2.5 text-right font-medium sm:table-cell">
                    {t.demo.explorer.colModified}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {items.map((item) => {
                  const isSelected = item.id === selectedId;
                  const pct = Math.max(4, Math.round((item.bytes / maxBytes) * 100));
                  const catColor = DEMO_CATEGORY_META[item.category].color;

                  return (
                    <tr
                      key={item.id}
                      onClick={() => setSelectedId(item.id)}
                      onDoubleClick={item.isDir ? onOpenProperties : undefined}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? "bg-[var(--surface-selected)]"
                          : "hover:bg-[var(--surface-hover)]"
                      }`}
                    >
                      <td className="px-4 py-2.5 font-medium text-[var(--text-primary)]">
                        <span className="flex items-center gap-2.5">
                          {item.isDir ? (
                            <Folder
                              className="h-4 w-4 shrink-0 text-[var(--accent)]"
                              aria-hidden="true"
                            />
                          ) : item.category === "archive" ? (
                            <FileArchive
                              className="h-4 w-4 shrink-0 text-[var(--warning)]"
                              aria-hidden="true"
                            />
                          ) : (
                            <FileText
                              className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
                              aria-hidden="true"
                            />
                          )}
                          <span className="truncate">{item.name}</span>
                        </span>
                      </td>
                      <td className="hidden px-3 py-2.5 text-[var(--text-secondary)] sm:table-cell">
                        {item.typeLabel[locale]}
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex flex-col gap-1">
                          <span className="tabular-nums font-mono text-[12px] text-[var(--text-primary)]">
                            {formatBytes(item.bytes)}
                          </span>
                          {weightMode ? (
                            <div className="h-1.5 w-28 overflow-hidden rounded-full bg-[var(--border-subtle)]">
                              <div
                                className="h-full rounded-full transition-[width] duration-200"
                                style={{ width: `${pct}%`, backgroundColor: catColor }}
                              />
                            </div>
                          ) : null}
                        </div>
                      </td>
                      <td className="hidden px-4 py-2.5 text-right text-[var(--text-muted)] sm:table-cell">
                        {item.modified[locale]}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {splitView ? (
            <div className="flex flex-col justify-between bg-[var(--surface-canvas)] p-3.5 text-xs">
              <div>
                <p className="font-mono text-[11px] font-medium text-[var(--text-secondary)]">
                  {t.demo.explorer.splitTitle}
                </p>
                <ul className="mt-3 space-y-1.5">
                  {rightPaneItems.map((name) => (
                    <li
                      key={name}
                      className="flex items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-panel)] px-2.5 py-2 font-mono text-[12px] text-[var(--text-primary)]"
                    >
                      <FileArchive className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                      <span className="truncate">{name}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 border-t border-[var(--border-subtle)] pt-3">
                <button
                  type="button"
                  disabled={!selectedItem}
                  onClick={handleMoveToRightPane}
                  className="ferrum-press inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-md bg-[var(--accent)] px-3 py-2 font-medium text-white hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span>{t.demo.explorer.splitMoveAction}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                {movedNotice ? (
                  <p role="status" className="mt-2 text-[11px] text-[var(--success)]">
                    {movedNotice}
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Status bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-[var(--surface-panel)] px-3.5 py-2 text-[11px] text-[var(--text-muted)]">
        <span className="tabular-nums">
          {items.length} {t.demo.explorer.itemsLabel}
          {selectedItem ? ` · 1 ${t.demo.explorer.selectedLabel} (${formatBytes(selectedItem.bytes)})` : ""}
        </span>
        <span>{t.demo.explorer.weightHint}</span>
      </div>
    </div>
  );
}
