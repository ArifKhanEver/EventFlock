import { z } from "zod";

export const createBookingSchema = z.object({
    event_id: z.number().int().positive(),
    tickets_booked: z.number().int().positive(),
});

export type CreateBookingPayload = z.infer<typeof createBookingSchema>;
