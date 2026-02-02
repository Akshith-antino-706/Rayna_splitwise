// Zod validation schemas for bills and participants
import { z } from "zod";

export const paymentStatusSchema = z.enum(["PAID", "PENDING", "PARTIAL"]);

export const participantSchema = z
  .object({
    id: z.string().optional(),
    name: z
      .string()
      .min(2, "Name must be at least 2 characters")
      .max(100, "Name must be less than 100 characters"),
    email: z
      .string()
      .email("Invalid email address")
      .max(255, "Email must be less than 255 characters"),
    amount: z
      .number()
      .positive("Amount must be greater than 0")
      .max(999999999, "Amount is too large"),
    status: paymentStatusSchema.default("PENDING"),
    paidAmount: z.number().nullable().optional(),
    paymentLink: z.string().nullable().optional(),
  })
  .refine(
    (data) => {
      if (data.status === "PARTIAL") {
        if (data.paidAmount === null || data.paidAmount === undefined) {
          return false;
        }
        return data.paidAmount >= 0 && data.paidAmount < data.amount;
      }
      return true;
    },
    {
      message:
        "Paid amount is required for partial payments and must be between 0 and the total amount",
      path: ["paidAmount"],
    }
  );

export const billSchema = z.object({
  title: z
    .string()
    .min(2, "Title must be at least 2 characters")
    .max(200, "Title must be less than 200 characters"),
  description: z
    .string()
    .max(1000, "Description must be less than 1000 characters")
    .nullable()
    .optional(),
  participants: z
    .array(participantSchema)
    .min(1, "At least one participant is required"),
});

export type ParticipantFormData = z.infer<typeof participantSchema>;
export type BillFormData = z.infer<typeof billSchema>;

// Form-specific schema for participant row (before submission)
export const participantRowSchema = z.object({
  id: z.string().optional(),
  tempId: z.string().optional(), // For tracking unsaved participants
  name: z.string().min(2, "Name required"),
  email: z.string().email("Invalid email"),
  amount: z.number().positive("Amount must be > 0"),
  status: paymentStatusSchema.default("PENDING"),
  paidAmount: z.number().nullable().optional(),
  paymentLink: z.string().nullable().optional(),
});

export type ParticipantRowData = z.infer<typeof participantRowSchema>;
