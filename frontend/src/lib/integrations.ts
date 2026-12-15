import { apiFetch } from "./api";
import type { ActivityDayCell } from "@/templates/vinit-developer";

export interface ActivityHeatmapPayload {
  username: string;
  profile_url: string;
  total_contributions: number;
  year_label: string;
  weeks: ActivityDayCell[][];
  fetched_at: string;
}

export const ACTIVITY_STALE_MS = 15 * 60 * 1000; // 15 minutes

function getLocalTodayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getUtcTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function getLastCellDate(weeks?: ActivityDayCell[][]): string | null {
  if (!weeks || weeks.length === 0) return null;
  for (let w = weeks.length - 1; w >= 0; w--) {
    const col = weeks[w];
    if (col && col.length > 0) {
      return col[col.length - 1].date;
    }
  }
  return null;
}

/**
 * Returns true if a stored heatmap snapshot should be refreshed automatically:
 * - Never synced or missing cells
 * - Older than maxAgeMs (default 15 min)
 * - Latest cell date is behind UTC today (stale day) or ahead of local today (legacy future-padded cells)
 */
export function isActivityStale(
  syncedAt?: string,
  weeks?: ActivityDayCell[][],
  maxAgeMs = ACTIVITY_STALE_MS
): boolean {
  if (!syncedAt || !weeks || weeks.length === 0) return true;

  const syncedMs = Date.parse(syncedAt);
  if (Number.isNaN(syncedMs)) return true;

  if (Date.now() - syncedMs >= maxAgeMs) return true;

  const todayUtc = getUtcTodayIso();
  const todayLocal = getLocalTodayIso();
  const minValidToday = todayUtc < todayLocal ? todayUtc : todayLocal;
  const maxValidToday = todayUtc > todayLocal ? todayUtc : todayLocal;

  const lastDate = getLastCellDate(weeks);
  if (!lastDate || lastDate < minValidToday || lastDate > maxValidToday) {
    return true;
  }

  return false;
}

export async function fetchGitHubHeatmap(
  profile: string,
  refresh = false
): Promise<ActivityHeatmapPayload> {
  const params = new URLSearchParams({ profile: profile.trim() });
  if (refresh) params.set("refresh", "true");
  return apiFetch<ActivityHeatmapPayload>(
    `/api/v1/integrations/github-heatmap?${params.toString()}`,
    { cache: "no-store" }
  );
}

export async function fetchLeetCodeHeatmap(
  profile: string,
  refresh = false
): Promise<ActivityHeatmapPayload> {
  const params = new URLSearchParams({ profile: profile.trim() });
  if (refresh) params.set("refresh", "true");
  return apiFetch<ActivityHeatmapPayload>(
    `/api/v1/integrations/leetcode-heatmap?${params.toString()}`,
    { cache: "no-store" }
  );
}
