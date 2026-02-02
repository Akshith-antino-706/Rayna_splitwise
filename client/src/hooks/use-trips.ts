import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query";
import { tripsApi } from "@/api/trips";
import type {
  TripDTO,
  TripStatus,
  CreateTripRequest,
  UpdateTripRequest,
  PaginatedResponse,
  SimpleTrip,
} from "@/types/trippay";
import { ApiError } from "@/api/types";

export const tripsKeys = {
  all: ["trips"] as const,
  lists: () => [...tripsKeys.all, "list"] as const,
  list: (params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: TripStatus;
  }) => [...tripsKeys.lists(), params] as const,
  details: () => [...tripsKeys.all, "detail"] as const,
  detail: (id: string) => [...tripsKeys.details(), id] as const,
  simple: () => [...tripsKeys.all, "simple"] as const,
  upcoming: () => [...tripsKeys.all, "upcoming"] as const,
};

export function useTripsList(
  params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: TripStatus;
  } = {},
  options?: Omit<
    UseQueryOptions<PaginatedResponse<TripDTO>, ApiError>,
    "queryKey" | "queryFn"
  >
) {
  return useQuery({
    queryKey: tripsKeys.list(params),
    queryFn: () => tripsApi.getTrips(params),
    ...options,
  });
}

export function useTrip(
  id: string,
  options?: Omit<UseQueryOptions<TripDTO, ApiError>, "queryKey" | "queryFn">
) {
  return useQuery({
    queryKey: tripsKeys.detail(id),
    queryFn: () => tripsApi.getTrip(id),
    enabled: !!id,
    ...options,
  });
}

export function useTripsSimple(
  options?: Omit<UseQueryOptions<SimpleTrip[], ApiError>, "queryKey" | "queryFn">
) {
  return useQuery({
    queryKey: tripsKeys.simple(),
    queryFn: () => tripsApi.getTripsSimple(),
    ...options,
  });
}

export function useUpcomingTrips(
  limit = 5,
  options?: Omit<UseQueryOptions<TripDTO[], ApiError>, "queryKey" | "queryFn">
) {
  return useQuery({
    queryKey: tripsKeys.upcoming(),
    queryFn: () => tripsApi.getUpcomingTrips(limit),
    ...options,
  });
}

export function useCreateTrip() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateTripRequest) => tripsApi.createTrip(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tripsKeys.lists() });
      queryClient.invalidateQueries({ queryKey: tripsKeys.simple() });
      queryClient.invalidateQueries({ queryKey: tripsKeys.upcoming() });
    },
  });
}

export function useUpdateTrip() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTripRequest }) =>
      tripsApi.updateTrip(id, data),
    onSuccess: (updatedTrip) => {
      queryClient.setQueryData(tripsKeys.detail(updatedTrip.id), updatedTrip);
      queryClient.invalidateQueries({ queryKey: tripsKeys.lists() });
      queryClient.invalidateQueries({ queryKey: tripsKeys.simple() });
      queryClient.invalidateQueries({ queryKey: tripsKeys.upcoming() });
    },
  });
}

export function useDeleteTrip() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => tripsApi.deleteTrip(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tripsKeys.lists() });
      queryClient.invalidateQueries({ queryKey: tripsKeys.simple() });
      queryClient.invalidateQueries({ queryKey: tripsKeys.upcoming() });
    },
  });
}
