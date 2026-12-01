import express, { Application, Request, Response } from "express";
import { globalErrorHandler } from "./middlewares/errorHandling";
export const app:Application = express();

app.use(express.json());

app.get("/", (req: Request, res:Response) => {
  res.json({ success: true, message: "Eventflock API is running" });
});

app.use(globalErrorHandler)