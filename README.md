# Lendora — Peer-to-Peer Rental Marketplace

**Live Application:** https://lendora.zabedmahmud.com/  
**API Base URL:** https://lendora-server.zabedmahmud.com/api/v1

Lendora is a full-stack peer-to-peer (P2P) rental marketplace built on the **PERN** stack (**PostgreSQL, Express.js, Next.js/React, Node.js**). Users can list idle equipment (cinema cameras, power tools, audio gear, drones, outdoor equipment, fashion, and musical instruments) and rent from verified community members over inclusive date ranges.

---

## Key Capabilities

- **Inclusive Date-Range Rentals:** Server-authoritative pricing computes `total_days = (end_date - start_date) + 1` with a transparent 5% platform service fee.
- **Deterministic Availability Engine:** Prevents double-bookings using inclusive interval overlap checks (`existing.start_date <= requested.end_date AND existing.end_date >= requested.start_date`) and PostgreSQL row-level locking (`SELECT ... FOR UPDATE`) on booking confirmation.
- **Booking Lifecycle State Machine:** Enforces valid transitions across `pending`, `confirmed`, `ongoing`, `completed`, `rejected`, and `cancelled`, with lazy `confirmed -> ongoing` progression and automatic rejection of competing pending requests.
- **Progressive Role-Based Access Control (RBAC):** Three roles (`renter`, `lister`, `admin`). Any authenticated user can rent; publishing a first listing automatically promotes a `renter` to `lister` inside a database transaction.
- **Dual-Layer Authentication:** Combines **Better Auth** (PostgreSQL session + `jwt()` plugin) with **Express JWT** (`accessToken` stored in memory + rotating SHA-256 `httpOnly` refresh tokens and proactive background auto-refresh).
- **Discovery, Trust & Dashboards:** Full-text search and date-availability filtering, smart daily price suggestions, similar gear recommendations, saved wishlist (`/saved`), verified completed-booking reviews, in-app notifications, dispute resolution, Lister earnings dashboard (`/lister/dashboard`), and Admin control center (`/admin`).

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 16 (App Router, Turbopack), React 19, Tailwind CSS v4, Axios, React Hook Form, Zod, `react-datepicker`, `date-fns`, `react-hot-toast`, Lucide React |
| **Backend** | Node.js 24 (ESM), Express 5, Drizzle ORM, `pg` (`node-postgres`), Multer, Helmet, CORS, Compression, Morgan, `express-rate-limit`, `express-validator` |
| **Database** | PostgreSQL 15+ (Supabase Transaction Pooler), 12 Lendora tables + Better Auth tables (`user`, `session`, `account`, `verification`, `jwks`) |
| **Authentication** | Better Auth (`better-auth` + JWT/JWKS) + `jsonwebtoken` + `bcrypt` (12 salt rounds) |
| **Deployment** | Vercel (Next.js Frontend & Serverless Express API) + Supabase (Managed PostgreSQL) |

---

## Repository Structure

```text
Lendora/
├── frontend/                  # Next.js 16 App Router application
│   ├── next.config.mjs        # /api/v1 and /uploads rewrites for local dev
│   ├── postcss.config.mjs     # Tailwind CSS v4 PostCSS plugin
│   └── src/
│       ├── app/               # App Router pages & /api/auth/[...all] handler
│       ├── views/             # Client views (Browse, ItemDetail, Checkout, Dashboards)
│       ├── components/        # Landing, listings, booking, dashboard, and UI primitives
│       ├── context/           # AuthContext (Better Auth + JWT auto-refresh)
│       ├── lib/               # auth.js & auth-client.js (Better Auth)
│       ├── routes/            # ProtectedRoute & RoleBasedRoute guards
│       ├── services/          # Axios instance & per-resource API modules
│       └── utils/             # Pricing preview & formatting helpers
├── backend/                   # Express 5 REST API
│   ├── drizzle.config.js      # Drizzle Kit configuration
│   ├── tests/                 # node:test unit tests (availability & state machine)
│   └── src/
│       ├── app.js             # Express middleware, CORS, Helmet, static /uploads, routes
│       ├── index.js           # Server entry (local listen + Vercel serverless export)
│       ├── config/            # env.js (deterministic serverless secrets & /tmp uploads)
│       ├── db/                # Drizzle schema, pool connection, migrations, seed.js
│       ├── controllers/       # HTTP request/response handlers
│       ├── services/          # Business logic (availability, bookings, items, auth)
│       ├── middleware/        # verifyToken, requireRole, upload, rateLimit, validate
│       ├── routes/            # /api/v1/* route definitions
│       └── utils/             # ApiError, asyncHandler, pricing, JWT token helpers
└── docs/
    ├── lendora.postman_collection.json
    ├── Lendora_Project_Report.md
    └── QA.md
```

