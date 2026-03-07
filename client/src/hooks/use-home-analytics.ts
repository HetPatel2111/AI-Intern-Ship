import { useQuery } from "@tanstack/react-query";
import type { HomeAnalyticsResponse } from "@shared/routes";

export function useHomeAnalytics() {
  return useQuery<HomeAnalyticsResponse>({
    queryKey: ["/api/analytics/overview"],
    queryFn: async () => {
      const res = await fetch("/api/analytics/overview");
      if (!res.ok) {
        throw new Error("Failed to load analytics");
      }
      return res.json();
    },
    staleTime: 60_000,
  });
}
