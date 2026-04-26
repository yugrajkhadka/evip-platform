# EVIP — Event Vendor Intelligence Platform

## Project Overview

Full-stack web app to manage event vendors, track events, and generate analytics.

- **Frontend**: Next.js 14 (App Router) + Tailwind CSS — runs on port **3000**
- **Backend**: Node.js + Express REST API — runs on port **5000**
- **Database**: PostgreSQL (Sequelize ORM)
- **Auth**: JWT (stored in localStorage, injected via axios interceptor)
- **File uploads**: Cloudinary

---

## Prerequisites

- Node.js 18+
- PostgreSQL 14+ running locally (or Docker)
- npm

---

## Environment Setup

```bash
# Backend
cp backend/.env.example backend/.env
# Fill in: DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD, JWT_SECRET
# Optional: CLOUDINARY_* (only needed for portfolio image uploads)

# Frontend
cp frontend/.env.example frontend/.env.local
# NEXT_PUBLIC_API_URL=http://localhost:5000/api  (default is fine)
```

---

## Database Setup

```bash
# Create the database
psql -U postgres -c "CREATE DATABASE evip_db;"

# Apply schema (creates all tables, indexes, triggers + seeds admin user)
psql -U postgres -d evip_db -f backend/schema.sql
```

Default admin credentials seeded by `schema.sql`:
- Email: `admin@evip.com`
- Password: `Admin@1234`

---

## Running Locally

```bash
# Terminal 1 — Backend (http://localhost:5000)
cd backend
npm install
npm run dev        # uses nodemon for hot reload

# Terminal 2 — Frontend (http://localhost:3000)
cd frontend
npm install
npm run dev
```

The backend auto-syncs Sequelize models with `{ alter: true }` in dev — no manual migrations needed.

---

## Docker (one-command alternative)

```bash
docker-compose up -d
# Postgres + backend + frontend all start together
# Open http://localhost:3000
```

---

## Project Structure

