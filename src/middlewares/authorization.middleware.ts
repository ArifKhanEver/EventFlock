import { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError";

export const authorization =(...roles:string[])=>{
    return(req: Request, res:Response, next:NextFunction)=>{
        if(!req.user || !roles.includes(req.user.role)){
            throw new AppError("Forbidden", 403)
        }
        next()
    }
}