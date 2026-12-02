# Eventflock API

Event and ticket booking backend built with Express, TypeScript and PostgreSQL.

- **Live URL:** `<add the deployed URL here>`
- **Interview video:** `<add the video link here>`

## Setup

```bash
npm install
npm run dev
```

Create a `.env` file in the project root:

```env
PORT=5000
DATABASE_URL=postgresql://user:password@host:5432/dbname
JWT_SECRET=your_secret
JWT_EXPIRES_IN=7d
```

Tables are created automatically when the server starts.

## Authentication

Send the token from login in the `Authorization` header, either `Bearer <token>` or just `<token>`.

## API endpoints

Base path: `/api/v1`

| Method | Path | Access |
| :-- | :-- | :-- |
| POST | `/auth/signup` | Public |
| POST | `/auth/login` | Public |
| POST | `/events` | Organizer |
| GET | `/events` (`?search=`) | Public |
| GET | `/events/:id` | Public |
| PATCH | `/events/:id` | Organizer (owner) |
| DELETE | `/events/:id` | Organizer (owner) |
| POST | `/bookings` | Logged in user |
| GET | `/bookings` | Logged in user |
| PATCH | `/bookings/:id/cancel` | Logged in user (owner) |

### Request bodies

**Sign up**

```json
{ "name": "Sarah Connor", "email": "sarah@eventhive.com", "password": "securePassword123", "role": "organizer" }
```

`role` is optional (default `attendee`).

**Log in**

```json
{ "email": "sarah@eventhive.com", "password": "securePassword123" }
```

**Create event** (all fields required). For update, send any of these fields.

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
```

**Book tickets**

```json
{ "event_id": 1, "tickets_booked": 2 }
```

## Response format

```json
{ "success": true, "message": "...", "data": {} }
```
  
```json
{ "success": false, "message": "Validation Error", "errors": [{ "field": "email", "message": "Invalid email address" }] }
```
