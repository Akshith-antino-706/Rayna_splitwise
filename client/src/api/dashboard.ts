import { http } from "./http";
import type { DashboardStats, PaymentDTO, TripDTO } from "@/types/trippay";

export const dashboardApi = {
  getStats: () => http.get<DashboardStats>("/api/dashboard/stats"),

  getRecentPayments: (limit = 10) =>
    http.get<PaymentDTO[]>(`/api/dashboard/recent-payments?limit=${limit}`),

  getUpcomingTrips: (limit = 5) =>
    http.get<TripDTO[]>(`/api/dashboard/upcoming-trips?limit=${limit}`),
};
