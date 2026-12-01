import { z } from "zod";

export const signupSchema = z.object({
    name:z.string().min(1),
    email:z.email(),
    password: z.string().min(1),
    role: z.enum(["attendee", "organizer"]).optional(),
});

export const loginSchema = z.object({
    email:z.email(),
    password: z.string().min(1),
});

export type SignUpPayload = z.infer<typeof signupSchema>
export type LogInPayload = z.infer<typeof loginSchema>