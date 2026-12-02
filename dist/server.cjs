
      import { createRequire } from 'module';
      const require = createRequire(import.meta.url);
    
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/server.ts
var server_exports = {};
__export(server_exports, {
  default: () => server_default
});
module.exports = __toCommonJS(server_exports);

// src/app.ts
var import_express4 = __toESM(require("express"), 1);

// src/modules/auth/auth.router.ts
var import_express = require("express");

// src/config/db.ts
var import_pg = require("pg");

// src/config/env.ts
var import_dotenv = __toESM(require("dotenv"), 1);
var import_path = __toESM(require("path"), 1);
import_dotenv.default.config({
  path: import_path.default.join(process.cwd(), ".env")
});
var config = {
  port: Number(process.env.PORT),
  connectionString: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpires: process.env.JWT_EXPIRES_IN
};

// src/config/db.ts
var pool = new import_pg.Pool({
  connectionString: config.connectionString
});
var initDb = async () => {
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

// src/utils/AppError.ts
var AppError = class extends Error {
  statusCode;
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
};

// src/modules/auth/auth.service.ts
var import_bcrypt = __toESM(require("bcrypt"), 1);
var import_jsonwebtoken = __toESM(require("jsonwebtoken"), 1);
var signup = async (payload) => {
  const { name, email, password, role = "attendee" } = payload;
  const existingUser = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
  if (existingUser.rows.length > 0) {
    throw new AppError("Email already exists", 409);
  }
  const hashPassword = await import_bcrypt.default.hash(password, 10);
  const result = await pool.query(`
    insert into users(name,email,password,role) values ($1,$2,$3,$4)
    returning *`, [name, email, hashPassword, role]);
  delete result.rows[0].password;
  return result.rows[0];
};
var login = async (payload) => {
  const { email, password } = payload;
  const user = await pool.query(`
        select * from users where email = $1`, [email]);
  if (user.rows.length <= 0) {
    throw new AppError("Invalid email or password", 401);
  }
  const isPasswordValid = await import_bcrypt.default.compare(password, user.rows[0].password);
  if (!isPasswordValid) {
    throw new AppError("Invalid email or password", 401);
  }
  const jwtPayload = {
    id: user.rows[0].id,
    role: user.rows[0].role
  };
  const token = import_jsonwebtoken.default.sign(jwtPayload, config.jwtSecret, { expiresIn: config.jwtExpires });
  return { token, user: { id: user.rows[0].id, name: user.rows[0].name, email: user.rows[0].email, role: user.rows[0].role } };
};
var authService = {
  signup,
  login
};

// src/modules/auth/auth.validation.ts
var import_zod = require("zod");
var signupSchema = import_zod.z.object({
  name: import_zod.z.string().min(1),
  email: import_zod.z.email(),
  password: import_zod.z.string().min(1),
  role: import_zod.z.enum(["attendee", "organizer"]).optional()
});
var loginSchema = import_zod.z.object({
  email: import_zod.z.email(),
  password: import_zod.z.string().min(1)
});

// src/utils/sendResponse.ts
var sendResponse = (res, data) => {
  res.status(data.statusCode).json({
    success: data.success,
    message: data.message,
    data: data.data,
    errors: data.errors
  });
};

// src/modules/auth/auth.controller.ts
var signup2 = async (req, res, next) => {
  try {
    const validData = signupSchema.safeParse(req.body);
    if (!validData.success) {
      return sendResponse(res, {
        statusCode: 400,
        success: false,
        message: "Validation Error",
        errors: validData.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message
        }))
      });
    }
    const result = await authService.signup(validData.data);
    res.status(201).json({ success: true, message: "User registered successfully", data: result });
  } catch (error) {
    next(error);
  }
};
var login2 = async (req, res, next) => {
  try {
    const validData = loginSchema.safeParse(req.body);
    if (!validData.success) {
      return sendResponse(res, {
        statusCode: 400,
        success: false,
        message: "Validation Error",
        errors: validData.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message
        }))
      });
    }
    const result = await authService.login(validData.data);
    res.status(200).json({ success: true, message: "Login successful", data: result });
  } catch (error) {
    next(error);
  }
};
var authController = {
  signup: signup2,
  login: login2
};

