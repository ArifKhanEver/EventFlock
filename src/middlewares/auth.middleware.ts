import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { config } from "../config/env";
import { pool } from "../config/db";
import { AppError } from "../utils/AppError";

const auth = async (req:Request, res: Response, next: NextFunction)=>{

    const authHeader = req.headers.authorization;
    if(!authHeader){
        throw new AppError("Authorization header missing", 401)
    }

    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7): authHeader;

    let decoded;
    
    try {
        decoded = jwt.verify(token, config.jwtSecret) as JwtPayload;
    }catch{
        throw new AppError("Invalid or expired token", 401);
    }

    const user = await pool.query(`select id, role from users where id = $1`, [decoded.id])

    if(user.rows.length === 0){
        throw new AppError("Invalid or expired token", 401)
    }

    req.user = {id:decoded.id, role:decoded.role};
    next();
}

export default auth;