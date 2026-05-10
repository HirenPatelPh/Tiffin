# Railway Deployment Guide — Tiffin Project

This guide walks you through deploying the Tiffin backend and frontend as two separate Railway services, with a PostgreSQL database and a Volume for uploaded images.

---

## Prerequisites

- A [Railway](https://railway.app) account
- Your project pushed to a GitHub repository
- Railway CLI (optional but helpful): `npm install -g @railway/cli`

---

## Step 1 — Create a New Railway Project

1. Go to [railway.app/new](https://railway.app/new)
2. Click **Deploy from GitHub repo** and connect your repository

---

## Step 2 — Add PostgreSQL

1. Inside your Railway project, click **+ New** → **Database** → **Add PostgreSQL**
2. Railway will provision a Postgres instance and auto-generate a `DATABASE_URL` variable
3. This variable will be automatically available to services you link it to

---

## Step 3 — Deploy the Backend Service

1. Click **+ New** → **GitHub Repo** → select your repo
2. Set the **Root Directory** to `backend`
3. Railway will detect Node.js and use `nixpacks.toml` automatically

### Backend Environment Variables (set in Railway dashboard → Variables tab)

| Variable | Value |
|---|---|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | *(link the Postgres service — Railway sets this automatically)* |
| `JWT_ACCESS_SECRET` | A strong random string (generate with `openssl rand -hex 32`) |
| `JWT_REFRESH_SECRET` | A different strong random string |
| `JWT_ACCESS_EXPIRES_IN` | `15m` |
| `JWT_REFRESH_EXPIRES_IN` | `7d` |
| `CLIENT_URL` | Your frontend Railway URL (fill in after frontend is deployed) |
| `UPLOAD_DIR` | `/uploads` |
| `MAX_UPLOAD_MB` | `5` |
| `TWILIO_ACCOUNT_SID` | *(optional)* |
| `TWILIO_AUTH_TOKEN` | *(optional)* |
| `TWILIO_PHONE_NUMBER` | *(optional)* |
| `ADMIN_EMAIL` | Your admin login email |
| `ADMIN_PASSWORD` | Your admin password |
| `ADMIN_NAME` | Admin display name |
| `ADMIN_PHONE` | Admin phone number |

### Link the Postgres Service

In the backend service → **Variables** tab → click **+ Reference** → select the PostgreSQL service → select `DATABASE_URL`. This injects the connection string automatically.

### Attach a Volume for Uploads

1. In the backend service → **Volumes** tab → click **Add Volume**
2. Set **Mount Path** to `/uploads`
3. Railway will persist this directory across deploys

---

## Step 4 — Seed the Database (First Deploy Only)

After the backend deploys successfully, open the backend service **Shell** tab in Railway and run:

```bash
npm run seed
```

This creates the default admin user and sample menu data.

---

## Step 5 — Deploy the Frontend Service

1. Click **+ New** → **GitHub Repo** → select your repo
2. Set the **Root Directory** to `frontend`

### Frontend Environment Variables

| Variable | Value |
|---|---|
| `VITE_API_URL` | `https://your-backend-service.up.railway.app/api` |

Replace `your-backend-service` with the actual Railway domain shown in your backend service settings.

> **Note:** Vite bakes environment variables into the bundle at build time. The `VITE_API_URL` must be set **before** the build runs.

---

## Step 6 — Update Backend CORS

Once your frontend URL is assigned (e.g. `https://tiffin-frontend.up.railway.app`), go back to the backend service and update:

```
CLIENT_URL = https://tiffin-frontend.up.railway.app
```

Then redeploy the backend.

---

## Step 7 — Verify

- Visit your frontend URL — you should see the Tiffin homepage
- Log in with your admin credentials
- Check `/api/health` on the backend URL — should return `{"ok":true}`

---

## File Summary

| File | Purpose |
|---|---|
| `backend/railway.json` | Tells Railway: run migrations then start the server |
| `backend/nixpacks.toml` | Tells Nixpacks: build = `npm install`, start = migrate + start |
| `frontend/railway.json` | Tells Railway: serve the built `dist/` folder |
| `frontend/nixpacks.toml` | Tells Nixpacks: build = `npm install && npm run build` |
| `backend/.env.example` | Documents all required env vars |
| `frontend/.env.example` | Documents `VITE_API_URL` |

---

## Local Development (unchanged)

```bash
# Backend
cd backend
cp .env.example .env   # fill in your values
npm install
npm run migrate
npm run seed
npm run dev

# Frontend
cd frontend
npm install
npm run dev
```

The Vite dev proxy handles `/api` → `localhost:5050` automatically, so no `VITE_API_URL` is needed locally.
