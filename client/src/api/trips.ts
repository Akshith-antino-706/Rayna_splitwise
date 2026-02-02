import { http } from "./http";
import type {
  TripDTO,
  TripStatus,
  CreateTripRequest,
  UpdateTripRequest,
  PaginatedResponse,
  SimpleTrip,
} from "@/types/trippay";

interface GetTripsParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: TripStatus;
}

export const tripsApi = {
  getTrips: (params: GetTripsParams = {}) => {
    const { page = 1, limit = 10, search, status } = params;
    const queryParams = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });
    if (search) queryParams.set("search", search);
    if (status) queryParams.set("status", status);
    return http.get<PaginatedResponse<TripDTO>>(`/api/trips?${queryParams}`);
  },

  getTrip: (id: string) => http.get<TripDTO>(`/api/trips/${id}`),

  getTripsSimple: () => http.get<SimpleTrip[]>("/api/trips/simple"),

  getUpcomingTrips: (limit = 5) =>
    http.get<TripDTO[]>(`/api/trips/upcoming?limit=${limit}`),

  createTrip: (data: CreateTripRequest) =>
    http.post<TripDTO>("/api/trips", data),

  updateTrip: (id: string, data: UpdateTripRequest) =>
    http.put<TripDTO>(`/api/trips/${id}`, data),

  deleteTrip: (id: string) =>
    http.delete<{ success: boolean }>(`/api/trips/${id}`),
};
