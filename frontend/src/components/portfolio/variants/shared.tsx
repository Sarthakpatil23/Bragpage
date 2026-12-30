"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { SocialPlatformIcon } from "@/components/portfolio/vinit/brand-icons";
import type { ActivityDayCell } from "@/templates/vinit-developer";
import type { PortfolioLayout, SocialLinkItem } from "@/types/portfolio";

export function SectionHeading({
  title,
  layout,
  eyebrow,
  trailing,
}: {
  title: string;
  layout: PortfolioLayout;
  eyebrow?: string;
  trailing?: React.ReactNode;
}) {
  const isEditorial = layout.architectureId === "editorial-rails";

  return (
    <div className="mb-4 flex items-baseline justify-between gap-3">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-1 font-mono text-[0.75rem] font-medium uppercase tracking-[0.06em] text-[var(--bp-ink-muted)]">
            {eyebrow}
          </p>
        )}
        <h2
          className={
            isEditorial
              ? "bp-serif text-[1.375rem] font-bold leading-[1.2] tracking-[-0.015em] text-[var(--bp-ink-heading)] [text-wrap:balance]"
              : "text-[1.125rem] font-semibold leading-[1.25] tracking-[-0.01em] text-[var(--bp-ink-heading)] [text-wrap:balance]"
          }
        >
          {title}
        </h2>
      </div>
      {trailing && <div className="shrink-0">{trailing}</div>}
    </div>
  );
}

export function SocialIconRow({
  socials,
  isDark,
  compact = false,
}: {
  socials: SocialLinkItem[];
  isDark: boolean;
  compact?: boolean;
}) {
  if (!socials || socials.length === 0) return null;

  return (
    <ul
      className="flex flex-wrap items-center gap-1.5"
      aria-label="Social links"
    >
      {socials.map((item, idx) => {
        const isMail = item.href.startsWith("mailto:");
        return (
          <li key={`${item.platform}-${idx}`}>
            <a
              href={item.href || "#"}
              target={isMail ? undefined : "_blank"}
              rel={isMail ? undefined : "noopener noreferrer"}
              aria-label={item.label || item.platform}
              title={item.label || item.platform}
              className={`bp-focus-ring inline-flex items-center justify-center rounded-lg border border-transparent text-[var(--bp-ink-secondary)] transition-colors hover:border-[var(--bp-border)] hover:bg-[var(--bp-surface)] hover:text-[var(--bp-ink-heading)] ${
                compact ? "min-h-8 min-w-8 p-1.5" : "min-h-9 min-w-9 p-2"
              }`}
            >
              <SocialPlatformIcon
                platform={item.platform}
                isDark={isDark}
                className={
                  item.platform === "x"
                    ? "h-3.5 w-3.5 shrink-0"
                    : "h-[17px] w-[17px] shrink-0"
                }
              />
            </a>
          </li>
        );
      })}
    </ul>
  );
}

