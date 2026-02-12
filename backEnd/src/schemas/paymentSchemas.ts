import { z } from "zod";

export const CreateBulkPaymentsSchema = z.object({
    tripId: z.string().uuid("Invalid trip ID"),
    studentIds: z
        .array(z.string().uuid("Invalid student ID"))
        .min(1, "At least one student is required"),
});

export const UpdatePaymentStatusSchema = z.object({
    status: z.enum(["PENDING", "PAID", "FAILED"]),
});

export const SendRemindersSchema = z.object({
    paymentIds: z
        .array(z.string().uuid("Invalid payment ID"))
        .min(1, "At least one payment is required"),
});
