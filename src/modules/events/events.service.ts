import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import { CreateEventPayload, updateEventPayload } from './events.validation';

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

const updateEvent = async (id: number, userId: number, payload: updateEventPayload) => {
    const eventResult = await pool.query(`
            select * from events where id = $1
         `, [id])
    if (eventResult.rows.length === 0) {
        throw new AppError("Event Not found", 404)
    }
    if (eventResult.rows[0].organizer_id !== userId) {
        throw new AppError("Forbidden", 403)
    }

    const soldResult = await pool.query(`
        select coalesce(sum(tickets_booked), 0) as sold from bookings where event_id = $1 and status = 'confirmed'`, [id]);
    const sold = Number(soldResult.rows[0].sold);

    let newAvailable: number | undefined;

    if (payload.total_seats !== undefined) {
        newAvailable = payload.total_seats - sold
        if (newAvailable < 0) {
            throw new AppError("Total seats cannot be lower than tickets already sold", 400)
        }
    }


    const fields: string[] = [];
    const values: unknown[] = [];

    for (const [key, value] of Object.entries(payload)) {
        values.push(value);
        fields.push(`${key} = $${values.length}`);
    }

    if (newAvailable !== undefined) {
        values.push(newAvailable);
        fields.push(`available_seats = $${values.length}`);
    }

    values.push(id);
    const result = await pool.query(
        `update events set ${fields.join(", ")}, updated_at = now()
     where id = $${values.length} returning *`,
        values
    );
    return result;

}

const deleteEvent = async (id: number, userId:number)=>{
    const eventResult = await pool.query(`select * from events where id = $1`,[id])

    if(eventResult.rows.length === 0){
        throw new AppError("Event Not Found", 404)
    }

    if(eventResult.rows[0].organizer_id !== userId){
        throw new AppError("Forbidden", 403)
    }

    const booked = await pool.query(`select 1 from bookings where event_id = $1 and status = 'confirmed' limit 1`, [id])

    if(booked.rows.length > 0){
        throw new AppError("Event has confirmed bookings and cannot be deleted", 400)
    }

    const result = await pool.query(`delete from events where id = $1`,[id])

    return result;
}


export const eventsService = {
    createEvent,
    fetchEvent,
    fetchSingleEvent,
    updateEvent,
    deleteEvent
}