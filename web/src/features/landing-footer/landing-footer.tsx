"use client";

import Image from "next/image";
import { SITE_CONFIG } from "@/core/config/site";
import { useLocale } from "@/core/i18n/locale-context";

export function LandingFooter() {
  const { t } = useLocale();

  return (
    <footer className="bg-[var(--surface-canvas)] py-12">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center">
        <div className="max-w-md">
          <div className="flex items-center gap-2.5">
            <Image
              src="/ferrum-icon-128.png"
              alt="Ferrum Files logo"
              width={24}
              height={24}
              className="h-6 w-6 rounded-md"
            />
            <span className="text-sm font-semibold text-[var(--text-primary)]">
              {SITE_CONFIG.name}
            </span>
          </div>
          <p className="mt-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            {t.footer.tagline}
          </p>
          <p className="mt-3 text-xs text-[var(--text-muted)]">
            {t.footer.builtBy}{" "}
            <a
              href={SITE_CONFIG.authorUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[var(--text-primary)] underline-offset-4 hover:underline"
            >
              {SITE_CONFIG.authorName}
            </a>
            . {t.footer.licenseNote}
          </p>
        </div>

        <nav aria-label="Footer links" className="flex flex-wrap items-center gap-6 text-xs">
          <a
            href={SITE_CONFIG.githubRepo}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--text-secondary)] no-underline hover:text-[var(--text-primary)]"
          >
            {t.footer.repoLink}
          </a>
          <a
            href={SITE_CONFIG.githubReleases}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--text-secondary)] no-underline hover:text-[var(--text-primary)]"
          >
            {t.footer.releasesLink}
          </a>
          <a
            href="#install"
            className="text-[var(--text-secondary)] no-underline hover:text-[var(--text-primary)]"
          >
            {t.footer.installLink}
          </a>
          <a
            href={SITE_CONFIG.githubIssues}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--text-secondary)] no-underline hover:text-[var(--text-primary)]"
          >
            {t.footer.issuesLink}
          </a>
        </nav>
      </div>
    </footer>
  );
}
