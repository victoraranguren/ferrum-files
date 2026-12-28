"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, CheckCircle2, Download, Terminal } from "lucide-react";
import { SITE_CONFIG } from "@/core/config/site";
import { useLocale } from "@/core/i18n/locale-context";
import { CopyCommandBlock } from "@/shared/components/copy-command-button";
import { SectionHeader } from "@/shared/components/section-header";

type InstallTab = "deb" | "script" | "source" | "deps";

const TAB_ORDER: InstallTab[] = ["deb", "script", "source", "deps"];

const UNIVERSAL_INSTALL_CMD = SITE_CONFIG.installCommand;
const UNIVERSAL_USER_CMD = `curl -fsSL ${SITE_CONFIG.installScriptUrl} | bash -s -- --user`;

const DEB_INSTALL_CMD = `curl -fLO "${SITE_CONFIG.debDownloadUrl}"
sudo apt install "./${SITE_CONFIG.debFilename}"`;

const TARBALL_INSTALL_CMD = `curl -fLO "${SITE_CONFIG.tarballDownloadUrl}"
tar -xJf "${SITE_CONFIG.tarballFilename}"
cp -r ferrum-files/bin/* ~/.local/bin/
cp -r ferrum-files/share/* ~/.local/share/`;

const SOURCE_BUILD_CMD = `git clone ${SITE_CONFIG.githubRepo}.git
cd ferrum-files
bash scripts/install-local.sh`;

const DEPS_DEBIAN_CMD = `sudo apt update && sudo apt install -y \\
  build-essential curl file pkg-config libssl-dev \\
  libwebkit2gtk-4.1-dev libgtk-3-dev \\
  libayatana-appindicator3-dev librsvg2-dev patchelf`;

const DEPS_FEDORA_CMD = `sudo dnf install -y \\
  gcc-c++ pkg-config openssl-devel webkit2gtk4.1-devel \\
  gtk3-devel libappindicator-gtk3-devel librsvg2-devel patchelf`;

const DEPS_ARCH_CMD = `sudo pacman -S --needed \\
  base-devel curl wget file openssl appmenu-gtk-module \\
  gtk3 libappindicator-gtk3 librsvg webkit2gtk-4.1`;

