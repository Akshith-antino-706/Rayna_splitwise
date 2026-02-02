import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query";
import { studentsApi } from "@/api/students";
import type {
  StudentDTO,
  CreateStudentRequest,
  UpdateStudentRequest,
  BulkImportStudentsRequest,
  PaginatedResponse,
} from "@/types/trippay";
import { ApiError } from "@/api/types";

export const studentsKeys = {
  all: ["students"] as const,
  lists: () => [...studentsKeys.all, "list"] as const,
  list: (params: {
    page?: number;
    limit?: number;
    search?: string;
    schoolId?: string;
  }) => [...studentsKeys.lists(), params] as const,
  details: () => [...studentsKeys.all, "detail"] as const,
  detail: (id: string) => [...studentsKeys.details(), id] as const,
  forPayments: (schoolId?: string) =>
    [...studentsKeys.all, "forPayments", schoolId] as const,
};

export function useStudentsList(
  params: {
    page?: number;
    limit?: number;
    search?: string;
    schoolId?: string;
  } = {},
  options?: Omit<
    UseQueryOptions<PaginatedResponse<StudentDTO>, ApiError>,
    "queryKey" | "queryFn"
  >
) {
  return useQuery({
    queryKey: studentsKeys.list(params),
    queryFn: () => studentsApi.getStudents(params),
    ...options,
  });
}

export function useStudent(
  id: string,
  options?: Omit<UseQueryOptions<StudentDTO, ApiError>, "queryKey" | "queryFn">
) {
  return useQuery({
    queryKey: studentsKeys.detail(id),
    queryFn: () => studentsApi.getStudent(id),
    enabled: !!id,
    ...options,
  });
}

export function useStudentsForPayments(
  schoolId?: string,
  options?: Omit<
    UseQueryOptions<StudentDTO[], ApiError>,
    "queryKey" | "queryFn"
  >
) {
  return useQuery({
    queryKey: studentsKeys.forPayments(schoolId),
    queryFn: () => studentsApi.getStudentsForPayments(schoolId),
    ...options,
  });
}

export function useCreateStudent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateStudentRequest) => studentsApi.createStudent(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: studentsKeys.lists() });
      queryClient.invalidateQueries({ queryKey: studentsKeys.forPayments() });
    },
  });
}

export function useBulkCreateStudents() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: BulkImportStudentsRequest) =>
      studentsApi.bulkCreateStudents(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: studentsKeys.lists() });
      queryClient.invalidateQueries({ queryKey: studentsKeys.forPayments() });
    },
  });
}

export function useUpdateStudent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateStudentRequest }) =>
      studentsApi.updateStudent(id, data),
    onSuccess: (updatedStudent) => {
      queryClient.setQueryData(
        studentsKeys.detail(updatedStudent.id),
        updatedStudent
      );
      queryClient.invalidateQueries({ queryKey: studentsKeys.lists() });
      queryClient.invalidateQueries({ queryKey: studentsKeys.forPayments() });
    },
  });
}

export function useDeleteStudent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => studentsApi.deleteStudent(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: studentsKeys.lists() });
      queryClient.invalidateQueries({ queryKey: studentsKeys.forPayments() });
    },
  });
}
