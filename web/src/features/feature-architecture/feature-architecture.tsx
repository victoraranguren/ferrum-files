"use client";

import {
  Columns2,
  Cpu,
  Fingerprint,
  FolderSearch,
  HardDriveDownload,
  ShieldCheck,
  ZoomIn,
} from "lucide-react";
import { useLocale } from "@/core/i18n/locale-context";
import { SectionHeader } from "@/shared/components/section-header";

const FEATURE_ICONS = [
  FolderSearch,
  HardDriveDownload,
  Fingerprint,
  Columns2,
  ZoomIn,
  ShieldCheck,
] as const;

export function FeatureArchitecture() {
  const { t } = useLocale();

  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      className="border-b border-[var(--border-subtle)] bg-[var(--surface-base)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeader
          id="features-heading"
          eyebrow={t.features.eyebrow}
          title={t.features.title}
          description={t.features.description}
        />

        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {t.features.items.map((item, idx) => {
            const Icon = FEATURE_ICONS[idx] ?? Cpu;
            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5"
              >
                <div>
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[var(--accent-text)]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold tracking-tight text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {item.summary}
                  </p>
                </div>
                <p className="mt-4 border-t border-[var(--border-subtle)] pt-3.5 text-xs leading-relaxed text-[var(--text-muted)]">
                  {item.detail}
                </p>
              </article>
            );
          })}
        </div>

        {/* Clean Rust + Tauri module layout */}
        <div className="mt-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6 sm:p-7">
          <div className="max-w-2xl">
            <h3 className="text-lg font-semibold tracking-tight text-[var(--text-primary)]">
              {t.features.stackTitle}
            </h3>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              {t.features.stackSubtitle}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">
            {t.features.modules.map((mod) => (
              <div
                key={mod.path}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-panel)] px-4 py-3.5"
              >
                <p className="font-mono text-xs font-semibold text-[var(--accent-text)]">
                  {mod.path}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {mod.role}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
