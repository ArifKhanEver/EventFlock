import { Pool } from "pg";
import { config } from "./env";

export const pool = new Pool({
    connectionString: config.connectionString,
});

export const initDb = async ()=>{
    try {
        await pool.query(`
            create table if not exists users(
            id serial primary key not null, 
            name varchar(255) not null,
            email varchar(255) unique not null,
            password varchar(255) not null,
            role varchar(20) not null check (role in ('attendee', 'organizer')) default 'attendee',
            created_at timestamp default clock_timestamp(),
            updated_at timestamp default clock_timestamp()
            ); 
        `);

        await pool.query(`
            create table if not exists events(
            id serial primary key not null, 
            title varchar(255) not null,
            description text not null,
            category varchar(255) not null,
            date timestamptz not null,
            location text not null,
            total_seats int not null check (total_seats > 0),
            available_seats int not null check (available_seats >= 0 and available_seats <= total_seats),
            price numeric(10,2) not null check (price >= 0),
            organizer_id int not null references users(id),
            created_at timestamp default clock_timestamp(),
            updated_at timestamp default clock_timestamp()
            ); 
        `);

        await pool.query(`
            create table if not exists bookings(
            id serial primary key not null, 
            event_id int not null references events(id) on delete cascade,
            attendee_id int not null references users(id),
            tickets_booked int not null check (tickets_booked > 0),
            total_price numeric(10, 2) not null,
            status varchar(35) not null check (status in ('confirmed', 'cancelled')) default 'confirmed',
            created_at timestamp default clock_timestamp(),
            updated_at timestamp default clock_timestamp()
            ); 
        `);
        console.log("Database initialized successfully");
    } catch (error) {
        console.error("Error initializing database:", error);
    }
};

