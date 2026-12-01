import { Router } from "express";
import { authController } from "./auth.controller";
import auth from "../../middlewares/auth.middleware";

const route = Router();

route.post("/signup", authController.signup);
route.post("/login", authController.login);

export const authRouter = route;