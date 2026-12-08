# CampusCore — Full-Stack Student Management System

A full-stack Student Management System built with **React.js (Vite)**, **Node.js**, **Express.js**, and **MySQL**, featuring complete CRUD operations, real-time search, multi-criteria filtering, sorting, pagination, live analytics, and CSV export.

---

## Key Features

- **Full CRUD Lifecycle**: Create, read, update, and delete student records with client-side and server-side validation.
- **Real-Time Search & Multi-Filtering**: Search across student names, roll numbers, emails, courses, and departments; filter by department, enrollment status, and semester; sort by newest, name, GPA, roll number, or semester.
- **Dashboard Analytics**: Live KPI cards tracking total students, active enrollments, average GPA, and department counts.
- **Table & Card Views**: Toggle seamlessly between a structured data table and a responsive card grid, plus a detailed student profile modal.
- **CSV Export**: Download the currently filtered student directory as a spreadsheet-ready `.csv` file.
- **MySQL Schema & Seeding**: Automatic database/table initialization (`AUTO_INIT_DB=true`), standalone SQL schema (`server/database/schema.sql`), and realistic sample data (`npm run seed`).
- **Automated API & Validation Tests**: Built-in `node --test` + `supertest` suite covering validation, query parsing, CRUD, duplicate detection (`409`), stats, and CSV export.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite 6, Lucide React, Custom Responsive CSS |
| Backend | Node.js, Express.js, Helmet, CORS, Morgan |
| Database | MySQL 8+ (`mysql2/promise` connection pool) |
| Testing | Node.js Built-in Test Runner (`node --test`), Supertest |

---

## Project Structure

```text
Full-Stack-Student-Management-System/
├── client/                         # React.js + Vite frontend
│   ├── src/
│   │   ├── components/             # Navbar, StatsCards, FilterBar, StudentTable, StudentGrid, Modals, Toast
│   │   ├── constants/              # Department, course, status, and sort options
│   │   ├── services/               # Fetch API client (studentApi)
│   │   ├── utils/                  # Formatters and avatar helpers
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/                         # Node.js + Express.js + MySQL backend
│   ├── database/
│   │   ├── schema.sql              # MySQL database & students table DDL
│   │   └── seed.sql                # Sample student records
│   ├── scripts/
│   │   ├── initDb.js               # Programmatic DB & table initializer
│   │   └── seed.js                 # Programmatic database seeder
│   ├── src/
│   │   ├── config/                 # MySQL pool & auto-initialization
│   │   ├── controllers/            # Express route handlers
│   │   ├── middleware/             # Error & 404 handlers
│   │   ├── models/                 # Parameterized MySQL queries
│   │   ├── routes/                 # /api/students router
│   │   ├── validators/             # Input & query validation
│   │   ├── app.js                  # Express app factory (+ production static serving)
│   │   └── server.js               # HTTP server entrypoint
│   ├── tests/
│   │   └── students.test.js        # API & validator test suite
│   ├── .env.example
│   └── package.json
├── package.json                    # Root convenience scripts
├── render.yaml                     # Render single-service deployment blueprint
└── README.md
```

---

## Local Setup Guide

### Prerequisites

- **Node.js** `>= 20` (tested on Node `v24.13.0`)
- **MySQL** `8.0+` (local MySQL Server, XAMPP, Docker, or a hosted MySQL provider such as Aiven / Railway / TiDB Cloud)

### 1. Install Dependencies

From the project root:

```bash
npm run install:all
```

### 2. Configure Environment Variables

Copy `server/.env.example` to `server/.env` and update your MySQL credentials:

```bash
cp server/.env.example server/.env
```

Example `server/.env`:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=student_management_db
DB_SSL=false
AUTO_INIT_DB=true
```

*(Alternatively, set `DATABASE_URL=mysql://user:password@host:port/student_management_db` for cloud MySQL providers.)*

### 3. Initialize & Seed MySQL Database

You can initialize the table and seed 10 sample students with:

```bash
npm run init-db
npm run seed
```

Or run the SQL scripts directly in MySQL Workbench / CLI:
- [schema.sql](server/database/schema.sql)
- [seed.sql](server/database/seed.sql)

### 4. Run the Application

Start both servers in separate terminals:

```bash
# Terminal 1 — Express API (http://localhost:5000)
npm run dev:server

# Terminal 2 — React + Vite UI (http://localhost:5173)
npm run dev:client
```

Vite automatically proxies `/api/*` requests to `http://localhost:5000`.

---

## Testing & Production Build

Run backend automated tests:

```bash
npm test
```

Build the React frontend for production:

```bash
npm run build:client
```

When `NODE_ENV=production`, the Express server automatically serves the built static assets from `client/dist`.

---

## REST API Reference

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | API & MySQL database health check |
| `GET` | `/api/students` | List students (`search`, `department`, `status`, `semester`, `sortBy`, `sortOrder`, `page`, `limit`) |
| `GET` | `/api/students/stats` | Summary metrics & department breakdown |
| `GET` | `/api/students/export` | Download filtered students as CSV |
| `GET` | `/api/students/:id` | Get a single student by ID |
| `POST` | `/api/students` | Enroll a new student |
| `PUT` | `/api/students/:id` | Update an existing student |
| `DELETE` | `/api/students/:id` | Remove a student |

---

## Deployment Guide

### Option A: Full-Stack Deployment on Vercel (+ Hosted MySQL)

This repository includes a root [`vercel.json`](vercel.json) and serverless API entrypoint ([`api/index.js`](api/index.js)) so Vercel serves both the React Vite frontend (`client/dist`) and the Express `/api/*` backend from a single Vercel project:

1. Provision a free hosted MySQL database (e.g., **Aiven for MySQL**, **Railway MySQL**, or **TiDB Cloud Serverless**).
2. In your Vercel Project **Settings → Environment Variables**, add:
   - `DATABASE_URL` = `<your-mysql-connection-url>`
   - `DB_SSL` = `true`
   - `AUTO_INIT_DB` = `true`
3. Keep **Root Directory** at `.` (repository root) and redeploy.

### Option B: Single-Service Deployment on Render (+ Hosted MySQL)

1. Provision a free MySQL database (e.g., **Aiven for MySQL**, **Railway MySQL**, or **TiDB Cloud Serverless**).
2. Push this repository to GitHub.
3. On **Render**, create a **New Blueprint** (uses `render.yaml`) or a **New Web Service**:
   - **Build Command**: `npm --prefix server install && npm --prefix client install && npm --prefix client run build`
   - **Start Command**: `npm --prefix server start`
   - **Environment Variables**:
     - `NODE_ENV=production`
     - `AUTO_INIT_DB=true`
     - `DATABASE_URL=<your-mysql-connection-url>`
     - `DB_SSL=true`
     - `CLIENT_URL=*`
4. Optionally run `npm --prefix server run seed` once via the Render shell (or connect remotely) to load the 10 sample students.

### Option C: Split Deployment (Vercel Frontend + Render/Railway Backend)

- Deploy `server/` on Render or Railway with `CLIENT_URL=https://your-vercel-app.vercel.app`.
- Deploy `client/` on Vercel with root directory `client` and `VITE_API_URL=https://your-api-url.onrender.com/api`.
