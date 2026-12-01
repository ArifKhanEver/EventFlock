import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import bcrypt from "bcrypt";
import { LogInPayload, SignUpPayload } from "./auth.validation";
import { config } from "../../config/env";
import jwt from "jsonwebtoken";

const signup = async (payload: SignUpPayload) => {
    const { name, email, password, role = "attendee" } = payload;

    const existingUser = await pool.query("SELECT * FROM users WHERE email = $1", [email]);

    
    if (existingUser.rows.length > 0) {
        throw new AppError("Email already exists", 409)
    }

    const hashPassword = await bcrypt.hash(password, 10)

    const result = await pool.query(`
    insert into users(name,email,password,role) values ($1,$2,$3,$4)
    returning *`, [name, email, hashPassword, role])

    delete result.rows[0].password;
    return result.rows[0];
}

const login = async (payload: LogInPayload) => {
    const { email, password } = payload;

    const user = await pool.query(`
        select * from users where email = $1`, [email]);

    if (user.rows.length <= 0) {
        throw new AppError("Invalid email or password", 401)
    }
    const isPasswordValid = await bcrypt.compare(password, user.rows[0].password)

    if (!isPasswordValid) {
        throw new AppError("Invalid email or password", 401)
    }

    const jwtPayload = {
        id: user.rows[0].id,
        role: user.rows[0].role
    }

    const token = jwt.sign(jwtPayload, config.jwtSecret, { expiresIn: config.jwtExpires })

    return {token, user:{id: user.rows[0].id, name: user.rows[0].name, email:user.rows[0].email, role:user.rows[0].role}}
}

export const authService = {
    signup,
    login
}