export function AvatarVisual({
  src,
  initials,
  name,
  shape = "rounded",
  size = "md",
  className = "",
}: {
  src?: string;
  initials: string;
  name: string;
  shape?: "rounded" | "circle";
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const sizeClass =
    size === "sm"
      ? "h-10 w-10 text-[0.8125rem]"
      : size === "lg"
        ? "h-14 w-14 text-[1rem]"
        : "h-12 w-12 text-[0.875rem]";
  const radiusClass = shape === "circle" ? "rounded-full" : "rounded-xl";

  if (src) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={src}
        alt={name}
        className={`bp-img-frame shrink-0 object-cover ${sizeClass} ${radiusClass} ${className}`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center border border-dashed border-[var(--bp-border-strong)] bg-[var(--bp-surface)]/55 font-semibold tracking-tight text-[var(--bp-ink-muted)] ${sizeClass} ${radiusClass} ${className}`}
    >
      {(initials || name.slice(0, 2) || "").toUpperCase()}
    </span>
  );
}

/**
 * Quiet dotted empty-state container shown inside filled v2 components
 * in editor mode before the user adds their own items (zero fake copy).
 */
export function BlankListPlaceholder({
  label,
  variant = "rows",
}: {
  label: string;
  variant?: "cards" | "rows" | "pills";
}) {
  return (
    <div className="space-y-2.5">
      {variant === "cards" && (
        <div className="grid grid-cols-1 gap-3 @[500px]:grid-cols-2" aria-hidden="true">
          {[0, 1].map((i) => (
            <div
              key={i}
              className="h-32 rounded-xl border border-dashed border-[var(--bp-border-strong)] bg-[var(--bp-surface)]/30"
            />
          ))}
        </div>
      )}
      {variant === "rows" && (
        <div className="space-y-2" aria-hidden="true">
          {[0, 1].map((i) => (
            <div
              key={i}
              className="h-11 rounded-lg border border-dashed border-[var(--bp-border-strong)] bg-[var(--bp-surface)]/30"
            />
          ))}
        </div>
      )}
      {variant === "pills" && (
        <div className="flex flex-wrap gap-2" aria-hidden="true">
          {[76, 64, 88, 72, 60].map((w, i) => (
            <span
              key={i}
              className="h-8 rounded-lg border border-dashed border-[var(--bp-border-strong)] bg-[var(--bp-surface)]/30"
              style={{ width: `${w}px` }}
            />
          ))}
        </div>
      )}
      <p className="text-[0.8125rem] text-[var(--bp-ink-muted)]">{label}</p>
    </div>
  );
}

export function ExternalPillLink({
  href,
  label,
  compact = false,
}: {
  href: string;
  label: string;
  compact?: boolean;
}) {
  const isExternal = href.startsWith("http");
  return (
    <a
      href={href}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      className={`bp-focus-ring inline-flex items-center gap-1 rounded-md border border-[var(--bp-border)] bg-[var(--bp-surface)] font-medium text-[var(--bp-ink)] transition-colors hover:border-[var(--bp-border-strong)] hover:text-[var(--bp-ink-heading)] ${
        compact ? "min-h-7 px-2 py-0.5 text-[0.75rem]" : "min-h-8 px-2.5 py-1 text-[0.8125rem]"
      }`}
    >
      <span className="whitespace-nowrap">{label}</span>
      <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
    </a>
  );
}

/**
 * Accessible copy-email button following Modern Web Guidance:
 * - Native <button type="button">, never disabled during feedback
 * - Live status region lives OUTSIDE the button (empty at rest)
 * - Swaps icon + status text (not color alone) and deduplicates VoiceOver repeats
 */
export function CopyEmailButton({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const lastMsgRef = useRef("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const announce = (nextState: "copied" | "failed", rawMsg: string) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setState(nextState);
    let msg = rawMsg;
    if (msg === lastMsgRef.current) msg += "\u00A0";
    lastMsgRef.current = msg;
    setStatusMessage(msg);
    timerRef.current = setTimeout(() => {
      setState("idle");
      setStatusMessage("");
    }, 2000);
  };

  const handleCopy = async () => {
    if (!email) return;
    try {
      await navigator.clipboard.writeText(email);
      announce("copied", "Email copied");
    } catch {
      announce("failed", "Copy failed");
    }
  };

  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={handleCopy}
        aria-label={`Copy email address ${email}`}
        className="bp-focus-ring inline-flex min-h-9 min-w-9 items-center gap-1.5 rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] px-3 py-1.5 text-[0.8125rem] font-medium text-[var(--bp-ink-heading)] transition-colors hover:bg-[var(--bp-surface-elevated)]"
      >
        {state === "copied" ? (
          <Check
            className="h-3.5 w-3.5 shrink-0 text-emerald-500"
            aria-hidden="true"
          />
        ) : (
          <Copy
            className="h-3.5 w-3.5 shrink-0 text-[var(--bp-ink-secondary)]"
            aria-hidden="true"
          />
        )}
        <span className="whitespace-nowrap">
          {state === "copied"
            ? "Copied"
            : state === "failed"
              ? "Copy failed"
              : "Copy email"}
        </span>
      </button>
      <span className="sr-only" role="status">
        {statusMessage}
      </span>
    </span>
  );
}

/**
 * Deterministic 52-week sample heatmap so freshly dropped Activity sections
 * immediately render a crisp, realistic contribution calendar without SSR mismatch.
 */
export function generateSampleActivityWeeks(
  seedOffset = 0,
  numWeeks = 52
): ActivityDayCell[][] {
  const weeks: ActivityDayCell[][] = [];
  const baseMs = Date.UTC(2025, 11, 28);
  let state = 1337 + seedOffset * 97;

  const nextRand = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };

  for (let w = 0; w < numWeeks; w++) {
    const col: ActivityDayCell[] = [];
    const momentum = w > 28 ? 0.22 : w > 14 ? 0.08 : -0.05;
    for (let d = 0; d < 7; d++) {
      const r = nextRand() + momentum;
      let level: 0 | 1 | 2 | 3 | 4 = 0;
      let count = 0;
      if (r > 0.94) {
        level = 4;
        count = 9;
      } else if (r > 0.82) {
        level = 3;
        count = 5;
      } else if (r > 0.68) {
        level = 2;
        count = 3;
      } else if (r > 0.54) {
        level = 1;
        count = 1;
      }
      const date = new Date(baseMs + (w * 7 + d) * 86400000)
        .toISOString()
        .slice(0, 10);
      col.push({ date, count, level });
    }
    weeks.push(col);
  }
  return weeks;
}
