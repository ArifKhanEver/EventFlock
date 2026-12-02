import { Router } from "express";
import auth from "../../middlewares/auth.middleware";
import { bookingsController } from "./bookings.controller";

const route = Router();

route.post("/", auth, bookingsController.createBookings);
route.get("/", auth, bookingsController.getMyBookings);
route.patch("/:id/cancel", auth, bookingsController.cancelBooking);

export const bookingsRouter = route;
