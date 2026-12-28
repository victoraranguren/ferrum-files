"use client";

import { useRef, useState } from "react";
import { FolderOpen, PieChart, Sparkles } from "lucide-react";
import { useLocale } from "@/core/i18n/locale-context";
import { SectionHeader } from "@/shared/components/section-header";
import { DemoExplorerPane } from "@/features/interactive-demo/components/demo-explorer-pane";
import { DemoFolderProperties } from "@/features/interactive-demo/components/demo-folder-properties";
import { DemoPcCleaner } from "@/features/interactive-demo/components/demo-pc-cleaner";

type DemoMode = "explorer" | "properties" | "cleaner";

const MODES: DemoMode[] = ["explorer", "properties", "cleaner"];

export function InteractiveDemo() {
  const { t } = useLocale();
  const [mode, setMode] = useState<DemoMode>("explorer");
  const tabRefs = useRef<Record<DemoMode, HTMLButtonElement | null>>({
    explorer: null,
    properties: null,
    cleaner: null,
  });

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const idx = MODES.indexOf(mode);
    if (idx === -1) return;
    let nextIdx: number | null = null;
    if (event.key === "ArrowRight") nextIdx = (idx + 1) % MODES.length;
    if (event.key === "ArrowLeft") nextIdx = (idx - 1 + MODES.length) % MODES.length;
    if (event.key === "Home") nextIdx = 0;
    if (event.key === "End") nextIdx = MODES.length - 1;
    if (nextIdx === null) return;

    event.preventDefault();
    const nextMode = MODES[nextIdx];
    if (nextMode) {
      setMode(nextMode);
      tabRefs.current[nextMode]?.focus();
    }
  };

  return (
    <section id="demo" aria-labelledby="demo-heading" className="border-b border-[var(--border-subtle)] py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeader
          id="demo-heading"
          eyebrow={t.demo.eyebrow}
          title={t.demo.title}
          description={t.demo.description}
        />

        <div className="mt-8 overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-base)] shadow-xl shadow-black/15">
          {/* Desktop window top chrome + accessible mode tablist */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--surface-base)] px-4 pt-3">
            <div className="flex items-center gap-2 pb-3">
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--border-strong)]" aria-hidden="true" />
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--border-strong)]" aria-hidden="true" />
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--border-strong)]" aria-hidden="true" />
              <span className="ml-2 font-mono text-xs font-medium text-[var(--text-secondary)]">
                ferrum ~/Projects
              </span>
            </div>

            <div
              role="tablist"
              aria-label="Ferrum Files interactive preview modes"
              onKeyDown={handleTabKeyDown}
              className="flex items-center gap-5 overflow-x-auto"
            >
              <button
                ref={(el) => {
                  tabRefs.current.explorer = el;
                }}
                type="button"
                id="demo-tab-explorer"
                role="tab"
                tabIndex={mode === "explorer" ? 0 : -1}
                aria-selected={mode === "explorer"}
                onClick={() => setMode("explorer")}
                className="ferrum-tab inline-flex shrink-0 cursor-pointer items-center gap-1.5 pb-3 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              >
                <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.demo.modes.explorer}</span>
              </button>

              <button
                ref={(el) => {
                  tabRefs.current.properties = el;
                }}
                type="button"
                id="demo-tab-properties"
                role="tab"
                tabIndex={mode === "properties" ? 0 : -1}
                aria-selected={mode === "properties"}
                onClick={() => setMode("properties")}
                className="ferrum-tab inline-flex shrink-0 cursor-pointer items-center gap-1.5 pb-3 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              >
                <PieChart className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.demo.modes.properties}</span>
              </button>

              <button
                ref={(el) => {
                  tabRefs.current.cleaner = el;
                }}
                type="button"
                id="demo-tab-cleaner"
                role="tab"
                tabIndex={mode === "cleaner" ? 0 : -1}
                aria-selected={mode === "cleaner"}
                onClick={() => setMode("cleaner")}
                className="ferrum-tab inline-flex shrink-0 cursor-pointer items-center gap-1.5 pb-3 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.demo.modes.cleaner}</span>
              </button>
            </div>
          </div>

          <div role="tabpanel" aria-labelledby={`demo-tab-${mode}`}>
            {mode === "explorer" ? (
              <DemoExplorerPane onOpenProperties={() => setMode("properties")} />
            ) : mode === "properties" ? (
              <DemoFolderProperties />
            ) : (
              <DemoPcCleaner />
            )}
          </div>
        </div>

        <p className="mt-3 text-xs text-[var(--text-muted)]">{t.demo.hint}</p>
      </div>
    </section>
  );
}
