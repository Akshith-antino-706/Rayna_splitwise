import { http } from "./http";
import type {
  PaymentDTO,
  PaymentStatus,
  PaymentStats,
  CreateBulkPaymentsRequest,
  SendPaymentLinkResponse,
  ReminderStats,
  SendRemindersRequest,
  SendRemindersResponse,
  PaginatedResponse,
} from "@/types/trippay";

interface GetPaymentsParams {
  page?: number;
  limit?: number;
  status?: PaymentStatus;
  tripId?: string;
  schoolId?: string;
}

export const paymentsApi = {
  getPayments: (params: GetPaymentsParams = {}) => {
    const { page = 1, limit = 10, status, tripId, schoolId } = params;
    const queryParams = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });
    if (status) queryParams.set("status", status);
    if (tripId) queryParams.set("tripId", tripId);
    if (schoolId) queryParams.set("schoolId", schoolId);
    return http.get<PaginatedResponse<PaymentDTO>>(
      `/api/payments?${queryParams}`
    );
  },

  getPaymentStats: () => http.get<PaymentStats>("/api/payments/stats"),

  getRecentPayments: (limit = 10) =>
    http.get<PaymentDTO[]>(`/api/payments/recent?limit=${limit}`),

  createBulkPayments: (data: CreateBulkPaymentsRequest) =>
    http.post<PaymentDTO[]>("/api/payments/bulk", data),

  sendPaymentLink: (paymentId: string) =>
    http.post<SendPaymentLinkResponse>(`/api/payments/${paymentId}/send-link`),

  updatePaymentStatus: (paymentId: string, status: PaymentStatus) =>
    http.put<PaymentDTO>(`/api/payments/${paymentId}/status`, { status }),
};

export const remindersApi = {
  getPendingForReminders: () =>
    http.get<PaymentDTO[]>("/api/reminders/pending"),

  getReminderStats: () => http.get<ReminderStats>("/api/reminders/stats"),

  sendReminders: (data: SendRemindersRequest) =>
    http.post<SendRemindersResponse>("/api/reminders/send", data),
};
