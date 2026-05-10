# 🍱 Online Tiffin Service — Full Product Specification
**Stack: Node.js + Express · MongoDB · React.js**
**Version 1.0 | April 2026**

---

## Table of Contents
1. [Project Overview](#1-project-overview)
2. [Tech Stack](#2-tech-stack)
3. [System Architecture](#3-system-architecture)
4. [Database Schema](#4-database-schema)
5. [Customer-Facing Website](#5-customer-facing-website)
6. [Admin Panel](#6-admin-panel)
7. [REST API Design](#7-rest-api-design)
8. [Authentication & Security](#8-authentication--security)
9. [Booking Lock System](#9-booking-lock-system)
11. [Notifications](#11-notifications)
12. [UI/UX Considerations](#12-uiux-considerations)
13. [Deployment & DevOps](#13-deployment--devops)
14. [Future Enhancements](#14-future-enhancements)

---

## 1. Project Overview

An online tiffin (home-cooked meal delivery) service platform that allows customers to browse a daily menu, add items to their cart, and place meal orders — with a powerful admin panel for the service provider to manage everything from menu creation to branding.

### Core Goals
- Let admins publish a fresh menu every day (lunch, dinner, dessert, grocery, offers)
- Allow customers to adjust quantities inline and book meals before a configurable cutoff time
- Automatically lock bookings after the admin-defined end time
- Provide a branded, mobile-first experience with the service provider's own logo and name

---

## 2. Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React.js + Vite (or Next.js) | Customer UI & Admin Panel |
| Styling | Tailwind CSS | Responsive utility-first styles |
| Backend | Node.js + Express.js | REST API server |
| Database | SQLITE3
| Auth | JWT + bcrypt | Stateless authentication |
| Media | local folder path to replace image & logo |
| SMS | Twilio (optional) | Order confirmation |
| Process Manager | PM2 | Node.js production management |
| Reverse Proxy | Nginx | SSL termination, static serving |
| Deployment | Railway 

---

## 3. System Architecture

```
[Customer Browser / Mobile]       [Admin Browser]
          |                               |
          └──────── HTTPS (REST API) ─────┘
                            |
              ┌─────────────▼─────────────┐
              │  Node.js + Express Server  │
              │  ├── Auth Middleware       │
              │  ├── Rate Limiting         │
              │  ├── Route Handlers        │
              │  └── Cron Jobs (lock)      │
              └──────────────┬────────────┘
                             │
              ┌──────────────▼────────────┐
              │         Sqlite3           │
              │  Users · Menus · Orders   │
              │  Settings · Categories    │
              └──────────────┬────────────┘
```

---

## 4. Database Schema
below tables are mongo defined ,create Sqlite based db
### 4.1 User Collection (`users`)
```json
{
  "_id": "primarykey bigint",
  "name": "string",
  "email": "string (unique)",
  "phone": "string",
  "passwordHash": "string",
  "role": "enum: ['customer', 'admin']",
  "address": {
    "street": "string",
    "city": "string",
    "pincode": "string"
  },
  "isActive": "boolean",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

### 4.2 Menu Collection (`menus`)
```json
{
  "_id": "ObjectId",
  "date": "Date (indexed)",
  "category": "enum: ['lunch', 'dinner', 'dessert', 'grocery', 'offer']",
  "items": [
    {
      "name": "string",
      "description": "string",
      "price": "number",
      "imageUrl": "string",
      "isAvailable": "boolean",
      "maxQuantityPerOrder": "number (default: 5)"
    }
  ],
  "isPublished": "boolean",
  "createdBy": "ObjectId (ref: users)",
  "createdAt": "Date"
}
```

### 4.3 Order Collection (`orders`)
```json
{
  "_id": "ObjectId",
  "userId": "ObjectId (ref: users)",
  "orderDate": "Date",
  "deliveryDate": "Date",
  "items": [
    {
      "menuItemId": "ObjectId",
      "name": "string",
      "category": "string",
      "quantity": "number",
      "unitPrice": "number",
      "subtotal": "number"
    }
  ],
  "totalAmount": "number",
  "status": "enum: ['pending', 'confirmed', 'preparing', 'dispatched', 'delivered', 'cancelled']",
  "paymentStatus": "enum: ['unpaid', 'paid', 'refunded']",
  "paymentId": "string (Razorpay)",
  "deliveryAddress": { "street": "string", "city": "string", "pincode": "string" },
  "notes": "string",
  "createdAt": "Date"
}
```

### 4.4 Settings Collection (`settings`)
```json
{
  "_id": "ObjectId",
  "serviceName": "string",
  "logoUrl": "string",
  "tagline": "string",
  "contactPhone": "string",
  "contactEmail": "string",
  "bookingWindow": {
    "startTime": "string (HH:MM, e.g. '07:00')",
    "endTime": "string (HH:MM, e.g. '11:00')",
    "isLocked": "boolean",
    "lockMessage": "string"
  },
  "deliveryDays": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  "socialLinks": {
    "whatsapp": "string",
    "instagram": "string",
    "facebook": "string"
  },
  "updatedAt": "Date"
}
```

---

## 5. Customer-Facing Website

### 5.1 Pages & Routes

| Route | Page | Description |
|---|---|---|
| `/` | Homepage | Today's menu, all categories |
| `/menu` | Full Menu | Browse by category + date |
| `/cart` | Cart | Review items, adjust quantities |
| `/checkout` | Checkout | Address, payment |
| `/orders` | Order History | Past & active orders |
| `/orders/:id` | Order Detail | Tracking + invoice |
| `/profile` | Profile | Edit personal info |
| `/login` | Login | Email/phone + password |
| `/register` | Register | Sign-up form |

---

### 5.2 Homepage Layout

#### Hero Banner
- Service name (pulled from settings), tagline, logo
- Booking status chip: **"Booking Open — closes at 11:00 AM"** (green) or **"Booking Closed"** (red)
- CTA button: "Order Now" → scrolls to Today's Menu

#### Today's Menu Section
Each category (Lunch, Dinner, Dessert, Grocery, Offers) renders as a horizontal scrollable card row.

**Menu Card — per item:**
```
┌──────────────────────────────┐
│  [Item Image 200×140px]      │
│  Paneer Butter Masala        │
│  With 2 rotis + salad        │
│  ₹120                        │
│  ─────────────────────────   │
│     [−]    2    [+]          │
│     [ Add to Cart ]          │
└──────────────────────────────┘
```

**Quantity adjustment rules:**
- Min quantity: 1 (the `−` button disables at 1, unless item is in cart — then it removes)
- Max quantity: driven by `maxQuantityPerOrder` in the menu item
- Quantity badge updates the cart icon in the navbar in real time
- If booking is locked, the `+/-` buttons and "Add to Cart" are disabled with a tooltip: _"Booking closed for today. Come back tomorrow!"_

#### Category Sections (in order on homepage)
1. **Lunch** — displayed first, always
2. **Dinner**
3. **Dessert**
4. **Grocery**
5. **Today's Offers** — badge with discount %, strike-through original price

#### Sticky Navbar
- Logo + service name (left)
- Cart icon with item count badge (right)
- Login/My Orders link (right)
- Mobile: hamburger menu collapses all links

---

### 5.3 Cart Page
- List of all selected items with item image, name, category, unit price
- Inline quantity adjuster (same `+/-` UX as homepage cards)
- Remove item (trash icon)
- Price breakdown: Subtotal, Delivery Fee, Total
- "Proceed to Checkout" button
- If cart is empty: illustration + "Menu is waiting for you!" CTA

### 5.4 Checkout Page
- Delivery address (pre-filled from profile; editable)
- Delivery date (next available delivery day, auto-computed)
- Order notes (optional free text)
- Order summary sidebar
- "Place Order" button triggers payment flow or COD confirmation

### 5.5 Order Tracking Page
- Status stepper: Confirmed → Preparing → Ready
- Order date, items ordered, total, payment status
- Reorder button (re-adds same items to cart if available)

---

## 6. Admin Panel

Admin panel lives at `/admin` — accessible only to users with `role: 'admin'`. Protected by JWT + role guard middleware.

### 6.1 Admin Navigation (Sidebar)
- Dashboard (overview)
- Today's Menu
- Menu Builder
- All Orders
- Customers
- Reports
- Settings

---

### 6.2 Dashboard (Overview)
Metric cards displayed at the top:
- Today's Orders (count)
- Today's Revenue (₹)
- Pending Orders
- Active Customers

Below: Recent orders table (last 10) with quick status-change dropdown per row.

---

### 6.3 Menu Builder

**Purpose:** Create/edit the daily menu for any date, across all categories.

#### Date Picker
- Select a date (defaults to today)
- Shows whether a menu already exists for that date
- "Copy from yesterday" shortcut button

#### Category Tabs
Tabs: **Lunch | Dinner | Dessert | Grocery | Offers**

Each tab shows:
- List of existing items for that category on the selected date
- "Add Item" button → opens inline form or slide-over panel

#### Add/Edit Item Form
```
Name:             [____________________]
Description:      [____________________]
Price (₹):        [_____]
Image:            [Upload / URL]
Max qty/order:    [_____]
Available:        [ Toggle ]
```

- Image upload: sends to Cloudinary via a signed upload widget; returns URL stored in DB
- Save item → POST `/api/admin/menus` or PATCH for edit
- Delete item → soft-delete (sets `isAvailable: false`) with confirmation modal

#### Publish Menu
- "Publish for [Date]" button — sets `isPublished: true`
- Published menus become visible on the customer homepage
- Unpublish option available until bookings exist for that date

---

### 6.4 Orders Management

#### Orders Table
Columns: Order ID | Customer | Date | Items (count) | Total | Status | Payment | Actions

- Filter by: Date range, Status, Payment status
- Search by: Customer name, Order ID
- Export to CSV button

#### Order Detail Slide-Over
- Full item list with quantities and prices
- Status dropdown (admin can manually update: Confirmed → Preparing → ready)

---

### 6.5 Customer Management

- List all registered customers
- View customer's order history
- Activate / deactivate accounts
- Search by name, phone

---

### 6.6 Reports Page

### - Revenue by date range (line chart)
### - Orders by category (pie chart)
### - Top 5 most ordered items (bar chart)
### - Customer growth over time
### - Export all data as CSV

### Charts built with Recharts (frontend) or Chart.js.

---

### 6.7 Settings Page

This is the branding & operational control hub.

#### Brand Settings
| Field | Type | Notes |
|---|---|---|
| Service Name | Text input | Displayed in navbar & hero |
| Logo | Image upload | Cloudinary; shown in navbar |
| Tagline | Text input | Shown in hero banner |
| Contact Phone | Text input | Footer & WhatsApp link |
| Contact Email | Text input | Footer |
| Social Links | Text inputs | WhatsApp, Instagram, Facebook URLs |

#### Booking Window Settings
| Field | Type | Notes |
|---|---|---|
| Booking Start Time | Time picker | e.g. 07:00 AM |
| Booking End Time | Time picker | e.g. 11:00 AM |
| Lock Bookings After End Time | Toggle (boolean) | Auto-closes order window |
| Lock Message | Textarea | Shown to customers when locked |

**How the booking lock works:**
- A Node.js cron job (using `node-cron`) runs every minute
- At `endTime`, if `isLocked` toggle is ON, the cron sets `settings.bookingWindow.isLocked = true` in DB
- At `startTime` next day, it resets to `false`
- Admin can also manually toggle the lock at any time from this page


#### Save Settings button
- PATCH `/api/admin/settings`
- Shows success toast on save

---

## 7. REST API Design

### Authentication Routes (`/api/auth`)
| Method | Route | Description |
|---|---|---|
| POST | `/register` | Register new customer |
| POST | `/login` | Login, returns JWT |
| POST | `/logout` | Invalidate token  |
| POST | `/forgot-password` | Send OTP to phone |
| POST | `/reset-password` | Reset with OTP token |

### Menu Routes (`/api/menus`)
| Method | Route | Access | Description |
|---|---|---|---|
| GET | `/today` | Public | Fetch today's published menu |
| GET | `/?date=YYYY-MM-DD` | Public | Fetch menu for a specific date |
| POST | `/` | Admin | Create menu item |
| PATCH | `/:id` | Admin | Edit menu item |
| DELETE | `/:id` | Admin | Soft-delete item |
| PATCH | `/:id/publish` | Admin | Toggle published state |

### Order Routes (`/api/orders`)
| Method | Route | Access | Description |
|---|---|---|---|
| POST | `/` | Customer | Place an order |
| GET | `/` | Customer | My orders list |
| GET | `/:id` | Customer/Admin | Order detail |
| PATCH | `/:id/status` | Admin | Update order status |
| PATCH | `/:id/cancel` | Customer | Cancel (if status is pending) |

### Admin Routes (`/api/admin`)
| Method | Route | Description |
|---|---|---|
| GET | `/dashboard` | Summary stats for today |
| GET | `/orders` | Paginated all-orders list |
| GET | `/customers` | All users (role: customer) |
| GET | `/reports` | Revenue + order analytics |

### Settings Routes (`/api/admin/settings`)
| Method | Route | Description |
|---|---|---|
| GET | `/` | Fetch current settings |
| PATCH | `/` | Update settings |
| POST | `/logo` | Upload logo (multipart) |

---

## 8. Authentication & Security

### JWT Strategy
- Access token: 15-minute expiry, stored in memory
- Refresh token: 7-day expiry, stored in `HttpOnly` cookie
- Token refresh endpoint: `/api/auth/refresh`
- Logout: refresh token revoked 

### Password Security
- Passwords hashed with `bcrypt` (salt rounds: 12)
- Minimum password requirements: 8 chars, 1 uppercase, 1 number

### API Security Middleware
```javascript
// Applied globally
app.use(helmet());               // Security headers
app.use(cors({ origin: ALLOWED_ORIGINS, credentials: true }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));
app.use(mongoSanitize());        // Prevent NoSQL injection
app.use(xss());                  // XSS sanitization
```

### Role-Based Access Control
- Middleware: `requireAuth` (any logged-in user) and `requireAdmin` (role === 'admin')
- All `/api/admin/*` routes protected by `requireAdmin`
- All `/api/orders` POST routes protected by `requireAuth`

---

## 9. Booking Lock System

### Cron Job (Node.js)

```javascript
// server/jobs/bookingLock.js
const cron = require('node-cron');
const Settings = require('../models/Settings');

// Runs every minute
cron.schedule('* * * * *', async () => {
  const settings = await Settings.findOne();
  if (!settings) return;

  const now = new Date();
  const [endH, endM] = settings.bookingWindow.endTime.split(':').map(Number);
  const [startH, startM] = settings.bookingWindow.startTime.split(':').map(Number);

  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const endMinutes = endH * 60 + endM;
  const startMinutes = startH * 60 + startM;

  if (currentMinutes >= endMinutes) {
    await Settings.updateOne({}, { 'bookingWindow.isLocked': true });
  } else if (currentMinutes >= startMinutes) {
    await Settings.updateOne({}, { 'bookingWindow.isLocked': false });
  }
});
```

### Customer UX When Locked
- Homepage shows a full-width banner: _"Booking is closed. Today's orders are locked in! 🍱"_
- All cart and checkout actions disabled
- Lock message customizable by admin from Settings page

---

---


### WhatsApp (optional, via Twilio)
- Order confirmation with item summary


### In-App Toast Notifications (Frontend)
- Cart updated
- Order placed
- Booking locked/unlocked status change

---

## 12. UI/UX Considerations

### Design Principles
- **Mobile-first**: All layouts designed for 375px viewport first, then scaled up
- **Accessibility**: WCAG 2.1 AA compliance — proper contrast ratios, ARIA labels, keyboard navigation
- **Speed**: Images served via Cloudinary with auto-format + auto-quality; lazy loading on menu cards
- **Clarity**: Booking window status always visible; no hidden states

### Color Palette (Suggested)
| Token | Color | Use |
|---|---|---|
| Primary | `#E85D24` (warm orange) | Buttons, accents, highlights |
| Secondary | `#1A1A2E` (deep navy) | Navbar, headings |
| Success | `#22C55E` | Booking open, order confirmed |
| Warning | `#F59E0B` | Closing soon |
| Danger | `#EF4444` | Booking closed, errors |
| Surface | `#FFF8F2` | Page background (warm off-white) |

### Typography
- Display / Hero: Playfair Display (serif, premium feel)
- Body: DM Sans (clean, readable)
- Monospace (order IDs, prices): JetBrains Mono

### Responsive Breakpoints
| Breakpoint | Width | Layout |
|---|---|---|
| Mobile | < 640px | Single column; horizontal scroll cards |
| Tablet | 640–1024px | 2-column menu grid |
| Desktop | > 1024px | 3–4 column grid; sidebar admin layout |

### Performance Targets
- Largest Contentful Paint (LCP): < 2.5s
- First Input Delay (FID): < 100ms
- Cumulative Layout Shift (CLS): < 0.1
- All images: WebP format via Cloudinary transforms

---

## 13. Deployment & DevOps

### Directory Structure
```
tiffin-app/
├── client/               # React.js frontend
│   ├── src/
│   │   ├── pages/        # Route-level components
│   │   ├── components/   # Shared UI components
│   │   ├── hooks/        # Custom React hooks
│   │   ├── store/        # Zustand / Redux state
│   │   └── api/          # Axios API client
│   └── vite.config.js
│
├── server/               # Node.js backend
│   ├── controllers/      # Route handler logic
│   ├── models/           # Mongoose schemas
│   ├── routes/           # Express routers
│   ├── middleware/        # Auth, rate limit, error
│   ├── jobs/             # Cron jobs (booking lock)
│   ├── utils/            # Email, payment helpers
│   └── app.js            # Express app entry
│
├── .env.example
├── docker-compose.yml    # Local dev (Mongo + Redis)
└── README.md
```

### Environment Variables (`.env`)
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://...
REDIS_URL=redis://...
JWT_SECRET=...
JWT_REFRESH_SECRET=...
RAZORPAY_KEY_ID=...
RAZORPAY_SECRET=...
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=...
SMTP_PASS=...
CLIENT_URL=https://yourdomain.com
```

### Nginx Configuration (simplified)
```nginx
server {
  listen 443 ssl;
  server_name yourdomain.com;

  location /api {
    proxy_pass http://localhost:5000;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
  }

  location / {
    root /var/www/tiffin-client/dist;
    try_files $uri $uri/ /index.html;
  }
}
```

### Launch Checklist
- [ ] Cloudinary account + upload presets configured
- [ ] SSL certificate via Let's Encrypt (Certbot)
- [ ] PM2 process file configured with auto-restart
- [ ] Daily DB backup script 
- [ ] Error monitoring: Sentry configured for both client and server

---

## 14. Future Enhancements

| Feature | Priority | Notes |
|---|---|---|
| Subscription Plans | High | Weekly / monthly auto-booking |
| Loyalty Points | Medium | Earn points per order, redeem for discounts |


---

*Specification prepared for the Online Tiffin Service Platform.*
*All architecture decisions are subject to revision based on team capacity and business priorities.*
