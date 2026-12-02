import { Router } from "express";
import auth from "../../middlewares/auth.middleware";
import { eventsController } from './events.controller';
import { authorization } from "../../middlewares/authorization.middleware";

const route = Router();

route.post("/",auth, authorization("organizer"), eventsController.createEvent);
route.get("/", eventsController.fetchEvents);
route.get("/:id", eventsController.fetchSingleEvent);
route.patch("/:id",auth, authorization("organizer"), eventsController.updateEvent);
route.delete("/:id",auth, authorization("organizer"), eventsController.deleteEvent);

export const eventsRouter = route;