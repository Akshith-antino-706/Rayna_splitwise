import { Request, Response } from "express";
import { PaymentService } from "../services/PaymentService";
import { PaymentStatus } from "../entities/Payment";

const paymentService = new PaymentService();

export const getPayments = async (req: Request, res: Response) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const status = req.query.status as PaymentStatus | undefined;
        const tripId = req.query.tripId as string | undefined;
        const schoolId = req.query.schoolId as string | undefined;
        const result = await paymentService.getAll(page, limit, status, tripId, schoolId);
        res.json(result);
    } catch (error) {
        res.status(500).json({ message: "Error fetching payments", error });
    }
};

export const getPaymentStats = async (req: Request, res: Response) => {
    try {
        const stats = await paymentService.getStats();
        res.json(stats);
    } catch (error) {
        res.status(500).json({ message: "Error fetching payment stats", error });
    }
};

export const createBulkPayments = async (req: Request, res: Response) => {
    try {
        const payments = await paymentService.createBulk(req.body);
        if (!payments) {
            return res.status(400).json({ message: "Invalid trip or students" });
        }
        res.status(201).json(payments);
    } catch (error) {
        res.status(500).json({ message: "Error creating payments", error });
    }
};

export const sendPaymentLink = async (req: Request, res: Response) => {
    try {
        const result = await paymentService.sendPaymentLink(req.params.id);
        if (!result) {
            return res.status(404).json({ message: "Payment not found" });
        }
        res.json(result);
    } catch (error) {
        res.status(500).json({ message: "Error sending payment link", error });
    }
};

export const updatePaymentStatus = async (req: Request, res: Response) => {
    try {
        const payment = await paymentService.updateStatus(req.params.id, req.body.status);
        if (!payment) {
            return res.status(404).json({ message: "Payment not found" });
        }
        res.json(payment);
    } catch (error) {
        res.status(500).json({ message: "Error updating payment status", error });
    }
};

export const getRecentPayments = async (req: Request, res: Response) => {
    try {
        const limit = parseInt(req.query.limit as string) || 10;
        const payments = await paymentService.getRecentPayments(limit);
        res.json(payments);
    } catch (error) {
        res.status(500).json({ message: "Error fetching recent payments", error });
    }
};

export const getPendingForReminders = async (req: Request, res: Response) => {
    try {
        const payments = await paymentService.getPendingForReminders();
        res.json(payments);
    } catch (error) {
        res.status(500).json({ message: "Error fetching pending payments", error });
    }
};

export const getReminderStats = async (req: Request, res: Response) => {
    try {
        const stats = await paymentService.getReminderStats();
        res.json(stats);
    } catch (error) {
        res.status(500).json({ message: "Error fetching reminder stats", error });
    }
};

export const sendReminders = async (req: Request, res: Response) => {
    try {
        const result = await paymentService.sendReminders(req.body.paymentIds);
        res.json(result);
    } catch (error) {
        res.status(500).json({ message: "Error sending reminders", error });
    }
};
