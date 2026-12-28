"use client";

import { useMemo, useState } from "react";
import { Check, RotateCcw, ShieldCheck, Trash2 } from "lucide-react";
import { useLocale } from "@/core/i18n/locale-context";
import {
  INITIAL_CLEANER_ITEMS,
  formatBytes,
  type DemoCleanerItem,
} from "@/features/interactive-demo/data/demo-workspace";

type CleanerTab = "devBloat" | "duplicates" | "caches";

export function DemoPcCleaner() {
  const { locale, t } = useLocale();
  const [activeTab, setActiveTab] = useState<CleanerTab>("devBloat");
  const [items, setItems] = useState<DemoCleanerItem[]>(INITIAL_CLEANER_ITEMS);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    () => new Set(["clean-dev-1", "clean-dev-2", "clean-dup-1"]),
  );
  const [cleanedBytes, setCleanedBytes] = useState(0);

  const visibleItems = useMemo(
    () => items.filter((item) => item.kind === activeTab),
    [items, activeTab],
  );

  const selectedBytes = useMemo(
    () =>
      items.reduce((sum, item) => (selectedIds.has(item.id) ? sum + item.bytes : sum), 0),
    [items, selectedIds],
  );

  const toggleSelection = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleCleanSelected = () => {
    if (selectedIds.size === 0) return;
    setCleanedBytes((prev) => prev + selectedBytes);
    setItems((prev) => prev.filter((item) => !selectedIds.has(item.id)));
    setSelectedIds(new Set());
  };

  const handleReset = () => {
    setItems(INITIAL_CLEANER_ITEMS);
    setSelectedIds(new Set(["clean-dev-1", "clean-dev-2", "clean-dup-1"]));
    setCleanedBytes(0);
  };

  const tabs: Array<{ id: CleanerTab; label: string }> = [
    { id: "devBloat", label: t.demo.cleaner.tabs.devBloat },
    { id: "duplicates", label: t.demo.cleaner.tabs.duplicates },
    { id: "caches", label: t.demo.cleaner.tabs.caches },
  ];

  return (
    <div className="flex flex-col bg-[var(--surface-canvas)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3.5">
        <div role="tablist" aria-label="PC Cleaner categories" className="flex items-center gap-4">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`ferrum-tab cursor-pointer pb-2 text-xs font-medium transition-colors ${
                  active ? "text-[var(--text-primary)]" : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <p className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
          <ShieldCheck className="h-3.5 w-3.5 text-[var(--success)]" aria-hidden="true" />
          <span>{t.demo.cleaner.subtitle}</span>
        </p>
      </div>

      {activeTab === "duplicates" ? (
        <p className="mt-3 font-mono text-[11px] text-[var(--text-secondary)]">
          {t.demo.cleaner.blake3Note}
        </p>
      ) : null}

      <ul className="mt-4 divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)]">
        {visibleItems.map((item) => {
          const checked = selectedIds.has(item.id);
          return (
            <li key={item.id}>
              <label className="flex cursor-pointer items-center justify-between gap-3 px-4 py-3 text-xs hover:bg-[var(--surface-hover)]">
                <span className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                      checked
                        ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                        : "border-[var(--border-strong)] bg-[var(--surface-elevated)]"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleSelection(item.id)}
                      className="sr-only"
                    />
                    {checked ? <Check className="h-3 w-3" aria-hidden="true" /> : null}
                  </span>

                  <span className="min-w-0">
                    <span className="block truncate font-medium text-[var(--text-primary)]">
                      {item.title}
                    </span>
                    <span className="mt-0.5 block truncate font-mono text-[11px] text-[var(--text-muted)]">
                      {item.path}
                      {item.meta.inactiveDays !== undefined
                        ? ` · ${item.meta.inactiveDays} ${t.demo.cleaner.inactiveDays}`
                        : ""}
                      {item.meta.blake3Prefix ? ` · BLAKE3 ${item.meta.blake3Prefix}` : ""}
                      {item.meta.detail ? ` · ${item.meta.detail[locale]}` : ""}
                    </span>
                  </span>
                </span>

                <span className="flex shrink-0 items-center gap-3">
                  <span
                    className={`hidden text-[11px] sm:inline ${
                      item.safe ? "text-[var(--success)]" : "text-[var(--warning)]"
                    }`}
                  >
                    {item.safe ? t.demo.cleaner.safeBadge : t.demo.cleaner.reviewBadge}
                  </span>
                  <span className="tabular-nums font-mono text-[12px] font-semibold text-[var(--text-primary)]">
                    {formatBytes(item.bytes)}
                  </span>
                </span>
              </label>
            </li>
          );
        })}

        {visibleItems.length === 0 ? (
          <li className="px-4 py-8 text-center text-xs text-[var(--text-muted)]">
            {formatBytes(cleanedBytes)} {t.demo.cleaner.cleanedNotice}
          </li>
        ) : null}
      </ul>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-panel)] px-4 py-3 text-xs">
        <div className="flex items-center gap-4">
          <div>
            <span className="text-[var(--text-muted)]">{t.demo.cleaner.reclaimable}: </span>
            <span className="tabular-nums font-mono text-sm font-semibold text-[var(--text-primary)]">
              {formatBytes(selectedBytes)}
            </span>
          </div>
          {cleanedBytes > 0 ? (
            <span role="status" className="tabular-nums font-mono text-[11px] text-[var(--success)]">
              +{formatBytes(cleanedBytes)} {t.demo.cleaner.cleanedNotice}
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          {cleanedBytes > 0 ? (
            <button
              type="button"
              onClick={handleReset}
              className="ferrum-press inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-3 py-2 font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.demo.cleaner.resetAction}</span>
            </button>
          ) : null}

          <button
            type="button"
            disabled={selectedIds.size === 0}
            onClick={handleCleanSelected}
            className="ferrum-press inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 font-medium text-white hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {t.demo.cleaner.cleanAction} ({selectedIds.size})
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
