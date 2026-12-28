"use client";

import Image from "next/image";
import { useCallback, useEffect } from "react";
import { Github, Moon, Sun } from "lucide-react";
import { SITE_CONFIG } from "@/core/config/site";
import { useLocale } from "@/core/i18n/locale-context";

const COLOR_SCHEME_KEY = "color-scheme";

function getSystemScheme(): "light" | "dark" {
  if (typeof window === "undefined") return "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function getRenderedScheme(): "light" | "dark" {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  const content = meta?.content;
  if (content === "dark" || content === "light") return content;
  return getSystemScheme();
}

function applyScheme(value: "light" | "dark" | null): void {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta) {
    meta.content = value ?? "light dark";
  }
}

export function LandingHeader() {
  const { locale, setLocale, t } = useLocale();

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== COLOR_SCHEME_KEY) return;
      const next = event.newValue === "light" || event.newValue === "dark" ? event.newValue : null;
      applyScheme(next);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Two-state color-scheme toggle per Modern Web Guidance:
  // Reverts to system ("light dark") when target matches OS preference; stores override otherwise.
  const handleToggleTheme = useCallback(() => {
    const currentRendered = getRenderedScheme();
    const target: "light" | "dark" = currentRendered === "dark" ? "light" : "dark";
    const system = getSystemScheme();

    try {
      if (target === system) {
        window.localStorage.removeItem(COLOR_SCHEME_KEY);
        applyScheme(null);
      } else {
        window.localStorage.setItem(COLOR_SCHEME_KEY, target);
        applyScheme(target);
      }
    } catch {
      applyScheme(target === system ? null : target);
    }
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--surface-canvas)]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <a
          href="#"
          className="flex items-center gap-2.5 text-sm font-semibold tracking-tight text-[var(--text-primary)] no-underline"
        >
          <Image
            src="/ferrum-icon-128.png"
            alt="Ferrum Files logo"
            width={28}
            height={28}
            priority
            className="h-7 w-7 rounded-md"
          />
          <span>{SITE_CONFIG.name}</span>
        </a>

        <nav aria-label="Main navigation" className="hidden items-center gap-7 md:flex">
          <a
            href="#demo"
            className="text-sm text-[var(--text-secondary)] no-underline transition-colors hover:text-[var(--text-primary)]"
          >
            {t.nav.demo}
          </a>
          <a
            href="#features"
            className="text-sm text-[var(--text-secondary)] no-underline transition-colors hover:text-[var(--text-primary)]"
          >
            {t.nav.features}
          </a>
          <a
            href="#install"
            className="text-sm text-[var(--text-secondary)] no-underline transition-colors hover:text-[var(--text-primary)]"
          >
            {t.nav.install}
          </a>
          <a
            href="#shortcuts"
            className="text-sm text-[var(--text-secondary)] no-underline transition-colors hover:text-[var(--text-primary)]"
          >
            {t.nav.shortcuts}
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label={t.nav.languageLabel}
            className="inline-flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-0.5 text-xs font-medium"
          >
            <button
              type="button"
              onClick={() => setLocale("en")}
              aria-pressed={locale === "en"}
              className={`cursor-pointer rounded-md px-2 py-1 transition-colors ${
                locale === "en"
                  ? "bg-[var(--surface-elevated)] text-[var(--text-primary)] shadow-xs"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLocale("es")}
              aria-pressed={locale === "es"}
              className={`cursor-pointer rounded-md px-2 py-1 transition-colors ${
                locale === "es"
                  ? "bg-[var(--surface-elevated)] text-[var(--text-primary)] shadow-xs"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              ES
            </button>
          </div>

          <button
            type="button"
            onClick={handleToggleTheme}
            className="ferrum-press inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            <span className="theme-icon-light items-center justify-center">
              <Sun className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">{t.nav.switchToLight}</span>
            </span>
            <span className="theme-icon-dark items-center justify-center">
              <Moon className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">{t.nav.switchToDark}</span>
            </span>
          </button>

          <a
            href={SITE_CONFIG.githubRepo}
            target="_blank"
            rel="noopener noreferrer"
            className="ferrum-press inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 text-sm font-medium text-[var(--text-primary)] no-underline hover:bg-[var(--surface-hover)]"
          >
            <Github className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{t.nav.github}</span>
          </a>
        </div>
      </div>
    </header>
  );
}
