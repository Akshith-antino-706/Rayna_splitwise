import { z } from "zod";

export const CreateStudentSchema = z.object({
    name: z.string().min(1, "Student name is required").max(200),
    email: z.string().email("Invalid email address"),
    schoolId: z.string().uuid("Invalid school ID"),
});

export const UpdateStudentSchema = z.object({
    name: z.string().min(1).max(200).optional(),
    email: z.string().email().optional(),
    schoolId: z.string().uuid().optional(),
});

export const BulkImportStudentsSchema = z.object({
    schoolId: z.string().uuid("Invalid school ID"),
    students: z
        .array(
            z.object({
                name: z.string().min(1, "Name is required"),
                email: z.string().email("Invalid email"),
            })
        )
        .min(1, "At least one student is required"),
});
