# Tiffin Frontend

React 18 + Vite + Tailwind CSS app for the Online Tiffin Service.

## Setup

```bash
cd frontend
npm install
npm run dev    # runs on http://localhost:5173
```

The dev server proxies `/api` and `/uploads` to the backend on
`http://localhost:5000`, so the backend must be running.

## Default credentials (seeded backend)

- **Admin:** `admin@tiffin.com` / `Admin@123` → `/admin`
- **Customer:** `riya@example.com` / `Customer@123`

## Build

# Backend
cd backend && cp .env.example .env && npm install
npm run migrate && npm run seed && npm run dev   # :5000

# stop server cntr + c

```bash
npm run build      # outputs dist/
npm run preview    # serve the build locally
```
