import { Router } from "express";
import {
    getTrips,
    getTrip,
    createTrip,
    updateTrip,
    deleteTrip,
    getUpcomingTrips,
    getTripsSimple,
} from "../controllers/TripController";
import { validate } from "../middleware/validateResource";
import { CreateTripSchema, UpdateTripSchema } from "../schemas/tripSchemas";

const router = Router();

router.get("/trips", getTrips);
router.get("/trips/simple", getTripsSimple);
router.get("/trips/upcoming", getUpcomingTrips);
router.get("/trips/:id", getTrip);
router.post("/trips", validate(CreateTripSchema), createTrip);
router.put("/trips/:id", validate(UpdateTripSchema), updateTrip);
router.delete("/trips/:id", deleteTrip);

export default router;
