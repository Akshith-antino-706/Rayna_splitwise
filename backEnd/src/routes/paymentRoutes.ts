import { Router } from "express";
import {
    getPayments,
    getPaymentStats,
    createBulkPayments,
    sendPaymentLink,
    updatePaymentStatus,
    getRecentPayments,
    getPendingForReminders,
    getReminderStats,
    sendReminders,
} from "../controllers/PaymentController";
import { validate } from "../middleware/validateResource";
import { CreateBulkPaymentsSchema, UpdatePaymentStatusSchema, SendRemindersSchema } from "../schemas/paymentSchemas";

const router = Router();

router.get("/payments", getPayments);
router.get("/payments/stats", getPaymentStats);
router.get("/payments/recent", getRecentPayments);
router.post("/payments/bulk", validate(CreateBulkPaymentsSchema), createBulkPayments);
router.post("/payments/:id/send-link", sendPaymentLink);
router.put("/payments/:id/status", validate(UpdatePaymentStatusSchema), updatePaymentStatus);

// Reminders
router.get("/reminders/pending", getPendingForReminders);
router.get("/reminders/stats", getReminderStats);
router.post("/reminders/send", validate(SendRemindersSchema), sendReminders);

export default router;
