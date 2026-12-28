"use client";

import Image from "next/image";
import { ArrowUpRight, Download, Terminal } from "lucide-react";
import { SITE_CONFIG } from "@/core/config/site";
import { useLocale } from "@/core/i18n/locale-context";
import { CopyCommandBlock } from "@/shared/components/copy-command-button";

const QUICK_INSTALL_CMD = `git clone ${SITE_CONFIG.githubRepo}.git && cd ferrum-files && bash scripts/install-local.sh`;

export function Hero() {
  const { t } = useLocale();

  return (
    <section className="relative overflow-hidden border-b border-[var(--border-subtle)]">
      <div className="hero-grid pointer-events-none absolute inset-0 opacity-75" aria-hidden="true" />

      <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pb-24 sm:pt-20">
        <div className="max-w-3xl">
          <div className="flex items-center gap-3">
            <Image
              src="/ferrum-icon-128.png"
              alt="Ferrum Files application icon"
              width={40}
              height={40}
              priority
              className="h-10 w-10 rounded-xl shadow-sm"
            />
            <p className="font-mono text-xs font-medium tracking-wider text-[var(--accent-text)] uppercase">
              {t.hero.eyebrow}
            </p>
          </div>

          <h1 className="mt-6 text-4xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-[54px] lg:leading-[1.08]">
            {t.hero.title}
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
            {t.hero.subtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#install"
              className="ferrum-press inline-flex h-11 items-center gap-2 rounded-lg bg-[var(--accent)] px-5 text-sm font-medium text-white no-underline hover:bg-[var(--accent-hover)]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{t.hero.primaryCta}</span>
            </a>

            <a
              href={SITE_CONFIG.githubRepo}
              target="_blank"
              rel="noopener noreferrer"
              className="ferrum-press inline-flex h-11 items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-5 text-sm font-medium text-[var(--text-primary)] no-underline hover:bg-[var(--surface-hover)]"
            >
              <span>{t.hero.secondaryCta}</span>
              <ArrowUpRight className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
            </a>
          </div>

          <div className="mt-8 max-w-2xl">
            <div className="mb-2 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <Terminal className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden="true" />
              <span>
                {t.hero.quickInstallLabel}{" "}
                <code className="rounded bg-[var(--surface-panel)] px-1.5 py-0.5 font-mono font-semibold text-[var(--text-primary)]">
                  {SITE_CONFIG.command}
                </code>
              </span>
            </div>
            <CopyCommandBlock
              command={QUICK_INSTALL_CMD}
              ariaLabel={t.hero.copyCommandAria}
              copiedLabel={t.install.copiedText}
              failedLabel={t.install.copyFailedText}
              compact
            />
          </div>
        </div>

        <dl className="mt-12 grid grid-cols-2 gap-3 border-t border-[var(--border-subtle)] pt-8 sm:grid-cols-4 sm:gap-6">
          <div>
            <dt className="text-xs text-[var(--text-muted)]">{t.hero.metrics.binaryLabel}</dt>
            <dd className="tabular-nums mt-1 font-mono text-2xl font-semibold text-[var(--text-primary)]">
              {SITE_CONFIG.stats.binarySizeMb}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[var(--text-muted)]">{t.hero.metrics.debLabel}</dt>
            <dd className="tabular-nums mt-1 font-mono text-2xl font-semibold text-[var(--text-primary)]">
              {SITE_CONFIG.stats.debSizeMb}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[var(--text-muted)]">{t.hero.metrics.telemetryLabel}</dt>
            <dd className="tabular-nums mt-1 font-mono text-2xl font-semibold text-[var(--text-primary)]">
              {SITE_CONFIG.stats.telemetry}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[var(--text-muted)]">{t.hero.metrics.licenseLabel}</dt>
            <dd className="mt-1 font-mono text-2xl font-semibold text-[var(--text-primary)]">
              {SITE_CONFIG.stats.license}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
