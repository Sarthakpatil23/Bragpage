"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { AuthUser, fetchCurrentUser, logoutUser } from "@/lib/auth";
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
      <div className="flex min-h-screen items-center justify-center bg-[var(--dash-canvas-bg)] text-[var(--color-text-muted)]">
        <div className="flex items-center gap-2.5 text-[14px] font-medium">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          <span>Loading your workspace…</span>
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
