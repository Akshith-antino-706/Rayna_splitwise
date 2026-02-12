import { z } from "zod";

export const CreateSchoolSchema = z.object({
    name: z.string().min(1, "School name is required").max(200),
    address: z.string().min(1, "Address is required").max(500),
    contactEmail: z.string().email("Invalid email address"),
    contactPhone: z.string().min(1, "Contact phone is required").max(50),
});

export const UpdateSchoolSchema = z.object({
    name: z.string().min(1).max(200).optional(),
    address: z.string().min(1).max(500).optional(),
    contactEmail: z.string().email().optional(),
    contactPhone: z.string().min(1).max(50).optional(),
});
