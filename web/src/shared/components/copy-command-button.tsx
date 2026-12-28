"use client";

import { useEffect, useId, useRef } from "react";
import { Check, Copy } from "lucide-react";

let listenersRegistered = false;
let lastAnnouncement = "";
const feedbackTimers = new WeakMap<HTMLButtonElement, number>();

function legacyCopy(text: string): boolean {
  const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.cssText = "position:fixed;inset-block-start:0;opacity:0";
  document.body.append(field);
  field.select();
  try {
    return document.execCommand("copy");
  } finally {
    field.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

function reportCopyStatus(button: HTMLButtonElement, ok: boolean): void {
  const tip = button.nextElementSibling;
  const prevTimer = feedbackTimers.get(button);
  if (prevTimer !== undefined) {
    window.clearTimeout(prevTimer);
  }
  button.removeAttribute("data-copied");
  button.removeAttribute("data-failed");

  const okLabel = button.dataset.copiedLabel ?? "Copied";
  const failLabel = button.dataset.failedLabel ?? "Copy failed";
  let message = ok ? okLabel : failLabel;
  if (message === lastAnnouncement) {
    message += "\u00A0";
  }
  lastAnnouncement = message;

  if (tip instanceof HTMLElement) {
    tip.textContent = "";
  }
  void button.offsetWidth;
  button.setAttribute(ok ? "data-copied" : "data-failed", "");

  window.requestAnimationFrame(() => {
    if (tip instanceof HTMLElement) {
      tip.textContent = message;
    }
  });

  const timer = window.setTimeout(() => {
    button.removeAttribute("data-copied");
    button.removeAttribute("data-failed");
    if (tip instanceof HTMLElement) {
      tip.textContent = "";
    }
  }, 2000);
  feedbackTimers.set(button, timer);
}

async function performCopy(button: HTMLButtonElement, target: HTMLElement): Promise<void> {
  const text =
    target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement
      ? target.value
      : target.innerText.trim();
  if (!text) return;

  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    } else if (!legacyCopy(text)) {
      throw new Error("Copy failed");
    }
    reportCopyStatus(button, true);
  } catch {
    if (legacyCopy(text)) {
      reportCopyStatus(button, true);
    } else {
      reportCopyStatus(button, false);
    }
  }
}

function ensureCopyListeners(): void {
  if (listenersRegistered || typeof window === "undefined") return;
  listenersRegistered = true;

  if ("CommandEvent" in window) {
    document.addEventListener(
      "command",
      (event: Event) => {
        const cmdEvent = event as Event & { command?: string; source?: Element | null };
        if (
          cmdEvent.command === "--copy" &&
          cmdEvent.source instanceof HTMLButtonElement &&
          cmdEvent.target instanceof HTMLElement
        ) {
          void performCopy(cmdEvent.source, cmdEvent.target);
        }
      },
      true,
    );
  } else {
    document.addEventListener("click", (event: MouseEvent) => {
      if (event.defaultPrevented) return;
      const origin = event.target instanceof Element ? event.target : null;
      const button = origin?.closest<HTMLButtonElement>('button[command="--copy"]');
      if (!button) return;
      const targetId = button.getAttribute("commandfor");
      if (!targetId) return;
      const target = document.getElementById(targetId);
      if (target) {
        void performCopy(button, target);
      }
    });
  }
}

interface CopyCommandBlockProps {
  command: string;
  ariaLabel: string;
  copiedLabel: string;
  failedLabel: string;
  compact?: boolean;
}

export function CopyCommandBlock({
  command,
  ariaLabel,
  copiedLabel,
  failedLabel,
  compact = false,
}: CopyCommandBlockProps) {
  const codeId = useId();
  const initializedRef = useRef(false);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    ensureCopyListeners();
  }, []);

  const invokerAttrs = {
    command: "--copy",
    commandfor: codeId,
  } as Record<string, string>;

  return (
    <div
      className={`group relative flex items-start justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-code)] ${
        compact ? "px-3.5 py-2.5" : "px-4 py-3.5"
      }`}
    >
      <pre
        tabIndex={0}
        className="ferrum-scroll m-0 flex-1 overflow-x-auto font-mono text-[13px] leading-relaxed text-[var(--text-primary)]"
      >
        <code id={codeId}>{command}</code>
      </pre>
      <span className="relative flex shrink-0 items-center">
        <button
          type="button"
          {...invokerAttrs}
          data-copied-label={copiedLabel}
          data-failed-label={failedLabel}
          aria-label={ariaLabel}
          className="copy-trigger ferrum-press inline-flex min-h-8 min-w-8 cursor-pointer items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
        >
          <Copy className="icon-copy h-3.5 w-3.5" aria-hidden="true" />
          <Check className="icon-check hidden h-3.5 w-3.5 text-[var(--success)]" aria-hidden="true" />
        </button>
        <span
          role="status"
          className="copy-status pointer-events-none absolute right-0 top-full z-20 mt-1.5 whitespace-nowrap rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-primary)] shadow-md"
        />
      </span>
    </div>
  );
}
