import { pool } from "../../config/db";
import { CreateEventPayload } from './events.validation';

const createEvent = async (userId: number, payload: CreateEventPayload) => {
    const { title, description, category, date, location, total_seats, price } = payload;
    const result = await pool.query(`
        insert into events (title, description, category, date, location, total_seats, available_seats, price, organizer_id) values ($1, $2, $3, $4, $5, $6, $6, $7, $8) returning *`, [title, description, category, date, location, total_seats, price, userId])
    return result;
}

const fetchEvent = async (search?: string) => {

    if (search) {
        const result = await pool.query(`
        select * from events where title ilike $1 or description ilike $1 order by created_at desc
        `, [`%${search}%`])
        return result;
    }

    const result = await pool.query(`
        select * from events order by created_at desc
        `)
    return result;
}

const fetchSingleEvent = async (id: number) => {


    const result = await pool.query(`
        select e.*, json_build_object('id',u.id, 'name', u.name, 'email',u.email) as organizer from events e join users u on u.id = e.organizer_id where e.id = $1
        `, [id])


    return result;
}

export const eventsService = {
    createEvent,
    fetchEvent,
    fetchSingleEvent
}