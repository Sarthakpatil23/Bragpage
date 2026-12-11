"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowUpRight,
  Check,
  Copy,
  FilePlus2,
  Globe,
  LayoutGrid,
  List,
  MoreHorizontal,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { ThemeToggle } from "@/components/landing/theme-toggle";
import { PortfolioSummary } from "@/lib/portfolios";
import { useDashboard } from "./dashboard-provider";

type StatusFilter = "all" | "drafts" | "published";
type SortOption = "updated" | "name" | "created";
type ViewMode = "grid" | "list";

function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const minutes = Math.max(0, Math.floor(diffMs / 60000));
  if (minutes < 1) return "Edited just now";
  if (minutes < 60) return `Edited ${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Edited ${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `Edited ${days}d ago`;
  return `Edited ${new Date(isoDate).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  })}`;
}

function PortfolioThumbnail({ portfolio }: { portfolio: PortfolioSummary }) {
  const isDark = portfolio.theme_mode === "dark";
  const bg = isDark ? "#111115" : "#fafaf9";
  const surface = isDark ? "#1b1b22" : "#ffffff";
  const lineStrong = isDark ? "rgba(255,255,255,0.82)" : "rgba(17,17,20,0.84)";
  const lineMuted = isDark ? "rgba(255,255,255,0.22)" : "rgba(17,17,20,0.16)";
  const border = isDark ? "rgba(255,255,255,0.08)" : "rgba(17,17,20,0.08)";

  return (
    <div
      style={{ backgroundColor: bg }}
      className="relative aspect-[16/10] w-full overflow-hidden border-b border-[var(--dash-card-border)] p-4 select-none"
    >
      {/* Subtle radial accent glow */}
      <div
        aria-hidden="true"
        style={{
          background: `radial-gradient(circle at 80% 15%, ${portfolio.accent_color}30, transparent 60%)`,
        }}
        className="pointer-events-none absolute inset-0"
      />

      {/* Mini browser top strip */}
      <div className="relative flex items-center justify-between">
        <div className="flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-current opacity-20" />
          <span className="h-1.5 w-1.5 rounded-full bg-current opacity-20" />
          <span className="h-1.5 w-1.5 rounded-full bg-current opacity-20" />
        </div>
        <span
          style={{
            backgroundColor: surface,
            borderColor: border,
            color: lineStrong,
          }}
          className="max-w-[65%] truncate rounded-full border px-2 py-0.5 font-mono text-[9.5px] opacity-80"
        >
          bragpage.dev/{portfolio.slug}
        </span>
      </div>

      {/* Stylized portfolio canvas preview */}
      <div className="relative mt-4 space-y-2.5 px-1">
        <div
          style={{ backgroundColor: portfolio.accent_color }}
          className="h-1.5 w-10 rounded-full"
        />
        <p
          style={{ color: lineStrong }}
          className="truncate text-[14px] font-bold tracking-[-0.02em]"
        >
          {portfolio.title}
        </p>
        <div className="space-y-1.5">
          <div
            style={{ backgroundColor: lineMuted }}
            className="h-1.5 w-3/4 rounded-full"
          />
          <div
            style={{ backgroundColor: lineMuted }}
            className="h-1.5 w-1/2 rounded-full"
          />
        </div>

        {/* Mini project bento preview blocks */}
        <div className="grid grid-cols-3 gap-2 pt-2">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{ backgroundColor: surface, borderColor: border }}
              className="h-10 rounded-md border p-1.5"
            >
              <div
                style={{
                  backgroundColor:
                    i === 0 ? portfolio.accent_color : lineMuted,
                  opacity: i === 0 ? 0.75 : 0.7,
                }}
                className="h-1.5 w-6 rounded-full"
              />
              <div
                style={{ backgroundColor: lineMuted }}
                className="mt-2 h-1 w-full rounded-full opacity-50"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Status pill */}
      <div className="absolute right-2.5 bottom-2.5">
        {portfolio.is_published ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-400 ring-1 ring-emerald-500/30">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Live
          </span>
        ) : (
          <span
            style={{
              backgroundColor: surface,
              borderColor: border,
              color: lineStrong,
            }}
            className="inline-flex items-center rounded-full border px-2 py-0.5 text-[10.5px] font-medium opacity-80"
          >
            Draft
          </span>
        )}
      </div>
    </div>
  );
}

function CardActionsMenu({
  portfolio,
  onRename,
  onDuplicate,
  onDelete,
}: {
  portfolio: PortfolioSummary;
  onRename: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        `https://bragpage.dev/${portfolio.slug}`
      );
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
        setOpen(false);
      }, 900);
    } catch {
      setOpen(false);
    }
  };

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Actions for ${portfolio.title}`}
        className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-heading)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-cta-solid)]"
      >
        <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 bottom-full z-30 mb-1.5 w-44 rounded-[10px] border border-[var(--dash-card-border)] bg-[var(--color-bg-surface)] p-1 shadow-xl"
        >
          <Link
            href={`/editor/${portfolio.id}`}
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[13px] font-medium text-[var(--color-text-heading)] hover:bg-[var(--color-hover-ghost)]"
          >
            <ArrowUpRight className="h-3.5 w-3.5 text-[var(--color-cta-tint-text)]" aria-hidden="true" />
            <span>Open in canvas</span>
          </Link>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onRename();
            }}
            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[13px] text-[var(--color-text-primary)] hover:bg-[var(--color-hover-ghost)]"
          >
            <Pencil className="h-3.5 w-3.5 text-[var(--color-text-muted)]" aria-hidden="true" />
            <span>Rename</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onDuplicate();
            }}
            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[13px] text-[var(--color-text-primary)] hover:bg-[var(--color-hover-ghost)]"
          >
            <Copy className="h-3.5 w-3.5 text-[var(--color-text-muted)]" aria-hidden="true" />
            <span>Duplicate</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={handleCopy}
            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[13px] text-[var(--color-text-primary)] hover:bg-[var(--color-hover-ghost)]"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-[var(--color-success-text)]" aria-hidden="true" />
            ) : (
              <Globe className="h-3.5 w-3.5 text-[var(--color-text-muted)]" aria-hidden="true" />
            )}
            <span>{copied ? "Link copied!" : "Copy URL"}</span>
          </button>

          <hr className="my-1 border-[var(--color-border-hairline)]" />

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onDelete();
            }}
            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[13px] text-[var(--color-error-text)] hover:bg-[var(--color-error-tint)]"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Delete</span>
          </button>
        </div>
      )}
    </div>
  );
}

export function MyPortfoliosView() {
  const searchParams = useSearchParams();
  const routeFilter = searchParams.get("filter");

  const {
    portfolios,
    searchQuery,
    openCreateModal,
    setRenameTarget,
    setDeleteTarget,
    handleDuplicatePortfolio,
  } = useDashboard();

  const [localFilter, setLocalFilter] = useState<StatusFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("updated");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  const activeFilter: StatusFilter =
    routeFilter === "drafts" || routeFilter === "published"
      ? routeFilter
      : localFilter;

  const headingTitle =
    routeFilter === "drafts"
      ? "Drafts"
      : routeFilter === "published"
        ? "Published"
        : "My Portfolios";

  const filteredPortfolios = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = portfolios.filter((p) => {
      if (activeFilter === "drafts" && p.is_published) return false;
      if (activeFilter === "published" && !p.is_published) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "name") return a.title.localeCompare(b.title);
      if (sortBy === "created") {
        return (
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
      }
      return (
        new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
      );
    });
  }, [portfolios, activeFilter, searchQuery, sortBy]);

  return (
    <div className="flex min-h-full flex-col">
      {/* Top Action Header Bar (Figma Drafts inspired) */}
      <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border-hairline)] bg-[var(--dash-canvas-bg)]/90 px-6 py-3.5 backdrop-blur-md">
        <h1 className="text-[17px] font-bold tracking-[-0.015em] text-[var(--color-text-heading)]">
          {headingTitle}
        </h1>

        {/* Quick-Create Action Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => openCreateModal()}
            className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-[9px] border border-[var(--dash-pill-border)] bg-[var(--dash-pill-bg)] px-3 text-[13px] font-medium text-[var(--color-text-heading)] transition-colors hover:border-[var(--color-cta-solid)]/50 hover:bg-[var(--color-hover-ghost)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-cta-solid)]"
          >
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[var(--color-cta-solid)] text-white">
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span>New portfolio</span>
          </button>

          <Link
            href="/dashboard/templates"
            className="inline-flex h-9 items-center gap-2 rounded-[9px] border border-[var(--dash-pill-border)] bg-[var(--dash-pill-bg)] px-3 text-[13px] font-medium text-[var(--color-text-heading)] transition-colors hover:border-[var(--color-brand-accent)]/50 hover:bg-[var(--color-hover-ghost)]"
          >
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[var(--color-brand-accent)] text-white">
              <LayoutGrid className="h-3 w-3" aria-hidden="true" />
            </span>
            <span>From template</span>
          </Link>

          <ThemeToggle />
        </div>
      </header>

      {/* Main Content Container */}
      <div className="mx-auto w-full max-w-[1280px] flex-1 px-6 py-6">
        {/* Sub-Toolbar: Filters, Sort & Grid/List Toggle */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            {!routeFilter &&
              (["all", "drafts", "published"] as const).map((tab) => {
                const active = activeFilter === tab;
                const label =
                  tab === "all"
                    ? "All files"
                    : tab === "drafts"
                      ? "Drafts"
                      : "Published";
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setLocalFilter(tab)}
                    aria-pressed={active}
                    className={`h-8 cursor-pointer rounded-lg px-3 text-[12.5px] font-medium transition-colors ${
                      active
                        ? "bg-[var(--dash-pill-bg)] text-[var(--color-text-heading)] ring-1 ring-[var(--dash-card-border)]"
                        : "text-[var(--color-text-muted)] hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-primary)]"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            {routeFilter && (
              <span className="text-[13px] text-[var(--color-text-muted)]">
                Showing {filteredPortfolios.length}{" "}
                {filteredPortfolios.length === 1 ? "portfolio" : "portfolios"}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="portfolio-sort" className="visually-hidden">
              Sort portfolios
            </label>
            <select
              id="portfolio-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="h-8 cursor-pointer rounded-lg border border-[var(--dash-card-border)] bg-[var(--dash-pill-bg)] px-2.5 text-[12.5px] font-medium text-[var(--color-text-primary)] outline-none focus-visible:border-[var(--color-cta-solid)]"
            >
              <option value="updated">Last modified</option>
              <option value="created">Newest created</option>
              <option value="name">Alphabetical</option>
            </select>

            <div
              role="group"
              aria-label="View layout"
              className="inline-flex h-8 items-center rounded-lg border border-[var(--dash-card-border)] bg-[var(--dash-pill-bg)] p-0.5"
            >
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-label="Grid view"
                aria-pressed={viewMode === "grid"}
                className={`inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md transition-colors ${
                  viewMode === "grid"
                    ? "bg-[var(--color-bg-surface)] text-[var(--color-text-heading)] shadow-xs"
                    : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                aria-label="List view"
                aria-pressed={viewMode === "list"}
                className={`inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md transition-colors ${
                  viewMode === "list"
                    ? "bg-[var(--color-bg-surface)] text-[var(--color-text-heading)] shadow-xs"
                    : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                }`}
              >
                <List className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Empty State vs Portfolio Grid/List */}
        {filteredPortfolios.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-[14px] border border-dashed border-[var(--dash-card-border)] bg-[var(--color-bg-subtle)]/50 px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-cta-tint)] text-[var(--color-cta-tint-text)]">
              <FilePlus2 className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-[18px] font-bold text-[var(--color-text-heading)]">
              {portfolios.length === 0
                ? "Create your first Bragpage"
                : "No matching portfolios"}
            </h2>
            <p className="mt-1.5 max-w-[400px] text-[14px] leading-[1.5] text-[var(--color-text-secondary)]">
              {portfolios.length === 0
                ? "Start with a blank canvas right now or explore the Templates gallery for curated developer and designer layouts."
                : "Try clearing your search filter or switching tabs to see your other portfolios."}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => openCreateModal()}
                className="bp-btn-primary bp-btn-sm"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>New portfolio</span>
              </button>
              <Link
                href="/dashboard/templates"
                className="bp-btn-secondary bp-btn-sm"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Explore templates</span>
              </Link>
            </div>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredPortfolios.map((portfolio) => (
              <article
                key={portfolio.id}
                className="group overflow-hidden rounded-[12px] border border-[var(--dash-card-border)] bg-[var(--dash-card-bg)] transition-all duration-150 hover:border-[var(--color-cta-solid)]/45 hover:shadow-md"
              >
                <Link
                  href={`/editor/${portfolio.id}`}
                  className="block focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--color-cta-solid)]"
                >
                  <PortfolioThumbnail portfolio={portfolio} />
                </Link>

                <div className="flex items-center justify-between gap-2 px-3.5 py-3">
                  <Link
                    href={`/editor/${portfolio.id}`}
                    className="flex min-w-0 flex-1 items-center gap-2.5"
                  >
                    <span
                      style={{ backgroundColor: portfolio.accent_color }}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[11px] font-bold text-white shadow-xs"
                      aria-hidden="true"
                    >
                      {portfolio.title.slice(0, 1).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <h2 className="truncate text-[13.5px] font-semibold leading-[1.25] text-[var(--color-text-heading)]">
                        {portfolio.title}
                      </h2>
                      <p className="mt-0.5 truncate text-[12px] text-[var(--color-text-muted)]">
                        {formatRelativeTime(portfolio.updated_at)}
                      </p>
                    </div>
                  </Link>

                  <CardActionsMenu
                    portfolio={portfolio}
                    onRename={() => setRenameTarget(portfolio)}
                    onDuplicate={() => handleDuplicatePortfolio(portfolio.id)}
                    onDelete={() => setDeleteTarget(portfolio)}
                  />
                </div>
              </article>
            ))}

            {/* Quick "+" Card at the end of the grid */}
            <button
              type="button"
              onClick={() => openCreateModal()}
              className="flex min-h-[210px] cursor-pointer flex-col items-center justify-center gap-2 rounded-[12px] border border-dashed border-[var(--dash-card-border)] bg-transparent p-6 text-[var(--color-text-muted)] transition-colors hover:border-[var(--color-cta-solid)]/55 hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-heading)]"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--dash-pill-bg)]">
                <Plus className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-[13.5px] font-medium">New portfolio</span>
            </button>
          </div>
        ) : (
          /* List View (Figma list mode) */
          <div className="overflow-hidden rounded-[12px] border border-[var(--dash-card-border)] bg-[var(--dash-card-bg)]">
            <div className="divide-y divide-[var(--color-border-hairline)]">
              {filteredPortfolios.map((portfolio) => (
                <div
                  key={portfolio.id}
                  className="flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-[var(--color-hover-ghost)]"
                >
                  <Link
                    href={`/editor/${portfolio.id}`}
                    className="flex min-w-0 flex-1 items-center gap-3"
                  >
                    <span
                      style={{ backgroundColor: portfolio.accent_color }}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[12px] font-bold text-white"
                      aria-hidden="true"
                    >
                      {portfolio.title.slice(0, 1).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-semibold text-[var(--color-text-heading)]">
                        {portfolio.title}
                      </p>
                      <p className="truncate font-mono text-[12px] text-[var(--color-text-muted)]">
                        bragpage.dev/{portfolio.slug}
                      </p>
                    </div>
                  </Link>

                  <div className="flex shrink-0 items-center gap-4">
                    <span className="hidden text-[12.5px] text-[var(--color-text-muted)] sm:inline">
                      {formatRelativeTime(portfolio.updated_at)}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        portfolio.is_published
                          ? "bg-[var(--color-success-tint)] text-[var(--color-success-text)]"
                          : "bg-[var(--dash-pill-bg)] text-[var(--color-text-secondary)]"
                      }`}
                    >
                      {portfolio.is_published ? "Live" : "Draft"}
                    </span>
                    <CardActionsMenu
                      portfolio={portfolio}
                      onRename={() => setRenameTarget(portfolio)}
                      onDuplicate={() => handleDuplicatePortfolio(portfolio.id)}
                      onDelete={() => setDeleteTarget(portfolio)}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
