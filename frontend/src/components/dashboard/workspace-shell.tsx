"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Check,
  Copy,
  FileText,
  FolderKanban,
  Globe,
  LayoutGrid,
  LogOut,
  Menu,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { useDashboard } from "./dashboard-provider";
import {
  CreatePortfolioModal,
  DeletePortfolioModal,
  RenamePortfolioModal,
} from "./portfolio-modals";

function getInitials(nameOrHandle: string): string {
  const parts = nameOrHandle.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return nameOrHandle.slice(0, 2).toUpperCase();
}

export function WorkspaceShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const filterParam = searchParams.get("filter");

  const {
    user,
    portfolios,
    searchQuery,
    setSearchQuery,
    handleLogout,
    loggingOut,
  } = useDashboard();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Press "/" to focus workspace search (Figma-style shortcut)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const displayName = user.display_name || user.username;
  const initials = getInitials(displayName);
  const draftCount = portfolios.filter((p) => !p.is_published).length;
  const publishedCount = portfolios.filter((p) => p.is_published).length;

  const isTemplatesActive = pathname.startsWith("/dashboard/templates");
  const isAllPortfoliosActive =
    pathname === "/dashboard" && !filterParam;
  const isDraftsActive =
    pathname === "/dashboard" && filterParam === "drafts";
  const isPublishedActive =
    pathname === "/dashboard" && filterParam === "published";

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(`https://bragpage.dev/${user.username}`);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[var(--dash-sidebar-bg)] text-[var(--color-text-primary)]">
      <div>
        {/* User & Brand Top Bar (Figma-style workspace header) */}
        <div className="flex items-center justify-between gap-2 px-3.5 pt-3.5 pb-2.5">
          <Link
            href="/dashboard"
            className="flex min-w-0 items-center gap-2.5 rounded-lg px-1.5 py-1 transition-colors hover:bg-[var(--color-hover-ghost)]"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--color-cta-solid)] text-[11.5px] font-bold text-white shadow-xs">
              {initials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[13.5px] font-semibold leading-[1.2] text-[var(--color-text-heading)]">
                {displayName}
              </p>
              <p className="truncate text-[11.5px] leading-[1.2] text-[var(--color-text-muted)]">
                @{user.username}
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-hover-ghost)] lg:hidden"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Recessed Search Input */}
        <div className="px-3.5 py-2">
          <div className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[var(--color-text-muted)]"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search"
              aria-label="Search portfolios and templates"
              className="h-8 w-full rounded-lg border border-[var(--dash-card-border)] bg-[var(--dash-pill-bg)] pr-7 pl-8 text-[13px] text-[var(--color-text-heading)] outline-none placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-cta-solid)] focus:bg-[var(--color-bg-surface)]"
            />
            {!searchQuery && (
              <kbd
                aria-hidden="true"
                className="pointer-events-none absolute right-2 rounded border border-[var(--dash-card-border)] px-1 text-[10px] font-medium text-[var(--color-text-muted)]"
              >
                /
              </kbd>
            )}
          </div>
        </div>

        {/* Primary Views: My Portfolios & Templates */}
        <nav aria-label="Workspace views" className="mt-1 space-y-0.5 px-2.5">
          <Link
            href="/dashboard"
            onClick={() => setMobileNavOpen(false)}
            aria-current={isAllPortfoliosActive ? "page" : undefined}
            className={`flex items-center justify-between rounded-lg px-2.5 py-2 text-[13.5px] font-medium transition-colors ${
              isAllPortfoliosActive
                ? "bg-[var(--dash-nav-active-bg)] text-[var(--dash-nav-active-text)]"
                : "text-[var(--color-text-secondary)] hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-heading)]"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <FolderKanban className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>My Portfolios</span>
            </span>
            <span className="text-[11.5px] tabular-nums opacity-75">
              {portfolios.length}
            </span>
          </Link>

          <Link
            href="/dashboard/templates"
            onClick={() => setMobileNavOpen(false)}
            aria-current={isTemplatesActive ? "page" : undefined}
            className={`flex items-center justify-between rounded-lg px-2.5 py-2 text-[13.5px] font-medium transition-colors ${
              isTemplatesActive
                ? "bg-[var(--dash-nav-active-bg)] text-[var(--dash-nav-active-text)]"
                : "text-[var(--color-text-secondary)] hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-heading)]"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <LayoutGrid className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Templates</span>
            </span>
            <span className="rounded-full bg-[var(--color-brand-tint)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--color-brand-accent-text)]">
              Gallery
            </span>
          </Link>
        </nav>

        <hr className="mx-3.5 my-3.5 border-[var(--color-border-hairline)]" />

        {/* Workspace Filters Section (like Figma's Team / Drafts / Folders) */}
        <div className="px-2.5">
          <div className="mb-1.5 flex items-center justify-between px-2.5">
            <span className="truncate text-[12px] font-semibold text-[var(--color-text-muted)]">
              {user.username}&apos;s space
            </span>
            <span className="rounded bg-[var(--dash-pill-bg)] px-1.5 py-0.5 text-[10.5px] font-semibold text-[var(--color-text-secondary)] ring-1 ring-[var(--dash-card-border)]">
              Free
            </span>
          </div>

          <div className="space-y-0.5">
            <Link
              href="/dashboard?filter=drafts"
              onClick={() => setMobileNavOpen(false)}
              aria-current={isDraftsActive ? "page" : undefined}
              className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-colors ${
                isDraftsActive
                  ? "bg-[var(--dash-nav-active-bg)] text-[var(--dash-nav-active-text)]"
                  : "text-[var(--color-text-secondary)] hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-heading)]"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <FileText className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>Drafts</span>
              </span>
              <span className="text-[11.5px] tabular-nums opacity-70">
                {draftCount}
              </span>
            </Link>

            <Link
              href="/dashboard?filter=published"
              onClick={() => setMobileNavOpen(false)}
              aria-current={isPublishedActive ? "page" : undefined}
              className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-colors ${
                isPublishedActive
                  ? "bg-[var(--dash-nav-active-bg)] text-[var(--dash-nav-active-text)]"
                  : "text-[var(--color-text-secondary)] hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-heading)]"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Globe className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>Published</span>
              </span>
              <span className="text-[11.5px] tabular-nums opacity-70">
                {publishedCount}
              </span>
            </Link>
          </div>
        </div>

        {/* Claimed Public Handle Card */}
        <div className="mx-3.5 mt-4 rounded-[10px] border border-[var(--dash-card-border)] bg-[var(--color-bg-surface)] p-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[var(--color-text-muted)]">
              Your link
            </span>
            <button
              type="button"
              onClick={handleCopyUrl}
              className="inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-[var(--color-cta-tint-text)] transition-colors hover:bg-[var(--color-cta-tint)]"
            >
              {copiedUrl ? (
                <>
                  <Check className="h-3 w-3" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
          <p className="mt-1 truncate font-mono text-[12px] font-medium text-[var(--color-text-heading)]">
            bragpage.dev/{user.username}
          </p>
        </div>
      </div>

      {/* Bottom Plan Card + Brand / Logout */}
      <div className="space-y-2.5 border-t border-[var(--color-border-hairline)] p-3.5">
        <div className="rounded-[10px] border border-[var(--dash-card-border)] bg-[var(--color-bg-surface)] p-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--color-text-heading)]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--color-brand-accent)]" aria-hidden="true" />
              <span>Free Workspace</span>
            </span>
            <span className="text-[11.5px] font-medium tabular-nums text-[var(--color-text-muted)]">
              {portfolios.length} {portfolios.length === 1 ? "site" : "sites"}
            </span>
          </div>
          <p className="mt-1 text-[11.5px] leading-[1.4] text-[var(--color-text-muted)]">
            Templates, builder &amp; GitHub code export coming up next.
          </p>
        </div>

        <div className="flex items-center justify-between px-1">
          <Link
            href="/"
            className="inline-flex items-baseline gap-0.5 font-[family-name:var(--font-wordmark)] text-[17px] font-extrabold tracking-[-0.03em] text-[var(--color-text-heading)]"
          >
            <span>bragpage</span>
            <span className="text-[var(--color-brand-accent)]">*</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-[12.5px] font-medium text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-heading)] disabled:opacity-50"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Log out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--dash-canvas-bg)] text-[var(--color-text-primary)]">
      {/* Desktop Fixed Left Sidebar (248px) */}
      <aside className="hidden w-[248px] shrink-0 border-r border-[var(--color-border-hairline)] lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[264px] max-w-[82vw] border-r border-[var(--color-border-hairline)] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top drawer trigger strip */}
        <div className="flex items-center justify-between border-b border-[var(--color-border-hairline)] px-4 py-2.5 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open workspace navigation"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--color-text-primary)] hover:bg-[var(--color-hover-ghost)]"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <Link
            href="/dashboard"
            className="inline-flex items-baseline gap-0.5 font-[family-name:var(--font-wordmark)] text-[19px] font-extrabold tracking-[-0.03em] text-[var(--color-text-heading)]"
          >
            <span>bragpage</span>
            <span className="text-[var(--color-brand-accent)]">*</span>
          </Link>
          <span className="w-9" aria-hidden="true" />
        </div>

        <main className="flex-1">{children}</main>
      </div>

      {/* Global Native Modals */}
      <CreatePortfolioModal />
      <RenamePortfolioModal />
      <DeletePortfolioModal />
    </div>
  );
}
