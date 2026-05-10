# Tiffin — Online Tiffin Service Platform

A two-tier app for running a home-cooked meal delivery service.

- **`backend/`** — Node.js + Express + PostgreSQL (Knex / pg) REST API
- **`frontend/`** — React 18 + Vite + Tailwind CSS (customer site + admin panel)

---

## Running Locally

### Prerequisites

- [Node.js](https://nodejs.org) v18 or later
- npm v9 or later

> The backend defaults to **SQLite** in local development (no Postgres needed). `DATABASE_URL` is only required in production.

---

### 1. Clone the repo

```bash
git clone <your-repo-url>
cd Tiffin
```

---

### 2. Set up the Backend

```bash
cd backend

# Copy the example env file and edit it if needed
cp .env.example .env

# Install dependencies
npm install

# Create the database tables
npm run migrate

# Seed with default admin, sample customer and today's menus
npm run seed

# Start the dev server (hot-reload via nodemon)
npm run dev
```

Backend runs at: **http://localhost:5050**

Health check: **http://localhost:5050/api/health**

---

### 3. Set up the Frontend

Open a **second terminal**:

```bash
cd frontend

# Install dependencies
npm install

# Start the Vite dev server
npm run dev
```

Frontend runs at: **http://localhost:5173**

> Vite automatically proxies all `/api` and `/uploads` requests to `localhost:5050` — no extra configuration needed.

---

### Default Login Credentials

| Role | Email | Password |
|---|---|---|
| Admin | `admin@tiffin.com` | `Admin@123` |
| Customer | `riya@example.com` | `Customer@123` |

The admin panel lives at `/admin`. Logging in as admin redirects you there automatically.

---

### Useful Backend Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start dev server with nodemon (hot-reload) |
| `npm start` | Start production server |
| `npm run migrate` | Run pending database migrations |
| `npm run migrate:rollback` | Roll back the last migration |
| `npm run seed` | Seed the database with default data |
| `npm run db:reset` | Rollback + migrate + seed (full reset) |

---

### Environment Variables (backend/.env)

All variables are documented in `backend/.env.example`. Key ones for local dev:

| Variable | Default | Notes |
|---|---|---|
| `PORT` | `5050` | Backend port |
| `DB_FILE` | `./data/tiffin.sqlite` | SQLite path (local only) |
| `JWT_ACCESS_SECRET` | *(set this)* | Any random string |
| `JWT_REFRESH_SECRET` | *(set this)* | A different random string |
| `CLIENT_URL` | `http://localhost:5173` | Frontend origin for CORS |
| `UPLOAD_DIR` | `./uploads` | Where uploaded images are stored |
| `TWILIO_*` | *(optional)* | Leave blank — OTPs print to console |

---

## Tech Stack

| Layer | Tech |
|---|---|
| Backend runtime | Node.js + Express |
| Database (local) | SQLite via Knex.js + better-sqlite3 |
| Database (production) | PostgreSQL via Knex.js + pg |
| Auth | JWT access token + HttpOnly refresh cookie + bcrypt |
| File uploads | multer → local `backend/uploads/` (served at `/uploads/*`) |
| Cron | `node-cron` — booking-lock job |
| SMS | Twilio (logs to console if credentials are blank) |
| Frontend | React 18, Vite, Tailwind CSS |
| Routing | react-router-dom v6 |
| State | Zustand (auth, cart, settings) |
| HTTP client | axios with auto refresh-token interceptor |
| Charts | Recharts |
| Toasts | react-hot-toast |

---

## Project Structure

```
Tiffin/
├── backend/
│   ├── src/
│   │   ├── controllers/     # Route handlers
│   │   ├── routes/          # Express routers
│   │   ├── middleware/       # auth, errorHandler, upload
│   │   ├── jobs/            # bookingLock cron job
│   │   ├── db/
│   │   │   ├── knexfile.js  # DB config (auto-switches SQLite ↔ Postgres)
│   │   │   ├── migrations/
│   │   │   └── seeds/
│   │   ├── utils/
│   │   └── app.js
│   ├── uploads/             # Auto-created on first image upload
│   ├── data/                # Auto-created SQLite file (local dev)
│   ├── .env.example
│   ├── railway.json         # Railway deploy config
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── admin/
│   │   ├── components/
│   │   ├── store/           # Zustand stores
│   │   ├── api/             # axios client
│   │   └── App.jsx
│   ├── .env.example
│   ├── railway.json         # Railway deploy config
│   ├── vite.config.js
│   └── package.json
├── RAILWAY_DEPLOY.md        # Step-by-step Railway deployment guide
└── projectSetup.md          # Original project spec
```

---

## Features

- Daily menu builder with 5 categories: lunch, dinner, dessert, grocery, offer
- Customer ordering with quantity controls, cart, and live order tracking
- Automatic booking lock based on configurable open/close times (cron-driven)
- Admin dashboard with metrics, orders, customers, and reports
- OTP-based password reset (Twilio SMS, falls back to console in dev)
- CSV order export, menu image uploads, customer activate/disable
- Mobile-first responsive design throughout

---

## Deploying to Production

See [RAILWAY_DEPLOY.md](./RAILWAY_DEPLOY.md) for the full step-by-step Railway deployment guide.
