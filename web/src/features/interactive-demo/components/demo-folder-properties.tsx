"use client";

import { useMemo, useState } from "react";
import { RotateCcw, Trash2 } from "lucide-react";
import { useLocale } from "@/core/i18n/locale-context";
import {
  DEMO_CATEGORY_META,
  INITIAL_HEAVY_FILES,
  formatBytes,
  type DemoCategoryKey,
  type DemoHeavyFile,
} from "@/features/interactive-demo/data/demo-workspace";

const CATEGORY_ORDER: DemoCategoryKey[] = ["devBuild", "video", "archive", "code", "document"];

export function DemoFolderProperties() {
  const { locale, t } = useLocale();
  const [files, setFiles] = useState<DemoHeavyFile[]>(INITIAL_HEAVY_FILES);
  const [activeCategory, setActiveCategory] = useState<DemoCategoryKey | null>(null);
  const [freedBytes, setFreedBytes] = useState(0);

  const { totalBytes, breakdown } = useMemo(() => {
    const sums = new Map<DemoCategoryKey, { bytes: number; count: number }>();
    for (const key of CATEGORY_ORDER) {
      sums.set(key, { bytes: 0, count: 0 });
    }
    let total = 0;
    for (const file of files) {
      total += file.bytes;
      const entry = sums.get(file.category);
      if (entry) {
        entry.bytes += file.bytes;
        entry.count += 1;
      }
    }
    const list = CATEGORY_ORDER.map((key) => {
      const entry = sums.get(key) ?? { bytes: 0, count: 0 };
      const percentage = total > 0 ? (entry.bytes / total) * 100 : 0;
      return { key, bytes: entry.bytes, count: entry.count, percentage };
    }).filter((row) => row.bytes > 0);
    return { totalBytes: total, breakdown: list };
  }, [files]);

  const visibleFiles = useMemo(
    () =>
      (activeCategory ? files.filter((f) => f.category === activeCategory) : files).sort(
        (a, b) => b.bytes - a.bytes,
      ),
    [files, activeCategory],
  );

  const handleTrash = (file: DemoHeavyFile) => {
    setFiles((prev) => prev.filter((item) => item.id !== file.id));
    setFreedBytes((prev) => prev + file.bytes);
  };

  const handleReset = () => {
    setFiles(INITIAL_HEAVY_FILES);
    setActiveCategory(null);
    setFreedBytes(0);
  };

  // Build SVG stroke-dasharray segments for the donut chart
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  let offsetAcc = 0;

  return (
    <div className="grid grid-cols-1 gap-6 bg-[var(--surface-canvas)] p-5 lg:grid-cols-[320px_1fr]">
      {/* Left column: Donut chart + clickable categories */}
      <div className="flex flex-col rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              {t.demo.properties.folderTitle}
            </h3>
            <p className="mt-0.5 font-mono text-[11px] text-[var(--text-muted)]">
              {t.demo.properties.scannedIn} · {files.length} {t.demo.properties.filesLabel.toLowerCase()}
            </p>
          </div>
          {freedBytes > 0 ? (
            <button
              type="button"
              onClick={handleReset}
              className="ferrum-press inline-flex cursor-pointer items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>{t.demo.properties.resetDemo}</span>
            </button>
          ) : null}
        </div>

        <div className="my-5 flex items-center justify-center">
          <div className="relative h-40 w-40">
            <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90" aria-hidden="true">
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke="var(--border-subtle)"
                strokeWidth="18"
              />
              {breakdown.map((segment) => {
                const segLen = (segment.percentage / 100) * circumference;
                const dashOffset = -offsetAcc;
                offsetAcc += segLen;
                const dimmed = activeCategory !== null && activeCategory !== segment.key;

                return (
                  <circle
                    key={segment.key}
                    cx="80"
                    cy="80"
                    r={radius}
                    fill="none"
                    stroke={DEMO_CATEGORY_META[segment.key].color}
                    strokeWidth={activeCategory === segment.key ? 21 : 18}
                    strokeDasharray={`${Math.max(0, segLen - 2)} ${circumference}`}
                    strokeDashoffset={dashOffset}
                    opacity={dimmed ? 0.28 : 1}
                    onClick={() =>
                      setActiveCategory((prev) => (prev === segment.key ? null : segment.key))
                    }
                    className="cursor-pointer transition-opacity duration-150"
                  />
                );
              })}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="tabular-nums font-mono text-lg font-semibold text-[var(--text-primary)]">
                {formatBytes(totalBytes)}
              </span>
              <span className="text-[11px] text-[var(--text-muted)]">
                {activeCategory
                  ? DEMO_CATEGORY_META[activeCategory].label[locale]
                  : t.demo.properties.allCategories}
              </span>
            </div>
          </div>
        </div>

        <p className="mb-3 text-[11px] text-[var(--text-muted)]">
          {t.demo.properties.categoryHint}
        </p>

        <ul className="space-y-1">
          {breakdown.map((row) => {
            const isActive = activeCategory === row.key;
            const meta = DEMO_CATEGORY_META[row.key];
            return (
              <li key={row.key}>
                <button
                  type="button"
                  onClick={() => setActiveCategory((prev) => (prev === row.key ? null : row.key))}
                  aria-pressed={isActive}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-1.5 text-xs transition-colors ${
                    isActive
                      ? "bg-[var(--surface-selected)] font-medium text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: meta.color }}
                      aria-hidden="true"
                    />
                    <span>{meta.label[locale]}</span>
                  </span>
                  <span className="tabular-nums font-mono text-[11px] text-[var(--text-primary)]">
                    {formatBytes(row.bytes)} ({row.percentage.toFixed(0)}%)
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Right column: Drill-down heaviest files list */}
      <div className="flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
            <h4 className="text-sm font-semibold text-[var(--text-primary)]">
              {t.demo.properties.heaviestFiles}
              {activeCategory
                ? `: ${DEMO_CATEGORY_META[activeCategory].label[locale]}`
                : ""}
            </h4>
            {activeCategory ? (
              <button
                type="button"
                onClick={() => setActiveCategory(null)}
                className="cursor-pointer text-xs font-medium text-[var(--accent-text)] hover:underline"
              >
                {t.demo.properties.allCategories}
              </button>
            ) : null}
          </div>

          <ul className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)]">
            {visibleFiles.map((file) => {
              const color = DEMO_CATEGORY_META[file.category].color;
              return (
                <li
                  key={file.id}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs hover:bg-[var(--surface-hover)]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: color }}
                        aria-hidden="true"
                      />
                      <span className="truncate font-medium text-[var(--text-primary)]">
                        {file.name}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate font-mono text-[11px] text-[var(--text-muted)]">
                      {file.relativePath}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <span className="tabular-nums font-mono text-[12px] font-medium text-[var(--text-primary)]">
                      {formatBytes(file.bytes)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleTrash(file)}
                      className="ferrum-press inline-flex cursor-pointer items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:border-[var(--danger)] hover:text-[var(--danger)]"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                      <span>{t.demo.properties.sendToTrash}</span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {freedBytes > 0 ? (
          <div
            role="status"
            className="mt-4 flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] px-3.5 py-2.5 text-xs"
          >
            <span className="text-[var(--text-secondary)]">{t.demo.properties.restored}</span>
            <span className="tabular-nums font-mono font-semibold text-[var(--success)]">
              +{formatBytes(freedBytes)} {t.demo.properties.freedLabel.toLowerCase()}
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