// src/modules/auth/auth.router.ts
var route = (0, import_express.Router)();
route.post("/signup", authController.signup);
route.post("/login", authController.login);
var authRouter = route;

// src/middlewares/errorHandling.ts
var globalErrorHandler = (err, req, res, next) => {
  console.error(err.stack);
  const statusCode = err instanceof AppError ? err.statusCode : 500;
  const message = err instanceof AppError ? err.message : "Internal server error";
  sendResponse(res, {
    statusCode,
    success: false,
    message
  });
};

// src/modules/events/events.router.ts
var import_express2 = require("express");

// src/middlewares/auth.middleware.ts
var import_jsonwebtoken2 = __toESM(require("jsonwebtoken"), 1);
var auth = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    throw new AppError("Authorization header missing", 401);
  }
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : authHeader;
  let decoded;
  try {
    decoded = import_jsonwebtoken2.default.verify(token, config.jwtSecret);
  } catch {
    throw new AppError("Invalid or expired token", 401);
  }
  const user = await pool.query(`select id, role from users where id = $1`, [decoded.id]);
  if (user.rows.length === 0) {
    throw new AppError("Invalid or expired token", 401);
  }
  req.user = { id: decoded.id, role: decoded.role };
  next();
};
var auth_middleware_default = auth;

// src/modules/events/events.service.ts
var createEvent = async (userId, payload) => {
  const { title, description, category, date, location, total_seats, price } = payload;
  const result = await pool.query(`
        insert into events (title, description, category, date, location, total_seats, available_seats, price, organizer_id) values ($1, $2, $3, $4, $5, $6, $6, $7, $8) returning *`, [title, description, category, date, location, total_seats, price, userId]);
  return result;
};
var fetchEvent = async (search) => {
  if (search) {
    const result2 = await pool.query(`
        select * from events where title ilike $1 or description ilike $1 order by created_at desc
        `, [`%${search}%`]);
    return result2;
  }
  const result = await pool.query(`
        select * from events order by created_at desc
        `);
  return result;
};
var fetchSingleEvent = async (id) => {
  const result = await pool.query(`
        select e.*, json_build_object('id',u.id, 'name', u.name, 'email',u.email) as organizer from events e join users u on u.id = e.organizer_id where e.id = $1
        `, [id]);
  return result;
};
var updateEvent = async (id, userId, payload) => {
  const eventResult = await pool.query(`
            select * from events where id = $1
         `, [id]);
  if (eventResult.rows.length === 0) {
    throw new AppError("Event Not found", 404);
  }
  if (eventResult.rows[0].organizer_id !== userId) {
    throw new AppError("Forbidden", 403);
  }
  const soldResult = await pool.query(`
        select coalesce(sum(tickets_booked), 0) as sold from bookings where event_id = $1 and status = 'confirmed'`, [id]);
  const sold = Number(soldResult.rows[0].sold);
  let newAvailable;
  if (payload.total_seats !== void 0) {
    newAvailable = payload.total_seats - sold;
    if (newAvailable < 0) {
      throw new AppError("Total seats cannot be lower than tickets already sold", 400);
    }
  }
  const fields = [];
  const values = [];
  for (const [key, value] of Object.entries(payload)) {
    values.push(value);
    fields.push(`${key} = $${values.length}`);
  }
  if (newAvailable !== void 0) {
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
};
var deleteEvent = async (id, userId) => {
  const eventResult = await pool.query(`select * from events where id = $1`, [id]);
  if (eventResult.rows.length === 0) {
    throw new AppError("Event Not Found", 404);
  }
  if (eventResult.rows[0].organizer_id !== userId) {
    throw new AppError("Forbidden", 403);
  }
  const booked = await pool.query(`select 1 from bookings where event_id = $1 and status = 'confirmed' limit 1`, [id]);
  if (booked.rows.length > 0) {
    throw new AppError("Event has confirmed bookings and cannot be deleted", 400);
  }
  const result = await pool.query(`delete from events where id = $1`, [id]);
  return result;
};
var eventsService = {
  createEvent,
  fetchEvent,
  fetchSingleEvent,
  updateEvent,
  deleteEvent
};

// src/modules/events/events.validation.ts
var import_zod2 = require("zod");
var createEventSchema = import_zod2.z.object({
  title: import_zod2.z.string().min(1),
  description: import_zod2.z.string().min(1),
  category: import_zod2.z.string().min(1),
  date: import_zod2.z.iso.datetime(),
  location: import_zod2.z.string().min(1),
  total_seats: import_zod2.z.number().int().positive(),
  price: import_zod2.z.number().min(0)
});
var updateEventSchema = createEventSchema.partial().refine((data) => Object.keys(data).length > 0, {
  message: "At least one field is required"
});

// src/modules/events/events.controller.ts
var createEvent2 = async (req, res, next) => {
  try {
    const validData = createEventSchema.safeParse(req.body);
    if (!validData.success) {
      return sendResponse(res, {
        statusCode: 400,
        success: false,
        message: "Validation Error",
        errors: validData.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message
        }))
      });
    }
    const result = await eventsService.createEvent(req.user.id, validData.data);
    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Event created successfully",
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};
var fetchEvents = async (req, res, next) => {
  try {
    const search = typeof req.query.search === "string" ? req.query.search : void 0;
    const result = await eventsService.fetchEvent(search);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Events retrieved successfully",
      data: result.rows
    });
  } catch (error) {
    next(error);
  }
};
var fetchSingleEvent2 = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
      throw new AppError("Invalid Event id", 400);
    }
    const result = await eventsService.fetchSingleEvent(id);
    if (result.rows.length === 0) {
      throw new AppError("Event Not Found", 404);
    }
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event retrieved successfully",
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};
var updateEvent2 = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
      throw new AppError("Invalid Event id", 400);
    }
    const validData = updateEventSchema.safeParse(req.body);
    if (!validData.success) {
      return sendResponse(res, {
        statusCode: 400,
        success: false,
        message: "Validation Error",
        errors: validData.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message
        }))
      });
    }
    const result = await eventsService.updateEvent(id, req.user.id, validData.data);
    if (result.rows.length === 0) {
      throw new AppError("Event Not Found", 404);
    }
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event updated successfully",
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};
var deleteEvent2 = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
      throw new AppError("Invalid Event id", 400);
    }
    const result = await eventsService.deleteEvent(id, req.user.id);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event deleted successfully",
      data: null
    });
  } catch (error) {
    next(error);
  }
};
var eventsController = {
  createEvent: createEvent2,
  fetchEvents,
  fetchSingleEvent: fetchSingleEvent2,
  updateEvent: updateEvent2,
  deleteEvent: deleteEvent2
};