```
evip-platform/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js          # Sequelize connection config (reads .env)
│   │   │   └── cloudinary.js        # Cloudinary + multer upload config
│   │   ├── middleware/
│   │   │   ├── auth.js              # JWT verify → req.user
│   │   │   ├── roleCheck.js         # authorize(...roles) middleware
│   │   │   └── errorHandler.js      # Global Express error handler
│   │   ├── models/
│   │   │   ├── index.js             # Sequelize init + associations
│   │   │   ├── User.js              # bcrypt hooks, toJSON strips password
│   │   │   ├── Vendor.js            # pricing stored as JSONB, portfolio as TEXT[]
│   │   │   ├── Event.js             # budget/totalCost tracked separately
│   │   │   └── EventVendor.js       # junction table with cost + status
│   │   ├── controllers/
│   │   │   ├── authController.js    # register, login, getProfile, updateProfile, listUsers
│   │   │   ├── vendorController.js  # CRUD + portfolio upload + rating
│   │   │   ├── eventController.js   # CRUD + addVendor/removeVendor, recalculates totalCost
│   │   │   ├── dashboardController.js # Aggregated metrics + charts data
│   │   │   └── reportController.js  # Vendor perf, event costs, P&L, PDF/CSV export
│   │   ├── routes/
│   │   │   ├── index.js             # Mounts all routers under /api
│   │   │   ├── auth.js              # POST /login, /register; GET /profile
│   │   │   ├── vendors.js           # /vendors CRUD + /vendors/:id/portfolio + /rate
│   │   │   ├── events.js            # /events CRUD + /events/:id/vendors
│   │   │   ├── dashboard.js         # GET /dashboard
│   │   │   └── reports.js           # GET /vendor-performance, /event-costs, /profit-loss, /export
│   │   ├── services/
│   │   │   ├── pdfService.js        # pdfkit — branded PDF with tables
│   │   │   └── csvService.js        # csv-stringify — flat CSV rows
│   │   ├── validators/
│   │   │   ├── authValidator.js     # Joi schemas for register/login/profile
│   │   │   ├── vendorValidator.js   # Joi schema for vendor CRUD
│   │   │   └── eventValidator.js    # Joi schema for event CRUD (nested vendors array)
│   │   └── index.js                 # Express app bootstrap + DB connect
│   ├── schema.sql                   # Raw DDL — run once to init DB
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
│
└── frontend/
    └── src/
        ├── app/
        │   ├── layout.tsx                        # Root HTML shell (Inter font)
        │   ├── page.tsx                          # Redirects → /dashboard
        │   ├── globals.css                       # Tailwind directives
        │   ├── (auth)/
        │   │   ├── login/page.tsx                # /login — JWT login form
        │   │   └── register/page.tsx             # /register — self-signup
        │   └── (dashboard)/
        │       ├── layout.tsx                    # Auth guard + Sidebar wrapper
        │       ├── page.tsx                      # Redirects → /dashboard
        │       ├── dashboard/page.tsx            # /dashboard — metrics + charts
        │       ├── vendors/page.tsx              # /vendors — CRUD grid + filters
        │       ├── events/page.tsx               # /events — CRUD grid/table + filters
        │       └── reports/page.tsx              # /reports — 3-tab analytics
        ├── components/
        │   ├── ui/
        │   │   ├── Button.tsx       # variants: primary|secondary|outline|ghost|danger
        │   │   ├── Input.tsx        # label, error, hint, leftIcon props
        │   │   ├── Select.tsx       # options: {value, label}[]
        │   │   ├── Card.tsx         # Card + CardHeader + CardTitle + CardContent
        │   │   ├── Modal.tsx        # Backdrop + centered dialog, size: sm|md|lg|xl
        │   │   ├── Badge.tsx        # variants: default|success|warning|danger|info|purple
        │   │   └── Table.tsx        # Table + Header + Body + Row + Head + Cell + EmptyState
        │   ├── layout/
        │   │   ├── Sidebar.tsx      # Collapsible nav, highlights active route
        │   │   └── Header.tsx       # Sticky header with optional search + user avatar
        │   ├── dashboard/
        │   │   ├── MetricCard.tsx   # KPI card with icon, value, optional trend %
        │   │   ├── RevenueChart.tsx # Recharts AreaChart — Revenue vs Cost by month
        │   │   └── EventTypeChart.tsx # Recharts PieChart — events by type
        │   ├── vendors/
        │   │   ├── VendorCard.tsx   # Card with rating stars, availability, edit/delete
        │   │   └── VendorForm.tsx   # react-hook-form + zod, all vendor fields
        │   └── events/
        │       ├── EventCard.tsx    # Card with budget progress bar, status badge
        │       └── EventForm.tsx    # react-hook-form + zod + dynamic vendor array
        ├── hooks/
        │   └── useAuth.ts           # Thin wrapper over authStore (canManage, isAdmin)
        ├── lib/
        │   ├── api.ts               # Axios instance — auto-injects Bearer token, 401 redirect
        │   └── utils.ts             # cn(), formatCurrency(), formatDate(), label maps
        ├── store/
        │   └── authStore.ts         # Zustand + persist — login/logout/refreshProfile
        └── types/
            └── index.ts             # All TypeScript interfaces (User, Vendor, Event, etc.)
```

---

## API Endpoints

All routes are prefixed `/api`. Protected routes require `Authorization: Bearer <token>`.

### Auth
| Method | Path | Role | Description |
|--------|------|------|-------------|
| POST | `/auth/register` | Public | Register new user |
| POST | `/auth/login` | Public | Login → returns `{ user, token }` |
| GET | `/auth/profile` | Any | Get own profile |
| PUT | `/auth/profile` | Any | Update own profile / password |
| GET | `/auth/users` | Admin | List all users |
| PUT | `/auth/users/:id` | Admin | Update any user (role, isActive) |

### Vendors
| Method | Path | Role | Description |
|--------|------|------|-------------|
| GET | `/vendors` | Any | List with pagination + filters (`category`, `minRating`, `availability`, `search`) |
| GET | `/vendors/:id` | Any | Get vendor + last 10 events |
| POST | `/vendors` | Manager+ | Create vendor |
| PUT | `/vendors/:id` | Manager+ | Update vendor |
| DELETE | `/vendors/:id` | Admin | Delete vendor (blocked if has bookings) |
| POST | `/vendors/:id/portfolio` | Manager+ | Upload image to Cloudinary |
| POST | `/vendors/:id/rate` | Any | Submit rating (cumulative average) |

