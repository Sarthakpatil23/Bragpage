import React from "react";
import Link from "next/link";
import { ThemeToggle } from "@/components/landing/theme-toggle";

interface AuthShellProps {
  title: string;
  subtitle: string;
  navPrompt: string;
  navLinkLabel: string;
  navLinkHref: string;
  children: React.ReactNode;
}

export function AuthShell({
  title,
  subtitle,
  navPrompt,
  navLinkLabel,
  navLinkHref,
  children,
}: AuthShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg-page)] text-[var(--color-text-primary)]">
      <header className="w-full px-5 py-4">
        <nav
          aria-label="Authentication navigation"
          className="flex items-center justify-between"
        >
          <Link
            href="/"
            className="inline-flex items-baseline gap-0.5 font-[family-name:var(--font-wordmark)] text-[22px] font-extrabold tracking-[-0.03em] text-[var(--color-text-heading)]"
          >
            <span>bragpage</span>
            <span className="text-[var(--color-brand-accent)]">*</span>
          </Link>

          <div className="flex items-center gap-2">
            <span className="hidden text-[13.5px] text-[var(--color-text-muted)] sm:inline">
              {navPrompt}
            </span>
            <Link
              href={navLinkHref}
              className="rounded-[7px] px-2.5 py-1.5 text-[14px] font-medium text-[var(--color-text-primary)] transition-colors duration-150 hover:bg-[var(--color-hover-ghost)]"
            >
              {navLinkLabel}
            </Link>
            <ThemeToggle />
          </div>
        </nav>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-5 py-10 sm:py-16">
        <div className="w-full max-w-[440px]">
          <div className="mb-7 text-center">
            <h1 className="text-[28px] font-bold leading-[1.12] tracking-[-0.025em] text-[var(--color-text-heading)] sm:text-[32px]">
              {title}
            </h1>
            <p className="mt-2 text-[15px] leading-[1.45] text-[var(--color-text-secondary)] text-pretty">
              {subtitle}
            </p>
          </div>

          <div className="bp-card p-6 sm:p-8">{children}</div>
        </div>
      </main>
    </div>
  );
}
