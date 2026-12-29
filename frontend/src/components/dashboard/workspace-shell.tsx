"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  ChevronDown,
  ExternalLink,
  FileText,
  FolderKanban,
  Globe,
  LayoutGrid,
  Loader2,
  LogOut,
  Menu,
  PlusSquare,
  Search,
  X,
} from "lucide-react";
import { ThemeToggle } from "@/components/landing/theme-toggle";
import { DropdownMenu } from "@/components/ui/dropdown";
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
  return (nameOrHandle.trim().slice(0, 2) || "BP").toUpperCase();
}

function SidebarAccountMenu() {
  const { user, handleLogout, loggingOut } = useDashboard();
  const displayName = user.display_name || user.username;
  const initials = getInitials(displayName);

  return (
    <div className="min-w-0 flex-1">
      <DropdownMenu
        align="start"
        minWidth={224}
        ariaLabel={`Account menu for ${displayName}`}
        trigger={({ ref, id, open, onClick, onKeyDown, ...aria }) => (
          <button
            ref={ref}
            id={id}
            type="button"
            onClick={onClick}
            onKeyDown={onKeyDown}
            {...aria}
            className="bp-btn-secondary bp-btn-xs w-full min-w-0 justify-between px-2"
          >
            <span className="flex min-w-0 items-center gap-2">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--color-cta-solid)] text-[9.5px] font-bold text-white">
                {initials}
              </span>
              <span className="truncate text-[12.5px] font-semibold text-[var(--color-text-heading)]">
                {displayName}
              </span>
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)] transition-transform duration-200 ease-[var(--dropdown-ease)] ${
                open ? "rotate-180" : ""
              }`}
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </button>
        )}
        header={
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-[13px] font-semibold text-[var(--color-text-heading)]">
                {displayName}
              </p>
              <span className="shrink-0 rounded-full border border-[var(--dash-card-border)] bg-[var(--dash-pill-bg)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--color-text-secondary)]">
                Free
              </span>
            </div>
            <p className="mt-0.5 truncate text-[11.5px] text-[var(--color-text-muted)]">
              @{user.username}
            </p>
            {user.email && (
              <p className="mt-0.5 truncate text-[11px] text-[var(--color-text-muted)]">
                {user.email}
              </p>
            )}
          </div>
        }
        items={[
          {
            type: "link",
            id: "home",
            label: "Back to homepage",
            href: "/",
            icon: <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />,
          },
          { type: "separator", id: "sep-logout" },
          {
            id: "logout",
            label: loggingOut ? "Logging out…" : "Log out",
            disabled: loggingOut,
            icon: loggingOut ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
            ),
            onSelect: () => {
              handleLogout();
            },
          },
        ]}
      />
    </div>
  );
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
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Press "/" to focus the unified sidebar search input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA" &&
        document.activeElement?.tagName !== "SELECT"
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === "Escape" && mobileNavOpen) {
        setMobileNavOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileNavOpen]);

  const draftCount = portfolios.filter((p) => !p.is_published).length;
  const publishedCount = portfolios.filter((p) => p.is_published).length;

  const isTemplatesActive = pathname.startsWith("/dashboard/templates");
  const isBuildFromScratchActive = pathname.startsWith("/dashboard/new");
  const isAllPortfoliosActive = pathname === "/dashboard" && !filterParam;
  const isDraftsActive = pathname === "/dashboard" && filterParam === "drafts";
  const isPublishedActive =
    pathname === "/dashboard" && filterParam === "published";

  // Full-focus creation canvas for /dashboard/new (eliminates sidebar noise)
  if (isBuildFromScratchActive) {
    return (
      <div className="min-h-dvh bg-[var(--dash-canvas-bg)] text-[var(--color-text-primary)]">
        {children}
      </div>
    );
  }

  const navItemClass = (active: boolean) =>
    `flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-[13px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-cta-solid)] ${
      active
        ? "bg-[var(--dash-nav-active-bg)] font-semibold text-[var(--dash-nav-active-text)]"
        : "font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-heading)]"
    }`;

  const renderSidebarContent = (isMobileDrawer: boolean) => (
    <div className="bp-scroll flex h-full flex-col justify-between overflow-y-auto bg-[var(--dash-sidebar-bg)] text-[var(--color-text-primary)]">
      <div>
        {/* Figma UI3 Top Account Switcher + Theme Toggle */}
        <div className="flex items-center justify-between gap-1.5 px-3 pt-3 pb-2">
          <SidebarAccountMenu />
          <ThemeToggle className="bp-btn-secondary bp-btn-icon-sm shrink-0" />
          {isMobileDrawer && (
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close navigation"
              className="bp-btn-secondary bp-btn-icon-sm shrink-0"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Unified Global Search Bar */}
        <div className="px-3 py-1.5">
          <div className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[var(--color-text-muted)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape" && searchQuery) {
                  setSearchQuery("");
                }
              }}
              placeholder="Search"
              aria-label="Search portfolios and templates"
              className="h-8 w-full rounded-lg border border-[var(--dash-card-border)] bg-[var(--color-bg-surface)] pr-7 pl-8 text-[16px] text-[var(--color-text-heading)] outline-none transition-colors duration-150 placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-cta-solid)] focus:ring-2 focus:ring-[var(--ed-focus-ring)] lg:text-[12.5px]"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  searchInputRef.current?.focus();
                }}
                aria-label="Clear search"
                className="bp-btn-secondary absolute right-1 h-6 w-6 rounded-md p-0"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            ) : (
              <kbd
                aria-hidden="true"
                className="pointer-events-none absolute right-2 hidden rounded border border-[var(--dash-card-border)] bg-[var(--dash-pill-bg)] px-1 font-mono text-[10px] font-medium text-[var(--color-text-muted)] lg:inline"
              >
                /
              </kbd>
            )}
          </div>
        </div>

        {/* Core Views: My Portfolios, Drafts, Published */}
        <nav aria-label="Workspace" className="mt-2 space-y-0.5 px-2.5">
          <Link
            href="/dashboard"
            onClick={() => setMobileNavOpen(false)}
            aria-current={isAllPortfoliosActive ? "page" : undefined}
            className={navItemClass(isAllPortfoliosActive)}
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <FolderKanban
                className="h-3.5 w-3.5 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className="truncate">My Portfolios</span>
            </span>
            <span className="text-[11px] tabular-nums opacity-70">
              {portfolios.length}
            </span>
          </Link>

          <Link
            href="/dashboard?filter=drafts"
            onClick={() => setMobileNavOpen(false)}
            aria-current={isDraftsActive ? "page" : undefined}
            className={navItemClass(isDraftsActive)}
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <FileText
                className="h-3.5 w-3.5 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className="truncate">Drafts</span>
            </span>
            <span className="text-[11px] tabular-nums opacity-70">
              {draftCount}
            </span>
          </Link>

          <Link
            href="/dashboard?filter=published"
            onClick={() => setMobileNavOpen(false)}
            aria-current={isPublishedActive ? "page" : undefined}
            className={navItemClass(isPublishedActive)}
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <Globe
                className="h-3.5 w-3.5 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className="truncate">Published</span>
            </span>
            <span className="text-[11px] tabular-nums opacity-70">
              {publishedCount}
            </span>
          </Link>
        </nav>

        <hr
          aria-hidden="true"
          className="mx-3 my-3.5 border-[var(--color-border-hairline)]"
        />

        {/* Workspace & Templates */}
        <div className="px-2.5">
          <div className="mb-1.5 flex items-center justify-between gap-2 px-2.5">
            <span className="truncate text-[11px] font-semibold tracking-[0.02em] text-[var(--color-text-muted)]">
              {user.username}&apos;s workspace
            </span>
            <span className="shrink-0 rounded border border-[var(--dash-card-border)] bg-[var(--dash-pill-bg)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--color-text-secondary)]">
              Free
            </span>
          </div>

          <Link
            href="/dashboard/templates"
            onClick={() => setMobileNavOpen(false)}
            aria-current={isTemplatesActive ? "page" : undefined}
            className={navItemClass(isTemplatesActive)}
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <LayoutGrid
                className="h-3.5 w-3.5 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className="truncate">Templates</span>
            </span>
            <span className="text-[11px] tabular-nums opacity-70">1</span>
          </Link>

          <Link
            href="/dashboard/new"
            onClick={() => setMobileNavOpen(false)}
            aria-current={isBuildFromScratchActive ? "page" : undefined}
            className={`mt-0.5 ${navItemClass(isBuildFromScratchActive)}`}
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <PlusSquare
                className="h-3.5 w-3.5 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className="truncate">Build from scratch</span>
            </span>
          </Link>
        </div>
      </div>

      {/* Minimal Brand & Universal Log Out Footer */}
      <div className="mt-4 flex items-center justify-between border-t border-[var(--color-border-hairline)] px-3.5 py-3">
        <Link
          href="/"
          className="inline-flex items-baseline gap-0.5 rounded-sm font-[family-name:var(--font-wordmark)] text-[17px] font-extrabold tracking-[-0.03em] text-[var(--color-text-heading)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-cta-solid)]"
        >
          <span>bragpage</span>
          <span className="text-[var(--color-brand-accent)]">*</span>
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="bp-btn-secondary bp-btn-xs"
        >
          {loggingOut ? (
            <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
          ) : (
            <LogOut className="h-3 w-3 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          )}
          <span>Log out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-dvh bg-[var(--dash-canvas-bg)] text-[var(--color-text-primary)]">
      {/* Keyboard Skip Link */}
      <a
        href="#workspace-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2.5 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-[var(--color-cta-solid)] focus:px-3.5 focus:py-2 focus:text-[13px] focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to content
      </a>

      {/* Desktop Fixed Figma-style Left Sidebar (244px) */}
      <aside className="hidden w-[244px] shrink-0 border-r border-[var(--color-border-hairline)] lg:sticky lg:top-0 lg:block lg:h-dvh">
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Drawer Overlay (< 1024px) */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[264px] max-w-[82vw] border-r border-[var(--color-border-hairline)] shadow-2xl">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main Workspace Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Top Bar (< 1024px) */}
        <div className="sticky top-0 z-30 flex h-13 items-center justify-between border-b border-[var(--color-border-hairline)] bg-[var(--dash-canvas-bg)]/90 px-4 backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open workspace navigation"
            className="bp-btn-secondary bp-btn-icon-sm"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </button>
          <Link
            href="/dashboard"
            className="inline-flex items-baseline gap-0.5 font-[family-name:var(--font-wordmark)] text-[18px] font-extrabold tracking-[-0.03em] text-[var(--color-text-heading)]"
          >
            <span>bragpage</span>
            <span className="text-[var(--color-brand-accent)]">*</span>
          </Link>
          <ThemeToggle className="bp-btn-secondary bp-btn-icon-sm" />
        </div>

        <main id="workspace-main" className="flex-1">
          {children}
        </main>
      </div>

      {/* Global Native Modals */}
      <CreatePortfolioModal />
      <RenamePortfolioModal />
      <DeletePortfolioModal />
    </div>
  );
}
