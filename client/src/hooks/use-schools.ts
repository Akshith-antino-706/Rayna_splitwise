import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query";
import { schoolsApi } from "@/api/schools";
import type {
  SchoolDTO,
  CreateSchoolRequest,
  UpdateSchoolRequest,
  PaginatedResponse,
  SimpleSchool,
} from "@/types/trippay";
import { ApiError } from "@/api/types";

export const schoolsKeys = {
  all: ["schools"] as const,
  lists: () => [...schoolsKeys.all, "list"] as const,
  list: (params: { page?: number; limit?: number; search?: string }) =>
    [...schoolsKeys.lists(), params] as const,
  details: () => [...schoolsKeys.all, "detail"] as const,
  detail: (id: string) => [...schoolsKeys.details(), id] as const,
  simple: () => [...schoolsKeys.all, "simple"] as const,
};

export function useSchoolsList(
  params: { page?: number; limit?: number; search?: string } = {},
  options?: Omit<
    UseQueryOptions<PaginatedResponse<SchoolDTO>, ApiError>,
    "queryKey" | "queryFn"
  >
) {
  return useQuery({
    queryKey: schoolsKeys.list(params),
    queryFn: () => schoolsApi.getSchools(params),
    ...options,
  });
}

export function useSchool(
  id: string,
  options?: Omit<UseQueryOptions<SchoolDTO, ApiError>, "queryKey" | "queryFn">
) {
  return useQuery({
    queryKey: schoolsKeys.detail(id),
    queryFn: () => schoolsApi.getSchool(id),
    enabled: !!id,
    ...options,
  });
}

export function useSchoolsSimple(
  options?: Omit<
    UseQueryOptions<SimpleSchool[], ApiError>,
    "queryKey" | "queryFn"
  >
) {
  return useQuery({
    queryKey: schoolsKeys.simple(),
    queryFn: () => schoolsApi.getSchoolsSimple(),
    ...options,
  });
}

export function useCreateSchool() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateSchoolRequest) => schoolsApi.createSchool(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: schoolsKeys.lists() });
      queryClient.invalidateQueries({ queryKey: schoolsKeys.simple() });
    },
  });
}

export function useUpdateSchool() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateSchoolRequest }) =>
      schoolsApi.updateSchool(id, data),
    onSuccess: (updatedSchool) => {
      queryClient.setQueryData(
        schoolsKeys.detail(updatedSchool.id),
        updatedSchool
      );
      queryClient.invalidateQueries({ queryKey: schoolsKeys.lists() });
      queryClient.invalidateQueries({ queryKey: schoolsKeys.simple() });
    },
  });
}

export function useDeleteSchool() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => schoolsApi.deleteSchool(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: schoolsKeys.lists() });
      queryClient.invalidateQueries({ queryKey: schoolsKeys.simple() });
    },
  });
}