---

## Local Setup & Installation

### Prerequisites
- Node.js `v20+` (tested on `v24.13.0`)
- PostgreSQL database (local or Supabase)

### 1. Backend Setup (`backend/`)
```bash
cd backend
npm install
cp .env.example .env
```

Update `backend/.env` with your PostgreSQL `DATABASE_URL`:
```env
PORT=5000
NODE_ENV=development
DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT-REF].supabase.co:5432/postgres
CLIENT_ORIGIN=http://localhost:3000
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES_DAYS=7
BCRYPT_ROUNDS=12
SERVICE_FEE_PERCENT=5
UPLOAD_DIR=uploads
MAX_UPLOAD_MB=5
```

Push the Drizzle schema and seed demo data:
```bash
npm run db:push
npm run seed
npm run dev
```
The API will be available at `http://localhost:5000/api/v1`.

### 2. Frontend Setup (`frontend/`)
```bash
cd frontend
npm install
cp .env.example .env
```

Update `frontend/.env`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_APP_URL=http://localhost:3000
BETTER_AUTH_SECRET=replace_with_random_secret
BETTER_AUTH_URL=http://localhost:3000
DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT-REF].supabase.co:5432/postgres
```

Run Better Auth migrations (if setting up a fresh database) and start Next.js:
```bash
npx auth@latest migrate --yes
npm run dev
```
The application will be available at `http://localhost:3000`.

---

## Seeded Demo Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@lendora.test` | `Admin@12345` |
| **Lister** | `aria@lendora.test` | `Lendora@123` |
| **Renter** | `noah@lendora.test` | `Lendora@123` |

---

## API Overview (`/api/v1`)

| Group | Endpoints |
| :--- | :--- |
| **Health** | `GET /health` |
| **Auth** | `POST /auth/register`, `POST /auth/login`, `POST /auth/better-auth-exchange`, `POST /auth/refresh-token`, `POST /auth/logout`, `GET /auth/me`, `POST /auth/forgot-password`, `POST /auth/reset-password`, `PATCH /auth/change-password` |
| **Users** | `GET /users/:id`, `PUT /users/:id`, `GET /users` (Admin), `PATCH /users/:id/role` (Admin), `PATCH /users/:id/status` (Admin), `DELETE /users/:id` (Admin) |
| **Categories** | `GET /categories`, `POST /categories` (Admin), `PUT /categories/:id` (Admin), `DELETE /categories/:id` (Admin) |
| **Items** | `GET /items`, `GET /items/price-suggestion`, `GET /items/my`, `GET /items/:id`, `GET /items/:id/similar`, `GET /items/:id/availability`, `GET /items/:id/reviews`, `POST /items`, `PUT /items/:id`, `DELETE /items/:id`, `POST /items/:id/images`, `DELETE /items/:id/images/:imageId`, `PATCH /items/:id/images/:imageId/primary`, `POST /items/:id/blocks`, `DELETE /items/:id/blocks/:blockId` |
| **Bookings** | `POST /bookings`, `GET /bookings/my`, `GET /bookings/received`, `GET /bookings/:id`, `PATCH /bookings/:id/status` |
| **Reviews & Saved** | `POST /reviews`, `GET /saved`, `POST /saved/:itemId` |
| **Notifications** | `GET /notifications`, `GET /notifications/unread-count`, `PATCH /notifications/:id/read`, `PATCH /notifications/read-all` |
| **Disputes & Dashboards** | `POST /disputes`, `GET /lister/stats`, `GET /admin/stats`, `GET /admin/disputes`, `PATCH /admin/disputes/:id`, `GET /admin/listings`, `PATCH /admin/listings/:id/moderate` |

---

## Verification & Testing

```bash
# Backend unit tests (availability overlap, pricing, booking state machine)
cd backend && npm test

# Frontend lint & production build
cd frontend && npm run lint && npm run build
```

Additional documentation:
- Postman collection: [docs/lendora.postman_collection.json](file:///Users/zabedmahmud/Documents/Projects/Lendora/docs/lendora.postman_collection.json)
- Manual QA walkthrough: [docs/QA.md](file:///Users/zabedmahmud/Documents/Projects/Lendora/docs/QA.md)
- Technical project report: [docs/Lendora_Project_Report.md](file:///Users/zabedmahmud/Documents/Projects/Lendora/docs/Lendora_Project_Report.md)
