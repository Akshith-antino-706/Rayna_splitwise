import { Request, Response } from "express";
import { DashboardService } from "../services/DashboardService";

const dashboardService = new DashboardService();

export const getDashboardStats = async (req: Request, res: Response) => {
    try {
        const stats = await dashboardService.getStats();
        res.json(stats);
    } catch (error) {
        res.status(500).json({ message: "Error fetching dashboard stats", error });
    }
};

export const getRecentPayments = async (req: Request, res: Response) => {
    try {
        const limit = parseInt(req.query.limit as string) || 10;
        const payments = await dashboardService.getRecentPayments(limit);
        res.json(payments);
    } catch (error) {
        res.status(500).json({ message: "Error fetching recent payments", error });
    }
};

export const getUpcomingTrips = async (req: Request, res: Response) => {
    try {
        const limit = parseInt(req.query.limit as string) || 5;
        const trips = await dashboardService.getUpcomingTrips(limit);
        res.json(trips);
    } catch (error) {
        res.status(500).json({ message: "Error fetching upcoming trips", error });
    }
};
