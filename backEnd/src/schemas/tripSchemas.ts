import { z } from "zod";

const EmiScheduleItemSchema = z.object({
    date: z.string().min(1, "Date is required"),
    amount: z.number().positive("Amount must be positive"),
});

export const CreateTripSchema = z.object({
    bookingId: z.string().max(100).optional().nullable(),
    name: z.string().min(1, "Trip name is required").max(200),
    destination: z.string().min(1, "Destination is required").max(300),
    description: z.string().max(1000).optional().nullable(),
    departureDate: z.string().min(1, "Departure date is required"),
    returnDate: z.string().min(1, "Return date is required"),
    costPerStudent: z.number().positive("Cost must be positive"),
    currency: z.string().default("USD"),
    emiEnabled: z.boolean().default(false),
    emiMonths: z.number().int().min(1).max(24).optional().nullable(),
    emiType: z.enum(["MONTHLY", "CUSTOM_DATEWISE"]).optional().nullable(),
    emiSchedule: z.array(EmiScheduleItemSchema).optional().nullable(),
});

export const UpdateTripSchema = z.object({
    bookingId: z.string().max(100).optional().nullable(),
    name: z.string().min(1).max(200).optional(),
    destination: z.string().min(1).max(300).optional(),
    description: z.string().max(1000).optional().nullable(),
    departureDate: z.string().optional(),
    returnDate: z.string().optional(),
    costPerStudent: z.number().positive().optional(),
    currency: z.string().optional(),
    emiEnabled: z.boolean().optional(),
    emiMonths: z.number().int().min(1).max(24).optional().nullable(),
    emiType: z.enum(["MONTHLY", "CUSTOM_DATEWISE"]).optional().nullable(),
    emiSchedule: z.array(EmiScheduleItemSchema).optional().nullable(),
    status: z.enum(["UPCOMING", "ONGOING", "COMPLETED", "CANCELLED"]).optional(),
});
