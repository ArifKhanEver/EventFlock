import { z } from "zod";

export const createEventSchema = z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    category: z.string().min(1),
    date: z.iso.datetime(),
    location: z.string().min(1),
    total_seats: z.number().int().positive(),
    price: z.number().min(0),
});

export const updateEventSchema = createEventSchema.partial().refine(data=> Object.keys(data).length > 0, {
    message: "At least one field is required",
});

export type CreateEventPayload = z.infer<typeof createEventSchema>;
export type updateEventPayload = z.infer<typeof updateEventSchema>