import dotenv from "dotenv"
import { SignOptions } from "jsonwebtoken";
import path from "path"

dotenv.config({
    path: path.join(process.cwd(), ".env")
});

export const config = {
    port: Number(process.env.PORT),
    connectionString: process.env.DATABASE_URL as string,
    jwtSecret: process.env.JWT_SECRET as string,
    jwtExpires: process.env.JWT_EXPIRES_IN as NonNullable<SignOptions["expiresIn"]>
}