import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { dashboardApi } from "@/api/dashboard";
import type { DashboardStats, PaymentDTO, TripDTO } from "@/types/trippay";
import { ApiError } from "@/api/types";

export const dashboardKeys = {
  all: ["dashboard"] as const,
  stats: () => [...dashboardKeys.all, "stats"] as const,
  recentPayments: () => [...dashboardKeys.all, "recentPayments"] as const,
  upcomingTrips: () => [...dashboardKeys.all, "upcomingTrips"] as const,
};

export function useDashboardStats(
  options?: Omit<
    UseQueryOptions<DashboardStats, ApiError>,
    "queryKey" | "queryFn"
  >
) {
  return useQuery({
    queryKey: dashboardKeys.stats(),
    queryFn: () => dashboardApi.getStats(),
    ...options,
  });
}

export function useDashboardRecentPayments(
  limit = 10,
  options?: Omit<
    UseQueryOptions<PaymentDTO[], ApiError>,
    "queryKey" | "queryFn"
  >
) {
  return useQuery({
    queryKey: dashboardKeys.recentPayments(),
    queryFn: () => dashboardApi.getRecentPayments(limit),
    ...options,
  });
}

export function useDashboardUpcomingTrips(
  limit = 5,
  options?: Omit<UseQueryOptions<TripDTO[], ApiError>, "queryKey" | "queryFn">
) {
  return useQuery({
    queryKey: dashboardKeys.upcomingTrips(),
    queryFn: () => dashboardApi.getUpcomingTrips(limit),
    ...options,
  });
}