export function InstallGuide() {
  const { t } = useLocale();
  const [activeTab, setActiveTab] = useState<InstallTab>("deb");
  const tabRefs = useRef<Record<InstallTab, HTMLButtonElement | null>>({
    deb: null,
    script: null,
    source: null,
    deps: null,
  });

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const idx = TAB_ORDER.indexOf(activeTab);
    if (idx === -1) return;
    let nextIdx: number | null = null;
    if (event.key === "ArrowRight") nextIdx = (idx + 1) % TAB_ORDER.length;
    if (event.key === "ArrowLeft") nextIdx = (idx - 1 + TAB_ORDER.length) % TAB_ORDER.length;
    if (event.key === "Home") nextIdx = 0;
    if (event.key === "End") nextIdx = TAB_ORDER.length - 1;
    if (nextIdx === null) return;

    event.preventDefault();
    const next = TAB_ORDER[nextIdx];
    if (next) {
      setActiveTab(next);
      tabRefs.current[next]?.focus();
    }
  };

  return (
    <section
      id="install"
      aria-labelledby="install-heading"
      className="border-b border-[var(--border-subtle)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeader
          id="install-heading"
          eyebrow={t.install.eyebrow}
          title={t.install.title}
          description={t.install.description}
        />

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[1.35fr_0.85fr]">
          {/* Left: Tabbed installation methods */}
          <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)]">
            <div
              role="tablist"
              aria-label="Linux installation methods"
              onKeyDown={handleKeyDown}
              className="ferrum-scroll flex items-center gap-6 overflow-x-auto border-b border-[var(--border-subtle)] bg-[var(--surface-panel)] px-5 pt-3.5"
            >
              {TAB_ORDER.map((tab) => {
                const selected = activeTab === tab;
                return (
                  <button
                    key={tab}
                    ref={(el) => {
                      tabRefs.current[tab] = el;
                    }}
                    type="button"
                    id={`install-tab-${tab}`}
                    role="tab"
                    tabIndex={selected ? 0 : -1}
                    aria-selected={selected}
                    onClick={() => setActiveTab(tab)}
                    className="ferrum-tab shrink-0 cursor-pointer pb-3 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                  >
                    {t.install.tabs[tab]}
                  </button>
                );
              })}
            </div>

            <div className="p-5 sm:p-6">
              {activeTab === "deb" ? (
                <div role="tabpanel" aria-labelledby="install-tab-deb" className="space-y-4">
                  <div>
                    <h3 className="text-base font-semibold text-[var(--text-primary)]">
                      {t.install.debTitle}
                    </h3>
                    <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                      {t.install.debNote}
                    </p>
                  </div>

                  <CopyCommandBlock
                    command={UNIVERSAL_INSTALL_CMD}
                    ariaLabel={`${t.install.copyAriaPrefix} install.sh`}
                    copiedLabel={t.install.copiedText}
                    failedLabel={t.install.copyFailedText}
                  />

                  <CopyCommandBlock
                    command={UNIVERSAL_USER_CMD}
                    ariaLabel={`${t.install.copyAriaPrefix} install.sh --user`}
                    copiedLabel={t.install.copiedText}
                    failedLabel={t.install.copyFailedText}
                    compact
                  />

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={SITE_CONFIG.debDownloadUrl}
                        className="ferrum-press inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--accent)] px-4 text-xs font-medium text-white no-underline hover:bg-[var(--accent-hover)]"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t.install.debDownloadBtn}</span>
                      </a>
                      <a
                        href={SITE_CONFIG.tarballDownloadUrl}
                        className="ferrum-press inline-flex h-10 items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 text-xs font-medium text-[var(--text-primary)] no-underline hover:bg-[var(--surface-hover)]"
                      >
                        <span>.tar.xz</span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                      </a>
                    </div>
                    <p className="font-mono text-xs text-[var(--text-muted)]">
                      {t.install.debUninstallNote}
                    </p>
                  </div>
                </div>
              ) : null}

              {activeTab === "script" ? (
                <div role="tabpanel" aria-labelledby="install-tab-script" className="space-y-4">
                  <div>
                    <h3 className="text-base font-semibold text-[var(--text-primary)]">
                      {t.install.scriptTitle}
                    </h3>
                    <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                      {t.install.scriptNote}
                    </p>
                  </div>

                  <CopyCommandBlock
                    command={DEB_INSTALL_CMD}
                    ariaLabel={`${t.install.copyAriaPrefix} ${SITE_CONFIG.debFilename}`}
                    copiedLabel={t.install.copiedText}
                    failedLabel={t.install.copyFailedText}
                  />

                  <ul className="space-y-2 pt-1 text-xs text-[var(--text-secondary)]">
                    {t.install.scriptSteps.map((step) => (
                      <li key={step} className="flex items-start gap-2">
                        <CheckCircle2
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--success)]"
                          aria-hidden="true"
                        />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {activeTab === "source" ? (
                <div role="tabpanel" aria-labelledby="install-tab-source" className="space-y-4">
                  <div>
                    <h3 className="text-base font-semibold text-[var(--text-primary)]">
                      {t.install.sourceTitle}
                    </h3>
                    <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                      {t.install.sourceNote}
                    </p>
                  </div>

                  <CopyCommandBlock
                    command={TARBALL_INSTALL_CMD}
                    ariaLabel={`${t.install.copyAriaPrefix} ${SITE_CONFIG.tarballFilename}`}
                    copiedLabel={t.install.copiedText}
                    failedLabel={t.install.copyFailedText}
                  />

                  <div className="pt-1">
                    <a
                      href={SITE_CONFIG.tarballDownloadUrl}
                      className="ferrum-press inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-4 text-xs font-medium text-[var(--text-primary)] no-underline hover:bg-[var(--surface-hover)]"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{SITE_CONFIG.tarballFilename}</span>
                    </a>
                  </div>
                </div>
              ) : null}

              {activeTab === "deps" ? (
                <div role="tabpanel" aria-labelledby="install-tab-deps" className="space-y-4">
                  <div>
                    <h3 className="text-base font-semibold text-[var(--text-primary)]">
                      {t.install.depsTitle}
                    </h3>
                    <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                      {t.install.depsNote}
                    </p>
                  </div>

                  <CopyCommandBlock
                    command={SOURCE_BUILD_CMD}
                    ariaLabel={`${t.install.copyAriaPrefix} scripts/install-local.sh`}
                    copiedLabel={t.install.copiedText}
                    failedLabel={t.install.copyFailedText}
                    compact
                  />

                  <div className="space-y-3">
                    <div>
                      <p className="mb-1.5 text-xs font-medium text-[var(--text-primary)]">
                        Debian / Ubuntu / Linux Mint / Pop!_OS
                      </p>
                      <CopyCommandBlock
                        command={DEPS_DEBIAN_CMD}
                        ariaLabel={`${t.install.copyAriaPrefix} Debian/Ubuntu dependencies`}
                        copiedLabel={t.install.copiedText}
                        failedLabel={t.install.copyFailedText}
                        compact
                      />
                    </div>
                    <div>
                      <p className="mb-1.5 text-xs font-medium text-[var(--text-primary)]">
                        Fedora / RHEL
                      </p>
                      <CopyCommandBlock
                        command={DEPS_FEDORA_CMD}
                        ariaLabel={`${t.install.copyAriaPrefix} Fedora dependencies`}
                        copiedLabel={t.install.copiedText}
                        failedLabel={t.install.copyFailedText}
                        compact
                      />
                    </div>
                    <div>
                      <p className="mb-1.5 text-xs font-medium text-[var(--text-primary)]">
                        Arch Linux / Manjaro / EndeavourOS
                      </p>
                      <CopyCommandBlock
                        command={DEPS_ARCH_CMD}
                        ariaLabel={`${t.install.copyAriaPrefix} Arch Linux dependencies`}
                        copiedLabel={t.install.copiedText}
                        failedLabel={t.install.copyFailedText}
                        compact
                      />
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          {/* Right: CLI usage + KDE integration */}
          <div className="flex flex-col gap-4">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5">
              <div className="flex items-center gap-2">
                <Terminal className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  {t.install.cliTitle}
                </h3>
              </div>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">{t.install.cliSubtitle}</p>

              <ul className="mt-4 space-y-2.5">
                {t.install.cliExamples.map((example) => (
                  <li
                    key={example.cmd}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-code)] px-3.5 py-2.5"
                  >
                    <code className="font-mono text-xs font-semibold text-[var(--accent-text)]">
                      $ {example.cmd}
                    </code>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">{example.desc}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-5">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                {t.install.kdeNoteTitle}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                {t.install.kdeNoteBody}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
