import { http } from "./http";
import type {
  StudentDTO,
  CreateStudentRequest,
  UpdateStudentRequest,
  BulkImportStudentsRequest,
  PaginatedResponse,
} from "@/types/trippay";

interface GetStudentsParams {
  page?: number;
  limit?: number;
  search?: string;
  schoolId?: string;
}

export const studentsApi = {
  getStudents: (params: GetStudentsParams = {}) => {
    const { page = 1, limit = 10, search, schoolId } = params;
    const queryParams = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });
    if (search) queryParams.set("search", search);
    if (schoolId) queryParams.set("schoolId", schoolId);
    return http.get<PaginatedResponse<StudentDTO>>(
      `/api/students?${queryParams}`
    );
  },

  getStudent: (id: string) => http.get<StudentDTO>(`/api/students/${id}`),

  getStudentsForPayments: (schoolId?: string) => {
    const queryParams = new URLSearchParams();
    if (schoolId) queryParams.set("schoolId", schoolId);
    return http.get<StudentDTO[]>(
      `/api/students/for-payments?${queryParams}`
    );
  },

  createStudent: (data: CreateStudentRequest) =>
    http.post<StudentDTO>("/api/students", data),

  bulkCreateStudents: (data: BulkImportStudentsRequest) =>
    http.post<StudentDTO[]>("/api/students/bulk", data),

  updateStudent: (id: string, data: UpdateStudentRequest) =>
    http.put<StudentDTO>(`/api/students/${id}`, data),

  deleteStudent: (id: string) =>
    http.delete<{ success: boolean }>(`/api/students/${id}`),
};
