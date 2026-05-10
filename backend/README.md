# Tiffin Backend

Node.js + Express + SQLite (via Knex + better-sqlite3) REST API for the Online Tiffin Service.

## Setup

```bash
cd backend
cp .env.example .env       # adjust values
npm install
npm run migrate            # create tables
npm run seed               # insert default admin + sample menu
npm run dev                # starts on http://localhost:5000
```

## Default credentials (after `npm run seed`)

- **Admin:** `admin@tiffin.com` / `Admin@123`
- **Customer:** `riya@example.com` / `Customer@123`

## Useful commands

| Command | Description |
| --- | --- |
| `npm run dev` | Run with nodemon |
| `npm start` | Run in production mode |
| `npm run migrate` | Apply pending migrations |
| `npm run migrate:rollback` | Roll back the most recent migration batch |
| `npm run seed` | Re-run seed (wipes & inserts demo data) |
| `npm run db:reset` | Rollback → migrate → seed |

## Twilio (optional)

Set `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER` in `.env`.
If left blank, OTPs and order SMS fall back to console logs (great for dev).

## API surface

- `POST /api/auth/register | login | refresh | logout | forgot-password | reset-password`
- `GET  /api/auth/me` · `PATCH /api/auth/me`
- `GET  /api/menus/today` · `GET /api/menus?date=YYYY-MM-DD`
- `POST /api/menus` (admin) · `PATCH /api/menus/items/:id` · `DELETE /api/menus/items/:id`
- `PATCH /api/menus/:id/publish`
- `POST /api/orders` · `GET /api/orders` · `GET /api/orders/:id`
- `PATCH /api/orders/:id/cancel` · `PATCH /api/orders/:id/status` (admin)
- `GET  /api/settings` (public) · `GET/PATCH /api/admin/settings` · `POST /api/admin/settings/logo`
- `GET  /api/admin/dashboard | orders | customers | reports`
- `POST /api/admin/uploads/image` (multipart, returns `{ url }`)

The booking-lock cron runs every minute; bookings are auto-locked outside the
configured booking window (set in admin Settings).
