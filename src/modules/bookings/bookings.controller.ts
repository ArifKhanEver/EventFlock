import { NextFunction, Request, Response } from "express";
import { sendResponse } from "../../utils/sendResponse";
import { bookingService } from "./bookings.service";
import { createBookingSchema } from "./bookings.validation";

const createBookings = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const validData = createBookingSchema.safeParse(req.body)
        if (!validData.success) {
            return sendResponse(res, {
                statusCode: 400,
                success: false,
                message: "Validation Error",
                errors: validData.error.issues.map(issue => ({
                    field: issue.path.join("."),
                    message: issue.message
                }))
            })
        }

        const result = await bookingService.createBooking(validData.data, req.user!.id)

        sendResponse(res, {
            statusCode: 201,
            success: true,
            message: "Tickets booked successfully",
            data: result
        })
    } catch (error) {
        next(error)
    }
}

const getMyBookings = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await bookingService.getMyBookings(req.user!.id)

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Bookings retrieved successfully",
            data: result
        })
    } catch (error) {
        next(error)
    }
}

export const bookingsController = {
    createBookings,
    getMyBookings
}