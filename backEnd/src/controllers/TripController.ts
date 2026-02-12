import { Request, Response } from "express";
import { TripService } from "../services/TripService";
import { TripStatus } from "../entities/Trip";

const tripService = new TripService();

export const getTrips = async (req: Request, res: Response) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const search = req.query.search as string | undefined;
        const status = req.query.status as TripStatus | undefined;
        const result = await tripService.getAll(page, limit, search, status);
        res.json(result);
    } catch (error) {
        res.status(500).json({ message: "Error fetching trips", error });
    }
};

export const getTrip = async (req: Request, res: Response) => {
    try {
        const trip = await tripService.getOne(req.params.id);
        if (!trip) {
            return res.status(404).json({ message: "Trip not found" });
        }
        res.json(trip);
    } catch (error) {
        res.status(500).json({ message: "Error fetching trip", error });
    }
};

export const createTrip = async (req: Request, res: Response) => {
    try {
        console.log("Creating trip with data:", JSON.stringify(req.body, null, 2));
        const trip = await tripService.create(req.body);
        res.status(201).json(trip);
    } catch (error: any) {
        console.error("Error creating trip:", error);
        res.status(500).json({
            message: "Error creating trip",
            error: error?.message || String(error),
            details: error?.detail || error?.driverError?.detail
        });
    }
};

export const updateTrip = async (req: Request, res: Response) => {
    try {
        const trip = await tripService.update(req.params.id, req.body);
        if (!trip) {
            return res.status(404).json({ message: "Trip not found" });
        }
        res.json(trip);
    } catch (error) {
        res.status(500).json({ message: "Error updating trip", error });
    }
};

export const deleteTrip = async (req: Request, res: Response) => {
    try {
        const result = await tripService.delete(req.params.id);
        if (!result) {
            return res.status(404).json({ message: "Trip not found" });
        }
        res.json(result);
    } catch (error) {
        res.status(500).json({ message: "Error deleting trip", error });
    }
};

export const getUpcomingTrips = async (req: Request, res: Response) => {
    try {
        const limit = parseInt(req.query.limit as string) || 5;
        const trips = await tripService.getUpcoming(limit);
        res.json(trips);
    } catch (error) {
        res.status(500).json({ message: "Error fetching upcoming trips", error });
    }
};

export const getTripsSimple = async (req: Request, res: Response) => {
    try {
        const trips = await tripService.getAllSimple();
        res.json(trips);
    } catch (error) {
        res.status(500).json({ message: "Error fetching trips", error });
    }
};
