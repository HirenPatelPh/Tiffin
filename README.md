# Tiffin — Online Tiffin Service Platform

A two-tier app for running a home-cooked meal delivery service.

- **`backend/`** — Node.js + Express + SQLite (Knex / better-sqlite3) REST API
- **`frontend/`** — React 18 + Vite + Tailwind CSS (customer site + admin panel)

## Quick start

```bash
# 1) Backend
cd backend
cp .env.example .env
npm install
npm run migrate     # create tables
npm run seed        # admin user, sample customer, today's menu
npm run dev         # http://localhost:5000

# 2) Frontend (in another terminal)
cd frontend
npm install
npm run dev         # http://localhost:5173
```

## Default credentials

| Role | Email | Password |
|---|---|---|
| Admin | `admin@tiffin.com` | `Admin@123` |
| Customer | `riya@example.com` | `Customer@123` |

The admin panel lives at `/admin`. After logging in as the admin you'll be
redirected there automatically.

## Tech stack

| Layer | Tech |
|---|---|
| Backend runtime | Node.js + Express |
| Database | SQLite (Knex.js + better-sqlite3) |
| Auth | JWT (access + HttpOnly refresh) + bcrypt |
| File uploads | multer → local `backend/uploads/` (served at `/uploads/*`) |
| Cron | `node-cron` for the booking-lock job |
| SMS | Twilio (mocked to console if creds blank) |
| Frontend | React 18, Vite, Tailwind CSS |
| Routing | react-router-dom v6 |
| State | Zustand (auth, cart, settings) |
| HTTP | axios (with auto refresh-token interceptor) |
| Charts | Recharts |
| Toasts | react-hot-toast |

## Highlights

- Daily menu builder with 5 categories (lunch / dinner / dessert / grocery / offer)
- Customer ordering with quantity controls, cart, and order tracking
- Automatic booking lock based on configurable start/end times (cron-driven)
- Admin dashboard with metrics, orders, customers, reports, branded settings
- OTP-based password reset (delivered via Twilio SMS, falls back to console log)
- CSV order export, image upload, customer activate/disable
- Mobile-first responsive design throughout

## Project structure

```
Tiffin/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── jobs/
│   │   ├── db/ (knexfile, migrations, seeds)
│   │   ├── utils/
│   │   └── app.js
│   ├── uploads/   (auto-created on first upload)
│   ├── data/      (auto-created sqlite file)
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── admin/
│   │   ├── components/
│   │   ├── store/
│   │   ├── api/
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
└── projectSetup.md   (the original spec)
```

## Notes on the original spec

The spec had a few internal contradictions; the implementation chose:

- **SQLite** over MongoDB (Section 2 explicitly said SQLite).
- **Local folder** uploads over Cloudinary (Section 2 again).
- Razorpay payments and email/SMTP were dropped (no flow detailed in spec).
  Checkout is currently **Cash on Delivery**.
- Twilio SMS + OTP-based password reset are wired up but optional — leave the
  Twilio env vars blank during development and OTPs will print to the server
  console.
