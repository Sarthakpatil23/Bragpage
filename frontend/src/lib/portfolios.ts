import { apiFetch } from "@/lib/api";

export type ThemeMode = "light" | "dark";

export interface PortfolioSummary {
  id: string;
  slug: string;
  title: string;
  is_published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  theme_preset: string;
  theme_mode: ThemeMode;
  accent_color: string;
  section_count: number;
  draft_content?: Record<string, unknown>;
}

export interface PortfolioDetail extends PortfolioSummary {
  draft_content: Record<string, unknown>;
  published_content: Record<string, unknown> | null;
}

export interface CreatePortfolioPayload {
  title: string;
  slug?: string;
  theme_preset?: string;
  theme_mode?: ThemeMode;
  accent_color?: string;
  draft_content?: Record<string, unknown>;
}

export interface UpdatePortfolioPayload {
  title?: string;
  slug?: string;
  draft_content?: Record<string, unknown>;
}

export async function listPortfolios(): Promise<PortfolioSummary[]> {
  return apiFetch<PortfolioSummary[]>("/api/v1/portfolios", {
    method: "GET",
    cache: "no-store",
  });
}

export async function getPortfolio(id: string): Promise<PortfolioDetail> {
  return apiFetch<PortfolioDetail>(`/api/v1/portfolios/${id}`, {
    method: "GET",
    cache: "no-store",
  });
}

export async function createPortfolio(
  payload: CreatePortfolioPayload
): Promise<PortfolioSummary> {
  return apiFetch<PortfolioSummary>("/api/v1/portfolios", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updatePortfolio(
  id: string,
  payload: UpdatePortfolioPayload
): Promise<PortfolioSummary> {
  return apiFetch<PortfolioSummary>(`/api/v1/portfolios/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function duplicatePortfolio(
  id: string
): Promise<PortfolioSummary> {
  return apiFetch<PortfolioSummary>(`/api/v1/portfolios/${id}/duplicate`, {
    method: "POST",
  });
}

export async function deletePortfolio(id: string): Promise<void> {
  await apiFetch<void>(`/api/v1/portfolios/${id}`, {
    method: "DELETE",
  });
}
