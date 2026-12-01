import { NextFunction, Request, Response } from "express";
import { authService } from "./auth.service";
import { loginSchema, signupSchema } from "./auth.validation";
import { sendResponse } from "../../utils/sendResponse";

const signup = async (req: Request, res: Response, next: NextFunction) => {

    try {
        const validData = signupSchema.safeParse(req.body);

        if (!validData.success) {
            return sendResponse(res, {
                statusCode: 400,
                success: false,
                message: "Validation Error",
                errors: validData.error.issues.map(issue => ({
                    field: issue.path.join("."),
                    message: issue.message,
                }))
            })
        }

        const result = await authService.signup(validData.data);
        res.status(201).json({ success: true, message: "User registered successfully", data: result });
    } catch (error) {
        next(error)
    }
}

const login = async (req: Request, res: Response, next:NextFunction) => {
    try {
        const validData = loginSchema.safeParse(req.body)

        if (!validData.success) {
            return sendResponse(res, {
                statusCode: 400,
                success: false,
                message: "Validation Error",
                errors: validData.error.issues.map(issue => ({
                    field: issue.path.join("."),
                    message: issue.message,
                }))
            })
        }

        const result = await authService.login(validData.data)
        res.status(200).json({ success: true, message: "Login successful", data: result });

    } catch (error) {
        next(error)
    }


}

export const authController = {
    signup,
    login
}