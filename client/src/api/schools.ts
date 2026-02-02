import { http } from "./http";
import type {
  SchoolDTO,
  CreateSchoolRequest,
  UpdateSchoolRequest,
  PaginatedResponse,
  SimpleSchool,
} from "@/types/trippay";

interface GetSchoolsParams {
  page?: number;
  limit?: number;
  search?: string;
}

export const schoolsApi = {
  getSchools: (params: GetSchoolsParams = {}) => {
    const { page = 1, limit = 10, search } = params;
    const queryParams = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });
    if (search) queryParams.set("search", search);
    return http.get<PaginatedResponse<SchoolDTO>>(
      `/api/schools?${queryParams}`
    );
  },

  getSchool: (id: string) => http.get<SchoolDTO>(`/api/schools/${id}`),

  getSchoolsSimple: () => http.get<SimpleSchool[]>("/api/schools/simple"),

  createSchool: (data: CreateSchoolRequest) =>
    http.post<SchoolDTO>("/api/schools", data),

  updateSchool: (id: string, data: UpdateSchoolRequest) =>
    http.put<SchoolDTO>(`/api/schools/${id}`, data),

  deleteSchool: (id: string) =>
    http.delete<{ success: boolean }>(`/api/schools/${id}`),
};
