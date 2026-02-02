import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query";
import { paymentsApi, remindersApi } from "@/api/payments";
import type {
  PaymentDTO,
  PaymentStatus,
  PaymentStats,
  CreateBulkPaymentsRequest,
  ReminderStats,
  SendRemindersRequest,
  PaginatedResponse,
} from "@/types/trippay";
import { ApiError } from "@/api/types";

export const paymentsKeys = {
  all: ["payments"] as const,
  lists: () => [...paymentsKeys.all, "list"] as const,
  list: (params: {
    page?: number;
    limit?: number;
    status?: PaymentStatus;
    tripId?: string;
    schoolId?: string;
  }) => [...paymentsKeys.lists(), params] as const,
  stats: () => [...paymentsKeys.all, "stats"] as const,
  recent: () => [...paymentsKeys.all, "recent"] as const,
};

export const remindersKeys = {
  all: ["reminders"] as const,
  pending: () => [...remindersKeys.all, "pending"] as const,
  stats: () => [...remindersKeys.all, "stats"] as const,
};

export function usePaymentsList(
  params: {
    page?: number;
    limit?: number;
    status?: PaymentStatus;
    tripId?: string;
    schoolId?: string;
  } = {},
  options?: Omit<
    UseQueryOptions<PaginatedResponse<PaymentDTO>, ApiError>,
    "queryKey" | "queryFn"
  >
) {
  return useQuery({
    queryKey: paymentsKeys.list(params),
    queryFn: () => paymentsApi.getPayments(params),
    ...options,
  });
}

export function usePaymentStats(
  options?: Omit<
    UseQueryOptions<PaymentStats, ApiError>,
    "queryKey" | "queryFn"
  >
) {
  return useQuery({
    queryKey: paymentsKeys.stats(),
    queryFn: () => paymentsApi.getPaymentStats(),
    ...options,
  });
}

export function useRecentPayments(
  limit = 10,
  options?: Omit<
    UseQueryOptions<PaymentDTO[], ApiError>,
    "queryKey" | "queryFn"
  >
) {
  return useQuery({
    queryKey: paymentsKeys.recent(),
    queryFn: () => paymentsApi.getRecentPayments(limit),
    ...options,
  });
}

export function useCreateBulkPayments() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateBulkPaymentsRequest) =>
      paymentsApi.createBulkPayments(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: paymentsKeys.lists() });
      queryClient.invalidateQueries({ queryKey: paymentsKeys.stats() });
      queryClient.invalidateQueries({ queryKey: paymentsKeys.recent() });
      queryClient.invalidateQueries({ queryKey: remindersKeys.pending() });
      queryClient.invalidateQueries({ queryKey: remindersKeys.stats() });
    },
  });
}

export function useSendPaymentLink() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (paymentId: string) => paymentsApi.sendPaymentLink(paymentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: paymentsKeys.lists() });
      queryClient.invalidateQueries({ queryKey: remindersKeys.pending() });
      queryClient.invalidateQueries({ queryKey: remindersKeys.stats() });
    },
  });
}

export function useUpdatePaymentStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      paymentId,
      status,
    }: {
      paymentId: string;
      status: PaymentStatus;
    }) => paymentsApi.updatePaymentStatus(paymentId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: paymentsKeys.lists() });
      queryClient.invalidateQueries({ queryKey: paymentsKeys.stats() });
      queryClient.invalidateQueries({ queryKey: remindersKeys.pending() });
      queryClient.invalidateQueries({ queryKey: remindersKeys.stats() });
    },
  });
}

// Reminders hooks
export function usePendingReminders(
  options?: Omit<
    UseQueryOptions<PaymentDTO[], ApiError>,
    "queryKey" | "queryFn"
  >
) {
  return useQuery({
    queryKey: remindersKeys.pending(),
    queryFn: () => remindersApi.getPendingForReminders(),
    ...options,
  });
}

export function useReminderStats(
  options?: Omit<
    UseQueryOptions<ReminderStats, ApiError>,
    "queryKey" | "queryFn"
  >
) {
  return useQuery({
    queryKey: remindersKeys.stats(),
    queryFn: () => remindersApi.getReminderStats(),
    ...options,
  });
}

export function useSendReminders() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: SendRemindersRequest) => remindersApi.sendReminders(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: paymentsKeys.lists() });
      queryClient.invalidateQueries({ queryKey: remindersKeys.pending() });
      queryClient.invalidateQueries({ queryKey: remindersKeys.stats() });
    },
  });
}
