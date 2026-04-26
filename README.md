# Event Vendor Intelligence Platform (EVIP)

A full-stack web application to centralize vendor data, manage events, and generate analytics/reports for all event types.

## Features

- **Vendor Management** — CRUD vendors with category, pricing, rating, portfolio, availability
- **Event Management** — CRUD events with budget tracking, multi-vendor assignment
- **Dashboard** — Real-time metrics, revenue charts, upcoming events, top vendors
- **Reports** — Vendor performance, event cost breakdown, profit/loss with PDF & CSV export
- **Authentication** — JWT-based auth with Admin / Manager / Viewer roles

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router), Tailwind CSS, Recharts |
| Backend | Node.js, Express.js |
| Database | PostgreSQL + Sequelize ORM |
| Auth | JWT |
| File Storage | Cloudinary |
| Containerization | Docker / Docker Compose |

## Project Structure

```
evip-platform/
├── backend/
│   ├── src/
│   │   ├── config/          # DB + Cloudinary config
│   │   ├── controllers/     # Route handlers
│   │   ├── middleware/      # Auth + error handling
│   │   ├── models/          # Sequelize models
│   │   ├── routes/          # Express routers
│   │   ├── services/        # PDF + CSV generation
│   │   └── validators/      # Joi validation schemas
│   ├── schema.sql           # Raw PostgreSQL schema
│   └── package.json
└── frontend/
    └── src/
        ├── app/             # Next.js App Router pages
        ├── components/      # Reusable UI components
        ├── hooks/           # Custom React hooks
        ├── lib/             # API client + utilities
        ├── store/           # Zustand state management
        └── types/           # TypeScript interfaces
```

## Quick Start

### Option 1: Docker Compose (Recommended)

```bash
# Copy environment files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local

# Start all services
docker-compose up -d
```

Open http://localhost:3000

### Option 2: Manual Setup

**Prerequisites:** Node.js 18+, PostgreSQL 14+

**Backend:**
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your database credentials

# Initialize database
psql -U postgres -c "CREATE DATABASE evip_db;"
psql -U postgres -d evip_db -f schema.sql

# Start server
npm run dev
```

**Frontend:**
```bash
cd frontend
npm install
cp .env.example .env.local
# Edit .env.local if needed

npm run dev
```

Open http://localhost:3000

## Default Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@evip.com | Admin@1234 |

## API Reference

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /auth/login | Login |
| POST | /auth/register | Register |
| GET | /vendors | List vendors |
| POST | /vendors | Create vendor |
| GET | /events | List events |
| POST | /events | Create event |
| GET | /dashboard | Dashboard data |
| GET | /reports/vendor-performance | Vendor report |
| GET | /reports/event-costs | Cost report |
| GET | /reports/profit-loss | P&L report |
| GET | /reports/export | Export PDF/CSV |

## Roles & Permissions

| Feature | Admin | Manager | Viewer |
|---------|-------|---------|--------|
| View all data | ✅ | ✅ | ✅ |
| Create/Edit vendors | ✅ | ✅ | ❌ |
| Create/Edit events | ✅ | ✅ | ❌ |
| Delete records | ✅ | ❌ | ❌ |
| Export reports | ✅ | ✅ | ❌ |
| Manage users | ✅ | ❌ | ❌ |

## Database Schema

```
users          → id, name, email, password, role, avatar
vendors        → id, name, category, contact, pricing (JSONB), rating, portfolio
events         → id, title, type, status, client, date, location, budget, total_cost
event_vendors  → event_id, vendor_id, cost, status (junction table)
```