// src/middlewares/authorization.middleware.ts
var authorization = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new AppError("Forbidden", 403);
    }
    next();
  };
};

// src/modules/events/events.router.ts
var route2 = (0, import_express2.Router)();
route2.post("/", auth_middleware_default, authorization("organizer"), eventsController.createEvent);
route2.get("/", eventsController.fetchEvents);
route2.get("/:id", eventsController.fetchSingleEvent);
route2.patch("/:id", auth_middleware_default, authorization("organizer"), eventsController.updateEvent);
route2.delete("/:id", auth_middleware_default, authorization("organizer"), eventsController.deleteEvent);
var eventsRouter = route2;

// src/modules/bookings/bookings.router.ts
var import_express3 = require("express");

// src/modules/bookings/bookings.service.ts
var createBooking = async (payload, userId) => {
  const { event_id, tickets_booked } = payload;
  const eventResult = await pool.query(`select * from events where id = $1`, [event_id]);
  const event = eventResult.rows[0];
  if (!event) {
    throw new AppError("Event Not Found", 404);
  }
  if (event.organizer_id === userId) {
    throw new AppError("Forbidden, organizer cannot book a ticket for own event", 403);
  }
  if (new Date(event.date) < /* @__PURE__ */ new Date()) {
    throw new AppError("Event has already passed", 400);
  }
  if (event.available_seats < tickets_booked) {
    throw new AppError("Insufficient available seats for this event", 400);
  }
  const totalPrice = Number((Number(event.price) * tickets_booked).toFixed(2));
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const seatUpdate = await client.query(`
            update events set available_seats = available_seats - $1, updated_at = now()
            where id = $2 and available_seats >= $1`, [tickets_booked, event_id]);
    if (seatUpdate.rowCount === 0) {
      throw new AppError("Insufficient available seats for this event", 400);
    }
    const result = await client.query(`
            insert into bookings (event_id, attendee_id, tickets_booked, total_price)
            values ($1, $2, $3, $4) returning *`, [event_id, userId, tickets_booked, totalPrice]);
    await client.query("COMMIT");
    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
var getMyBookings = async (userId) => {
  const result = await pool.query(`
        select b.id, b.tickets_booked, b.total_price, b.status, b.created_at,
        json_build_object('id', e.id, 'title', e.title, 'date', e.date, 'location', e.location) as event
        from bookings b join events e on e.id = b.event_id
        where b.attendee_id = $1
        order by b.created_at desc`, [userId]);
  return result.rows;
};
var cancelBooking = async (id, userId) => {
  const bookingResult = await pool.query(`
        select b.*, e.date as event_date from bookings b
        join events e on e.id = b.event_id where b.id = $1`, [id]);
  const booking = bookingResult.rows[0];
  if (!booking) {
    throw new AppError("Booking Not Found", 404);
  }
  if (booking.attendee_id !== userId) {
    throw new AppError("Forbidden", 403);
  }
  if (booking.status === "cancelled") {
    throw new AppError("Booking is already cancelled", 409);
  }
  if (new Date(booking.event_date) < /* @__PURE__ */ new Date()) {
    throw new AppError("Event has already started, booking cannot be cancelled", 400);
  }
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await client.query(`
            update bookings set status = 'cancelled', updated_at = now()
            where id = $1 and status = 'confirmed' returning *`, [id]);
    if (result.rows.length === 0) {
      throw new AppError("Booking is already cancelled", 409);
    }
    await client.query(`
            update events set available_seats = available_seats + $1, updated_at = now()
            where id = $2`, [booking.tickets_booked, booking.event_id]);
    await client.query("COMMIT");
    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
var bookingService = {
  createBooking,
  getMyBookings,
  cancelBooking
};

// src/modules/bookings/bookings.validation.ts
var import_zod3 = require("zod");
var createBookingSchema = import_zod3.z.object({
  event_id: import_zod3.z.number().int().positive(),
  tickets_booked: import_zod3.z.number().int().positive()
});

// src/modules/bookings/bookings.controller.ts
var createBookings = async (req, res, next) => {
  try {
    const validData = createBookingSchema.safeParse(req.body);
    if (!validData.success) {
      return sendResponse(res, {
        statusCode: 400,
        success: false,
        message: "Validation Error",
        errors: validData.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message
        }))
      });
    }
    const result = await bookingService.createBooking(validData.data, req.user.id);
    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Tickets booked successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var getMyBookings2 = async (req, res, next) => {
  try {
    const result = await bookingService.getMyBookings(req.user.id);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Bookings retrieved successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var cancelBooking2 = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
      throw new AppError("Invalid Booking id", 400);
    }
    const result = await bookingService.cancelBooking(id, req.user.id);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Booking cancelled successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var bookingsController = {
  createBookings,
  getMyBookings: getMyBookings2,
  cancelBooking: cancelBooking2
};

// src/modules/bookings/bookings.router.ts
var route3 = (0, import_express3.Router)();
route3.post("/", auth_middleware_default, bookingsController.createBookings);
route3.get("/", auth_middleware_default, bookingsController.getMyBookings);
route3.patch("/:id/cancel", auth_middleware_default, bookingsController.cancelBooking);
var bookingsRouter = route3;

// src/app.ts
var app = (0, import_express4.default)();
app.use(import_express4.default.json());
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventsRouter);
app.use("/api/v1/bookings", bookingsRouter);
app.get("/", (req, res) => {
  res.json({ success: true, message: "Eventflock API is running" });
});
app.use(globalErrorHandler);

// src/server.ts
var port = config.port;
var main = async () => {
  await initDb();
  app.listen(port, () => {
    console.log(`Example app listening on port ${port}`);
  });
};
main();
var server_default = app;
//# sourceMappingURL=server.cjs.map