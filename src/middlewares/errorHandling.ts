import { NextFunction, Request, Response } from "express";
import { sendResponse } from "../utils/sendResponse";
import { AppError } from "../utils/AppError";

export const globalErrorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
    console.error(err.stack);

    const statusCode = err instanceof AppError ? err.statusCode : 500;
    const message = err instanceof AppError ? err.message: "Internal server error"

    sendResponse(res,{
        statusCode,
        success: false,
        message
    })

};