### Events
| Method | Path | Role | Description |
|--------|------|------|-------------|
| GET | `/events` | Any | List with pagination + filters (`type`, `status`, `startDate`, `endDate`, `search`) |
| GET | `/events/:id` | Any | Get event + vendors + creator |
| POST | `/events` | Manager+ | Create event (vendors array creates EventVendor rows) |
| PUT | `/events/:id` | Manager+ | Update event (replaces vendor list if provided) |
| DELETE | `/events/:id` | Admin | Delete event + all EventVendor rows |
| POST | `/events/:id/vendors` | Manager+ | Add single vendor to event |
| DELETE | `/events/:id/vendors/:vendorId` | Manager+ | Remove vendor from event |

### Dashboard & Reports
| Method | Path | Role | Description |
|--------|------|------|-------------|
| GET | `/dashboard` | Any | Metrics, charts, upcoming events, top vendors |
| GET | `/reports/vendor-performance` | Any | Vendor booking stats |
| GET | `/reports/event-costs` | Any | Event budget vs cost breakdown |
| GET | `/reports/profit-loss` | Any | Monthly P&L for a year |
| GET | `/reports/export?type=vendors&format=pdf` | Manager+ | Download PDF or CSV |

---

## Role Permissions

| Action | Admin | Manager | Viewer |
|--------|:-----:|:-------:|:------:|
| View all data | ✅ | ✅ | ✅ |
| Create / edit vendors | ✅ | ✅ | ❌ |
| Create / edit events | ✅ | ✅ | ❌ |
| Upload portfolio images | ✅ | ✅ | ❌ |
| Export reports (PDF/CSV) | ✅ | ✅ | ❌ |
| Delete vendors / events | ✅ | ❌ | ❌ |
| Manage users | ✅ | ❌ | ❌ |

---

## Database Models

### Key relationships
- `User` → many `Event` (as creator, nullable)
- `Event` ↔ `Vendor` via `EventVendor` (many-to-many with cost + status per pair)

### EventVendor fields
`cost`, `status` (pending/confirmed/cancelled), `serviceDescription`, `notes`

Deleting an event cascades to EventVendor rows. Deleting a vendor is blocked if it has any bookings.

### totalCost calculation
`Event.totalCost` is kept in sync manually by `eventController.js` whenever vendors are added, removed, or the event is created/updated with a vendors array.

---

## Common Dev Tasks

```bash
# Reset and reseed the database
psql -U postgres -c "DROP DATABASE evip_db;" && \
psql -U postgres -c "CREATE DATABASE evip_db;" && \
psql -U postgres -d evip_db -f backend/schema.sql

# Add a new backend route
# 1. Add handler to src/controllers/<name>Controller.js
# 2. Register route in src/routes/<name>.js
# 3. Mount in src/routes/index.js if new file

# Add a new frontend page
# Create src/app/(dashboard)/<page>/page.tsx
# Add nav link in src/components/layout/Sidebar.tsx

# Check backend logs
cd backend && npm run dev   # nodemon restarts on save

# Lint frontend
cd frontend && npm run lint
```

---

## Key Dependencies

### Backend
- `express` — HTTP server
- `sequelize` + `pg` — ORM + PostgreSQL driver
- `jsonwebtoken` + `bcryptjs` — auth
- `joi` — request validation
- `pdfkit` — PDF generation
- `csv-stringify` — CSV export
- `cloudinary` + `multer-storage-cloudinary` — image uploads
- `helmet` + `express-rate-limit` — security

### Frontend
- `next` 14 — App Router, server/client components
- `tailwindcss` — utility CSS
- `zustand` — auth state (persisted to localStorage)
- `axios` — API client with interceptors
- `react-hook-form` + `zod` — form validation
- `recharts` — AreaChart, PieChart, BarChart, LineChart
- `lucide-react` — icons
