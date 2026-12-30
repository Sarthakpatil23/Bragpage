"use client";

import React from "react";
import { Home, Moon, Sun } from "lucide-react";
import type { SectionComponentProps } from "@/components/portfolio/registry";
import { SocialPlatformIcon } from "@/components/portfolio/vinit/brand-icons";

function ThemeModeButton({
  isDark,
  onToggle,
}: {
  isDark: boolean;
  onToggle?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="bp-focus-ring inline-flex min-h-8 min-w-8 shrink-0 items-center justify-center rounded-full border border-transparent text-[var(--bp-ink-secondary)] transition-colors hover:bg-[var(--bp-surface)] hover:text-[var(--bp-ink-heading)]"
    >
      {isDark ? (
        <Sun className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      )}
    </button>
  );
}

export function NavigationTopMinimal({
  props,
  variantOptions,
  theme,
  mode,
  onToggleThemeMode,
}: SectionComponentProps<"navigation">) {
  const showThemeToggle = variantOptions.showThemeToggle !== false;
  const isDark = theme.mode === "dark";
  const links = (props.links ?? []).filter((l) => l.label.trim().length > 0);

  if (mode === "public" && links.length === 0 && !showThemeToggle) {
    return null;
  }

  return (
    <header className="pb-6">
      <nav
        aria-label="Primary"
        className="flex flex-wrap items-center justify-between gap-3"
      >
        {links.length > 0 ? (
          <ul className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-2">
            {links.map((link, idx) => (
              <li key={`${link.label}-${idx}`}>
                <a
                  href={link.href || "#"}
                  aria-current={idx === 0 ? "page" : undefined}
                  className={
                    idx === 0
                      ? "bp-focus-ring inline-flex min-h-8 items-center whitespace-nowrap border-b border-[var(--bp-ink-heading)] text-[0.875rem] font-semibold text-[var(--bp-ink-heading)]"
                      : "bp-focus-ring inline-flex min-h-8 items-center whitespace-nowrap text-[0.875rem] font-normal text-[var(--bp-ink-secondary)] transition-colors hover:text-[var(--bp-ink-heading)]"
                  }
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        ) : mode === "editor" ? (
          <span className="inline-flex min-h-8 items-center rounded-lg border border-dotted border-[var(--bp-border-strong)] px-3 text-[0.8125rem] text-[var(--bp-ink-muted)]">
            Add navigation links
          </span>
        ) : (
          <span />
        )}

        {showThemeToggle && (
          <ThemeModeButton isDark={isDark} onToggle={onToggleThemeMode} />
        )}
      </nav>
    </header>
  );
}

export function NavigationTopPill({
  props,
  variantOptions,
  theme,
  mode,
  onToggleThemeMode,
}: SectionComponentProps<"navigation">) {
  const showThemeToggle = variantOptions.showThemeToggle !== false;
  const sticky = variantOptions.sticky !== false && mode === "public";
  const isDark = theme.mode === "dark";
  const links = (props.links ?? []).filter((l) => l.label.trim().length > 0);

  if (mode === "public" && links.length === 0 && !showThemeToggle) {
    return null;
  }

  return (
    <header
      className={`flex justify-center pb-6 ${
        sticky ? "sticky top-4 z-30" : ""
      }`}
    >
      <nav
        aria-label="Primary"
        className="inline-flex max-w-full items-center gap-1 rounded-full border border-[var(--bp-border-strong)] bg-[var(--bp-surface-elevated)]/90 px-2 py-1.5 backdrop-blur-md shadow-[0_8px_24px_-12px_rgba(0,0,0,0.35)]"
      >
        {links.length > 0 ? (
          <ul className="flex min-w-0 flex-wrap items-center gap-1">
            {links.map((link, idx) => (
              <li key={`${link.label}-${idx}`}>
                <a
                  href={link.href || "#"}
                  aria-current={idx === 0 ? "page" : undefined}
                  className={
                    idx === 0
                      ? "bp-focus-ring inline-flex min-h-8 items-center whitespace-nowrap rounded-full border border-transparent bg-[var(--bp-ink-heading)] px-3.5 py-1 text-[0.8125rem] font-semibold text-[var(--bp-bg-outer)]"
                      : "bp-focus-ring inline-flex min-h-8 items-center whitespace-nowrap rounded-full border border-transparent px-3 py-1 text-[0.8125rem] font-medium text-[var(--bp-ink-secondary)] transition-colors hover:bg-[var(--bp-surface)] hover:text-[var(--bp-ink-heading)]"
                  }
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        ) : mode === "editor" ? (
          <span className="inline-flex min-h-8 items-center px-3 text-[0.8125rem] text-[var(--bp-ink-muted)]">
            Add navigation links
          </span>
        ) : null}

        {showThemeToggle && (
          <>
            {(links.length > 0 || mode === "editor") && (
              <span
                aria-hidden="true"
                className="mx-1 h-4 w-px shrink-0 bg-[var(--bp-border-strong)]"
              />
            )}
            <ThemeModeButton isDark={isDark} onToggle={onToggleThemeMode} />
          </>
        )}
      </nav>
    </header>
  );
}

export function NavigationFloatingDock({
  props,
  variantOptions,
  theme,
  mode,
  onToggleThemeMode,
}: SectionComponentProps<"navigation">) {
  const showThemeToggle = variantOptions.showThemeToggle !== false;
  const isDark = theme.mode === "dark";
  const isPublic = mode === "public";
  const dockSocials = props.dockSocials ?? [];

  return (
    <div
      className={
        isPublic
          ? "pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-4"
          : "flex justify-center pt-4"
      }
    >
      <nav
        aria-label="Primary dock"
        className="pointer-events-auto inline-flex max-w-full items-center gap-1 rounded-full border border-[var(--bp-border-strong)] bg-[var(--bp-surface-elevated)]/92 px-2.5 py-1.5 backdrop-blur-md shadow-[0_12px_32px_-10px_rgba(0,0,0,0.45)]"
      >
        <a
          href="#hero"
          aria-label="Back to top"
          title="Home"
          className="bp-focus-ring inline-flex min-h-8 min-w-8 shrink-0 items-center justify-center rounded-full text-[var(--bp-ink-secondary)] transition-colors hover:bg-[var(--bp-surface)] hover:text-[var(--bp-ink-heading)]"
        >
          <Home className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        </a>

        {dockSocials.length > 0 && (
          <span
            aria-hidden="true"
            className="mx-0.5 h-4 w-px shrink-0 bg-[var(--bp-border)]"
          />
        )}

        <ul className="flex items-center gap-0.5">
          {dockSocials.slice(0, 6).map((item, idx) => {
            const isMail = item.href.startsWith("mailto:");
            return (
              <li key={`${item.platform}-${idx}`}>
                <a
                  href={item.href || "#"}
                  target={isMail ? undefined : "_blank"}
                  rel={isMail ? undefined : "noopener noreferrer"}
                  aria-label={item.label || item.platform}
                  title={item.label || item.platform}
                  className="bp-focus-ring inline-flex min-h-8 min-w-8 shrink-0 items-center justify-center rounded-full text-[var(--bp-ink-secondary)] transition-colors hover:bg-[var(--bp-surface)] hover:text-[var(--bp-ink-heading)]"
                >
                  <SocialPlatformIcon
                    platform={item.platform}
                    isDark={isDark}
                    className={
                      item.platform === "x"
                        ? "h-3.5 w-3.5 shrink-0"
                        : "h-4 w-4 shrink-0"
                    }
                  />
                </a>
              </li>
            );
          })}
        </ul>

        {showThemeToggle && (
          <>
            <span
              aria-hidden="true"
              className="mx-0.5 h-4 w-px shrink-0 bg-[var(--bp-border)]"
            />
            <ThemeModeButton isDark={isDark} onToggle={onToggleThemeMode} />
          </>
        )}
      </nav>
    </div>
  );
}
