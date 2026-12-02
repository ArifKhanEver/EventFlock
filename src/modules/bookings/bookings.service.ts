import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import { CreateBookingPayload } from "./bookings.validation";

const createBooking = async (payload: CreateBookingPayload, userId: number) => {
    const { event_id, tickets_booked } = payload

    const eventResult = await pool.query(`select * from events where id = $1`, [event_id])
    const event = eventResult.rows[0]

    if (!event) {
        throw new AppError("Event Not Found", 404)
    }
    if (event.organizer_id === userId) {
        throw new AppError("Forbidden, organizer cannot book a ticket for own event", 403)
    }
    if (new Date(event.date) < new Date()) {
        throw new AppError("Event has already passed", 400)
    }
    if (event.available_seats < tickets_booked) {
        throw new AppError("Insufficient available seats for this event", 400)
    }

    const totalPrice = Number((Number(event.price) * tickets_booked).toFixed(2))

    const client = await pool.connect()
    try {
        await client.query("BEGIN")

        const seatUpdate = await client.query(`
            update events set available_seats = available_seats - $1, updated_at = now()
            where id = $2 and available_seats >= $1`, [tickets_booked, event_id])

        if (seatUpdate.rowCount === 0) {
            throw new AppError("Insufficient available seats for this event", 400)
        }

        const result = await client.query(`
            insert into bookings (event_id, attendee_id, tickets_booked, total_price)
            values ($1, $2, $3, $4) returning *`, [event_id, userId, tickets_booked, totalPrice])

        await client.query("COMMIT")
        return result.rows[0]
    } catch (error) {
        await client.query("ROLLBACK")
        throw error
    } finally {
        client.release()
    }
}

const getMyBookings = async (userId: number) => {
    const result = await pool.query(`
        select b.id, b.tickets_booked, b.total_price, b.status, b.created_at,
        json_build_object('id', e.id, 'title', e.title, 'date', e.date, 'location', e.location) as event
        from bookings b join events e on e.id = b.event_id
        where b.attendee_id = $1
        order by b.created_at desc`, [userId])
    return result.rows
}

const cancelBooking = async (id: number, userId: number) => {
    const bookingResult = await pool.query(`
        select b.*, e.date as event_date from bookings b
        join events e on e.id = b.event_id where b.id = $1`, [id])
    const booking = bookingResult.rows[0]

    if (!booking) {
        throw new AppError("Booking Not Found", 404)
    }
    if (booking.attendee_id !== userId) {
        throw new AppError("Forbidden", 403)
    }
    if (booking.status === "cancelled") {
        throw new AppError("Booking is already cancelled", 409)
    }
    if (new Date(booking.event_date) < new Date()) {
        throw new AppError("Event has already started, booking cannot be cancelled", 400)
    }

    const client = await pool.connect()
    try {
        await client.query("BEGIN")

        const result = await client.query(`
            update bookings set status = 'cancelled', updated_at = now()
            where id = $1 and status = 'confirmed' returning *`, [id])

        if (result.rows.length === 0) {
            throw new AppError("Booking is already cancelled", 409)
        }

        await client.query(`
            update events set available_seats = available_seats + $1, updated_at = now()
            where id = $2`, [booking.tickets_booked, booking.event_id])

        await client.query("COMMIT")
        return result.rows[0]
    } catch (error) {
        await client.query("ROLLBACK")
        throw error
    } finally {
        client.release()
    }
}

export const bookingService = {
    createBooking,
    getMyBookings,
    cancelBooking
}
