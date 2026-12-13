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

export async function fetchGitHubHeatmap(
  profile: string,
  refresh = false
): Promise<ActivityHeatmapPayload> {
  const params = new URLSearchParams({ profile: profile.trim() });
  if (refresh) params.set("refresh", "true");
  return apiFetch<ActivityHeatmapPayload>(
    `/api/v1/integrations/github-heatmap?${params.toString()}`
  );
}

export async function fetchLeetCodeHeatmap(
  profile: string,
  refresh = false
): Promise<ActivityHeatmapPayload> {
  const params = new URLSearchParams({ profile: profile.trim() });
  if (refresh) params.set("refresh", "true");
  return apiFetch<ActivityHeatmapPayload>(
    `/api/v1/integrations/leetcode-heatmap?${params.toString()}`
  );
}
