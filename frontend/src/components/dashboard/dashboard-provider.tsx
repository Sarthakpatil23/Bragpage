"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { AuthUser, fetchCurrentUser, logoutUser } from "@/lib/auth";
import {
  fetchGitHubHeatmap,
  fetchLeetCodeHeatmap,
  isActivityStale,
} from "@/lib/integrations";
import {
  CreatePortfolioPayload,
  PortfolioSummary,
  ThemeMode,
  createPortfolio,
  deletePortfolio,
  duplicatePortfolio,
  listPortfolios,
  updatePortfolio,
} from "@/lib/portfolios";
import {
  hydrateVinitFromDocument,
  serializeVinitToDocument,
} from "@/templates/vinit-developer";
import { isV2Document } from "@/types/portfolio";

export interface CreateModalDefaults {
  title?: string;
  theme_mode?: ThemeMode;
  accent_color?: string;
  theme_preset?: string;
}

interface DashboardContextValue {
  user: AuthUser;
  portfolios: PortfolioSummary[];
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  createModalOpen: boolean;
  createDefaults: CreateModalDefaults;
  openCreateModal: (defaults?: CreateModalDefaults) => void;
  closeCreateModal: () => void;
  renameTarget: PortfolioSummary | null;
  setRenameTarget: (portfolio: PortfolioSummary | null) => void;
  deleteTarget: PortfolioSummary | null;
  setDeleteTarget: (portfolio: PortfolioSummary | null) => void;
  handleCreatePortfolio: (
    payload: CreatePortfolioPayload
  ) => Promise<PortfolioSummary>;
  handleRenamePortfolio: (id: string, title: string) => Promise<void>;
  handleDuplicatePortfolio: (id: string) => Promise<void>;
  handleDeletePortfolio: (id: string) => Promise<void>;
  handleLogout: () => Promise<void>;
  loggingOut: boolean;
}

const DashboardContext = createContext<DashboardContextValue | null>(null);

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) {
    throw new Error("useDashboard must be used within DashboardProvider");
  }
  return ctx;
}

