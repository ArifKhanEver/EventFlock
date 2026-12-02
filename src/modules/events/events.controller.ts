import { NextFunction, Request, Response } from "express";
import { sendResponse } from "../../utils/sendResponse";
import { eventsService } from "./events.service";
import { createEventSchema, updateEventSchema } from "./events.validation";
import { AppError } from "../../utils/AppError";

const createEvent = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const validData = createEventSchema.safeParse(req.body)
        if (!validData.success) {
            return sendResponse(res, {
                statusCode: 400,
                success:false,
                message: "Validation Error",
                errors: validData.error.issues.map(issue => ({
                    field: issue.path.join("."),
                    message: issue.message
                }))
            })
        }
        const result = await eventsService.createEvent(req.user!.id, validData.data)

        sendResponse(res, {
            statusCode: 201,
            success: true,
            message: "Event created successfully",
            data: result.rows[0]
        })

    } catch (error) {
        next(error)
    }
}

const fetchEvents = async (req: Request, res: Response, next: NextFunction) => {
    try {
       const search = typeof req.query.search === "string"? req.query.search : undefined;
        const result = await eventsService.fetchEvent(search);

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Events retrieved successfully",
            data: result.rows
        })

    } catch (error) {
        next(error)
    }
}

const fetchSingleEvent = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = Number(req.params.id)
        if(!Number.isInteger(id) || id <= 0 || id > 2147483647){
            throw new AppError("Invalid Event id", 400)
        }

        const result = await eventsService.fetchSingleEvent(id);

        if(result.rows.length === 0){
            throw new AppError("Event Not Found", 404)
        }
        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Event retrieved successfully",
            data: result.rows[0]
        })

    } catch (error) {
        next(error)
    }
}

const updateEvent = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = Number(req.params.id)
        if(!Number.isInteger(id) || id <= 0 || id > 2147483647){
            throw new AppError("Invalid Event id", 400)
        }

        const validData = updateEventSchema.safeParse(req.body)
        if (!validData.success) {
            return sendResponse(res, {
                statusCode: 400,
                success:false,
                message: "Validation Error",
                errors: validData.error.issues.map(issue => ({
                    field: issue.path.join("."),
                    message: issue.message
                }))
            })
        }

        const result = await eventsService.updateEvent(id, req.user!.id, validData.data);

        if(result.rows.length === 0){
            throw new AppError("Event Not Found", 404)
        }
        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Event updated successfully",
            data: result.rows[0]
        })

    } catch (error) {
        next(error)
    }
}

const deleteEvent = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = Number(req.params.id)
        if(!Number.isInteger(id) || id <= 0 || id > 2147483647){
            throw new AppError("Invalid Event id", 400)
        }

        const result = await eventsService.deleteEvent(id, req.user!.id);

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Event deleted successfully",
            data: null
        })

    } catch (error) {
        next(error)
    }
}



export const eventsController = {
    createEvent,
    fetchEvents,
    fetchSingleEvent,
    updateEvent,
    deleteEvent
}