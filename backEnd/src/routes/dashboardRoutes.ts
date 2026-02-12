import { Router } from "express";
import {
    getDashboardStats,
    getRecentPayments,
    getUpcomingTrips,
} from "../controllers/DashboardController";

const router = Router();

router.get("/dashboard/stats", getDashboardStats);
router.get("/dashboard/recent-payments", getRecentPayments);
router.get("/dashboard/upcoming-trips", getUpcomingTrips);

export default router;