export function DashboardProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [portfolios, setPortfolios] = useState<PortfolioSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createDefaults, setCreateDefaults] = useState<CreateModalDefaults>({});
  const [renameTarget, setRenameTarget] = useState<PortfolioSummary | null>(
    null
  );
  const [deleteTarget, setDeleteTarget] = useState<PortfolioSummary | null>(
    null
  );

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const currentUser = await fetchCurrentUser();
        if (!active) return;
        if (!currentUser) {
          router.replace("/login");
          return;
        }
        setUser(currentUser);
        const items = await listPortfolios();
        if (!active) return;
        setPortfolios(items);
        setLoading(false);

        // Silently refresh any stale GitHub / LeetCode heatmaps so Dashboard previews stay up-to-date
        void (async () => {
          for (const item of items) {
            if (!active || !item.draft_content || isV2Document(item.draft_content)) {
              continue;
            }
            const hydrated = hydrateVinitFromDocument(
              item.draft_content,
              item.theme_mode
            );
            const ghUser = hydrated.activity.githubUsername?.trim();
            const lcUser = hydrated.activity.leetcodeUsername?.trim();
            const needGh =
              Boolean(ghUser) &&
              isActivityStale(
                hydrated.activity.githubSyncedAt,
                hydrated.activity.githubWeeks
              );
            const needLc =
              Boolean(lcUser) &&
              isActivityStale(
                hydrated.activity.leetcodeSyncedAt,
                hydrated.activity.leetcodeWeeks
              );
            if (!needGh && !needLc) continue;

            let updatedActivity = { ...hydrated.activity };
            let changed = false;

            if (needGh && ghUser) {
              try {
                const payload = await fetchGitHubHeatmap(ghUser, true);
                updatedActivity = {
                  ...updatedActivity,
                  githubUsername: payload.username,
                  githubUrl: payload.profile_url,
                  githubTotal: payload.total_contributions,
                  githubWeeks: payload.weeks,
                  githubSyncedAt: payload.fetched_at,
                  yearLabel: payload.year_label,
                };
                changed = true;
              } catch {
                // Keep saved snapshot on transient failure
              }
            }

            if (needLc && lcUser) {
              try {
                const payload = await fetchLeetCodeHeatmap(lcUser, true);
                updatedActivity = {
                  ...updatedActivity,
                  leetcodeUsername: payload.username,
                  leetcodeUrl: payload.profile_url,
                  leetcodeTotal: payload.total_contributions,
                  leetcodeWeeks: payload.weeks,
                  leetcodeSyncedAt: payload.fetched_at,
                  yearLabel: payload.year_label,
                };
                changed = true;
              } catch {
                // Keep saved snapshot on transient failure
              }
            }

            if (!changed || !active) continue;
            const nextDoc = serializeVinitToDocument(
              { ...hydrated, activity: updatedActivity },
              item.title,
              item.accent_color
            );
            setPortfolios((prev) =>
              prev.map((p) =>
                p.id === item.id ? { ...p, draft_content: nextDoc } : p
              )
            );
            try {
              await updatePortfolio(item.id, { draft_content: nextDoc });
            } catch {
              // Non-blocking background persistence
            }
          }
        })();
      } catch {
        if (active) {
          router.replace("/login");
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [router]);

  const openCreateModal = useCallback((defaults: CreateModalDefaults = {}) => {
    setCreateDefaults(defaults);
    setCreateModalOpen(true);
  }, []);

  const closeCreateModal = useCallback(() => {
    setCreateModalOpen(false);
  }, []);

  const handleCreatePortfolio = useCallback(
    async (payload: CreatePortfolioPayload) => {
      const created = await createPortfolio(payload);
      setPortfolios((prev) => [created, ...prev]);
      return created;
    },
    []
  );

  const handleRenamePortfolio = useCallback(
    async (id: string, title: string) => {
      const updated = await updatePortfolio(id, { title });
      setPortfolios((prev) => prev.map((p) => (p.id === id ? updated : p)));
    },
    []
  );

  const handleDuplicatePortfolio = useCallback(async (id: string) => {
    const copy = await duplicatePortfolio(id);
    setPortfolios((prev) => [copy, ...prev]);
  }, []);

  const handleDeletePortfolio = useCallback(async (id: string) => {
    await deletePortfolio(id);
    setPortfolios((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const handleLogout = useCallback(async () => {
    setLoggingOut(true);
    try {
      await logoutUser();
    } finally {
      router.replace("/login");
      router.refresh();
    }
  }, [router]);

  if (loading || !user) {
    return (
      <div
        role="status"
        aria-label="Loading workspace"
        className="flex min-h-dvh bg-[var(--dash-canvas-bg)]"
      >
        <span className="sr-only">Loading your workspace…</span>
        {/* Figma Sidebar Skeleton */}
        <aside className="hidden w-[244px] shrink-0 border-r border-[var(--color-border-hairline)] bg-[var(--dash-sidebar-bg)] p-3 lg:flex lg:flex-col lg:justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2 px-1 py-1">
              <div className="dash-skeleton-pulse h-6.5 w-6.5 rounded-full" />
              <div className="dash-skeleton-pulse h-4 w-28 rounded" />
            </div>
            <div className="dash-skeleton-pulse h-8 w-full rounded-lg" />
            <div className="space-y-1.5 pt-2">
              <div className="dash-skeleton-pulse h-8 w-full rounded-lg" />
              <div className="dash-skeleton-pulse h-8 w-full rounded-lg" />
              <div className="dash-skeleton-pulse h-8 w-full rounded-lg" />
            </div>
          </div>
          <div className="dash-skeleton-pulse h-5 w-20 rounded" />
        </aside>

        {/* Main File Browser Skeleton */}
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex h-14 items-center justify-between border-b border-[var(--color-border-hairline)] px-6">
            <div className="dash-skeleton-pulse h-5 w-24 rounded" />
            <div className="dash-skeleton-pulse h-8 w-32 rounded-lg" />
          </div>
          <div className="mx-auto w-full max-w-[1280px] flex-1 px-6 py-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex flex-col">
                  <div className="dash-skeleton-pulse aspect-[16/10] w-full rounded-[12px]" />
                  <div className="mt-2.5 flex items-center justify-between px-0.5">
                    <div className="dash-skeleton-pulse h-4 w-32 rounded" />
                    <div className="dash-skeleton-pulse h-7 w-7 rounded-lg" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <DashboardContext.Provider
      value={{
        user,
        portfolios,
        searchQuery,
        setSearchQuery,
        createModalOpen,
        createDefaults,
        openCreateModal,
        closeCreateModal,
        renameTarget,
        setRenameTarget,
        deleteTarget,
        setDeleteTarget,
        handleCreatePortfolio,
        handleRenamePortfolio,
        handleDuplicatePortfolio,
        handleDeletePortfolio,
        handleLogout,
        loggingOut,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
}
