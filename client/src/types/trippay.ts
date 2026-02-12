// TripPay DTOs aligned with backend

export type PaymentStatus = "PAID" | "PENDING" | "FAILED";
export type TripStatus = "UPCOMING" | "ONGOING" | "COMPLETED" | "CANCELLED";
export type EmiType = "MONTHLY" | "CUSTOM_DATEWISE";

export interface EmiScheduleItem {
  date: string;
  amount: number;
}

// School DTOs
export interface SchoolDTO {
  id: string;
  name: string;
  address: string;
  contactEmail: string;
  contactPhone: string;
  studentsCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSchoolRequest {
  name: string;
  address: string;
  contactEmail: string;
  contactPhone: string;
}

export interface UpdateSchoolRequest {
  name?: string;
  address?: string;
  contactEmail?: string;
  contactPhone?: string;
}

// Trip DTOs
export interface TripDTO {
  id: string;
  bookingId?: string;
  name: string;
  destination: string;
  description?: string | null;
  departureDate: string;
  returnDate: string;
  costPerStudent: number;
  currency: string;
  emiEnabled?: boolean;
  emiMonths?: number | null;
  emiType?: EmiType;
  emiSchedule?: EmiScheduleItem[] | null;
  status: TripStatus;
  paymentsCount?: number;
  totalCost?: number;
  collectedAmount?: number;
  pendingAmount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTripRequest {
  bookingId?: string | null;
  name: string;
  destination: string;
  description?: string | null;
  departureDate: string;
  returnDate: string;
  costPerStudent: number;
  currency?: string;
  emiEnabled?: boolean;
  emiMonths?: number | null;
  emiType?: EmiType | null;
  emiSchedule?: EmiScheduleItem[] | null;
}

export interface UpdateTripRequest {
  bookingId?: string;
  name?: string;
  destination?: string;
  description?: string | null;
  departureDate?: string;
  returnDate?: string;
  costPerStudent?: number;
  currency?: string;
  emiEnabled?: boolean;
  emiMonths?: number | null;
  emiType?: EmiType;
  emiSchedule?: EmiScheduleItem[] | null;
  status?: TripStatus;
}

// Student DTOs
export interface StudentDTO {
  id: string;
  name: string;
  email: string;
  schoolId: string;
  school?: SchoolDTO;
  createdAt: string;
  updatedAt: string;
}

export interface CreateStudentRequest {
  name: string;
  email: string;
  schoolId: string;
}

export interface UpdateStudentRequest {
  name?: string;
  email?: string;
  schoolId?: string;
}

export interface BulkImportStudentsRequest {
  schoolId: string;
  students: { name: string; email: string }[];
}

// Payment DTOs
export interface PaymentDTO {
  id: string;
  studentId: string;
  tripId: string;
  amount: number;
  status: PaymentStatus;
  paymentLink?: string | null;
  linkSentAt?: string | null;
  lastReminderAt?: string | null;
  paidAt?: string | null;
  student?: StudentDTO;
  trip?: TripDTO;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBulkPaymentsRequest {
  tripId: string;
  studentIds: string[];
}

export interface PaymentStats {
  total: number;
  pending: number;
  paid: number;
  failed: number;
  totalAmount: number;
  collectedAmount: number;
}

export interface SendPaymentLinkResponse {
  paymentLink: string;
  sentTo: string;
}

// Reminder DTOs
export interface ReminderStats {
  pending: number;
  linkNotSent: number;
  noReminderYet: number;
  urgent: number;
}

export interface SendRemindersRequest {
  paymentIds: string[];
}

export interface SendRemindersResponse {
  sent: number;
  recipients: string[];
}

// Dashboard DTOs
export interface DashboardStats {
  totalSchools: number;
  totalTrips: number;
  totalStudents: number;
  collectionRate: number;
  totalAmount: number;
  collectedAmount: number;
  pendingPayments: number;
  failedPayments: number;
  totalPayments: number;
}

// Common
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SimpleSchool {
  id: string;
  name: string;
}

export interface SimpleTrip {
  id: string;
  name: string;
  costPerStudent: number;
  currency: string;
}
