"use client";

import { useLocale } from "@/core/i18n/locale-context";
import { SectionHeader } from "@/shared/components/section-header";

export function ShortcutsReference() {
  const { t } = useLocale();

  return (
    <section
      id="shortcuts"
      aria-labelledby="shortcuts-heading"
      className="border-b border-[var(--border-subtle)] bg-[var(--surface-base)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeader
          id="shortcuts-heading"
          eyebrow={t.shortcuts.eyebrow}
          title={t.shortcuts.title}
          description={t.shortcuts.description}
        />

        <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {t.shortcuts.groups.map((group) => (
            <div
              key={group.title}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5"
            >
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">{group.title}</h3>
              <dl className="mt-4 divide-y divide-[var(--border-subtle)]">
                {group.items.map((item) => (
                  <div
                    key={item.action}
                    className="flex items-center justify-between gap-3 py-2.5 text-xs first:pt-0 last:pb-0"
                  >
                    <dd className="text-[var(--text-secondary)]">{item.action}</dd>
                    <dt className="flex shrink-0 items-center gap-1">
                      {item.keys.map((key) => (
                        <kbd
                          key={key}
                          className="rounded border border-[var(--border-strong)] bg-[var(--surface-panel)] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[var(--text-primary)]"
                        >
                          {key}
                        </kbd>
                      ))}
                    </dt>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
