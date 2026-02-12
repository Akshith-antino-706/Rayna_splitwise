"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateBillSchema = exports.CreateBillSchema = void 0;
const zod_1 = require("zod");
exports.CreateBillSchema = zod_1.z.object({
    title: zod_1.z.string().min(1, "Title is required").max(100),
    description: zod_1.z.string().max(500).optional(),
    participants: zod_1.z
        .array(zod_1.z.object({
        name: zod_1.z.string().min(1, "Name is required"),
        email: zod_1.z.string().email("Invalid email"),
        amount: zod_1.z.number().positive("Amount must be positive"),
    }))
        .min(1, "At least one participant is required"),
});
exports.UpdateBillSchema = zod_1.z.object({
    title: zod_1.z.string().min(1).max(100).optional(),
    description: zod_1.z.string().max(500).optional(),
});
