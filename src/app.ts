import express, { Application, Request, Response } from "express";
import { authRouter } from "./modules/auth/auth.router";
import { globalErrorHandler } from "./middlewares/errorHandling";
import { eventsRouter } from "./modules/events/events.router";
export const app:Application = express();

app.use(express.json());


app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventsRouter)

app.get("/", (req: Request, res:Response) => {
  res.json({ success: true, message: "Eventflock API is running" });
});

app.use(globalErrorHandler)