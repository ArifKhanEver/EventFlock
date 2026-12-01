import { Response } from "express";

type Tresponse<T> = {
    statusCode: number;
    success: boolean;
    message: string;
    data?: T;
    errors?: any;
}

export const sendResponse = <T>(res: Response, data: Tresponse<T>)=>{
    res.status(data.statusCode).json({ 
        success: data.success, 
        message: data.message,
        data:data.data,
        errors: data.errors
    })
}