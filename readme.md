<div align="center">

  <h1 align="center">LessTaxi HR</h1>

  <p align="center">
    <strong>Role-Based Mini HR &amp; Employee Attendance Management System</strong>
  </p>

  <p align="center">
    <a href="https://your-vercel-url.vercel.app"><strong>Live Demo »</strong></a>
    &nbsp;·&nbsp;
    <a href="https://hr-attendance-o3yd.onrender.com/api/health">API Health</a>
    &nbsp;·&nbsp;
    <a href="#-key-features">Features</a>
    &nbsp;·&nbsp;
    <a href="#-architecture">Architecture</a>
    &nbsp;·&nbsp;
    <a href="#-getting-started">Local Setup</a>
  </p>

  <p align="center">
    <img src="https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js" />
    <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
    <img src="https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
    <img src="https://img.shields.io/badge/Zod-Validation-3E67B1?style=for-the-badge&logo=zod&logoColor=white" alt="Zod" />
  </p>
</div>

---

## 📖 Overview

**LessTaxi HR** is a full-stack Role-Based Access Control (RBAC) HR and Employee Attendance Management platform engineered with clean layered architecture and production-grade security. Pairing a **Next.js (App Router, TypeScript)** frontend with a modular **Node.js / Express** and **MongoDB Atlas** backend, it provides strict Admin/Employee role isolation, mandatory first-login password resets, server-timestamped multi-session attendance tracking, and monthly attendance reporting.

- 🔗 **Live Frontend (Vercel):** [https://your-vercel-url.vercel.app](https://your-vercel-url.vercel.app)
- 🔗 **Live Backend API (Render):** [https://hr-attendance-o3yd.onrender.com/api/health](https://hr-attendance-o3yd.onrender.com/api/health)

> *Note: The backend is hosted on Render's free tier and may take ~30–50 seconds to wake up on the initial request after inactivity.*

---

## 🔐 Demo Credentials

Use the seeded accounts below to test both roles immediately on the live deployment:

| Role | Email | Password | Access Scope |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@lesstaxi.com` | `Admin@123` | Employee CRUD, search, soft deactivation & monthly reports |
| **Employee** | `employee@lesstaxi.com` | `Employee@123` | Daily check-in/check-out, multi-session tracking & history |

---

## ✨ Key Features

### 🛡️ Authentication, RBAC & Security Controls
- **JWT + bcrypt Authentication:** Stateless `Authorization: Bearer <token>` authentication paired with salted bcrypt password hashing.
- **Strict Role Isolation (`ADMIN` vs `EMPLOYEE`):** Enforced across both backend router middlewares (`protect`, `authorize`) and frontend nested layout guards (`ProtectedRoute`).
- **Mandatory First-Login Password Reset:** Newly created employees receive a cryptographically generated temporary password (`mustChangePassword: true`). Server-side middleware (`requirePasswordChanged`) blocks all non-auth API calls (`403 PASSWORD_CHANGE_REQUIRED`) until a permanent password is set.
- **Real-Time Account Deactivation:** Every authenticated request verifies `user.status === "ACTIVE"` against MongoDB, immediately revoking active sessions when an Admin deactivates an employee while preserving historical attendance records.

### 👥 Admin Portal — Employee Management & Reporting
- **Employee Directory & Debounced Search:** Full CRUD management with 300ms debounced live search by employee name, auto-generated `EMP-XXX` IDs, and full profile views.
- **One-Time Temporary Password Handoff:** Displays newly generated employee credentials in a dedicated copy-ready modal immediately upon account creation.
- **Soft Deactivation:** Deactivates accounts without deleting historical records, keeping past attendance reports intact.
- **Monthly Attendance Reports:** Filter by employee, month, and year to inspect total days worked, total monthly hours (formatted & decimal), daily session breakdowns, and safely flagged in-progress (`OPEN`) sessions.

### ⏱️ Employee Portal — Session-Based Attendance
- **Server-Side Timestamps & Timezone Safety:** All `checkInTime` and `checkOutTime` values are generated strictly on the server (`new Date()`) and grouped by `Asia/Colombo` local date (`YYYY-MM-DD`) to prevent UTC date-shift bugs and client clock spoofing.
- **Multiple Sessions Per Day:** Supports multiple check-in/check-out cycles within the same day (e.g., morning and evening shifts) with automatic daily total calculation.
- **Double-Layer Race-Condition Prevention:** Prevents duplicate open sessions via both service-level validation and a MongoDB partial unique index that allows only one `OPEN` session per employee.
- **Today's Activity & Attendance History:** State-driven Check-In/Check-Out action cards paired with a date-grouped personal attendance history table.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 16 (App Router, Turbopack), TypeScript, Tailwind CSS, Lucide Icons |
| **Backend** | Node.js, Express.js (Layered MVC + Service Layer), Zod |
| **Authentication & Security** | JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, CORS, Helmet |
| **Database** | MongoDB Atlas, Mongoose ODM (Compound & Partial Unique Indexes) |
| **Deployment** | Vercel (Frontend), Render (Backend Web Service) |

---

## 🧱 Architecture

```text
hr-attendance/
├── backend/                          # Express REST API (MVC + Service Layer)
│   └── src/
│       ├── config/                   # MongoDB Atlas connection setup
│       ├── controllers/              # HTTP request/response handlers
│       ├── middlewares/              # protect, authorize, requirePasswordChanged, validate, errorHandler
│       ├── models/                   # User & AttendanceSession Mongoose schemas
│       ├── routes/                   # /api/auth, /api/employees, /api/attendance, /api/reports
│       ├── services/                 # Core business logic & aggregations
│       ├── utils/                    # AppError, JWT, passwordGenerator, dateUtils, seed script
│       ├── validators/               # Zod request body & query schemas
│       ├── app.js                    # Express app, security middleware & route mounting
│       └── server.js                 # Database bootstrap & HTTP server entrypoint
└── frontend/                         # Next.js App Router (TypeScript + Tailwind)
    └── src/
        ├── app/
        │   ├── login/                # Sign-in page
        │   ├── change-password/      # Enforced first-login password reset page
        │   ├── admin/                # Admin layout + employees, [id] profile & reports pages
        │   └── employee/             # Employee layout + dashboard & history pages
        ├── components/               # ProtectedRoute guard & responsive AppShell
        ├── context/                  # AuthContext with server-synced session hydration
        ├── lib/                      # Centralized Fetch API client & ApiError handler
        └── types/                    # Shared TypeScript interfaces
```

---

## 📡 API Overview

| Group | Method & Endpoint | Access | Description |
| --- | --- | --- | --- |
| **Health** | `GET /api/health` | Public | API status check |
| **Auth** | `POST /api/auth/login` | Public | Authenticate user & issue JWT |
| **Auth** | `POST /api/auth/change-password` | Authenticated | Update temporary or current password |
| **Auth** | `GET /api/auth/me` | Authenticated | Hydrate current user profile & status |
| **Auth** | `POST /api/auth/logout` | Authenticated | Logout handler |
| **Employees** | `GET /api/employees?search=` | `ADMIN` | List & search employees |
| **Employees** | `POST /api/employees` | `ADMIN` | Create employee & return temp password |
| **Employees** | `GET /api/employees/:id` | `ADMIN` | Get full employee profile |
| **Employees** | `PATCH /api/employees/:id` | `ADMIN` | Update employee details |
| **Employees** | `PATCH /api/employees/:id/deactivate` | `ADMIN` | Soft-deactivate employee account |
| **Attendance** | `POST /api/attendance/check-in` | `EMPLOYEE` | Start a new server-timestamped session |
| **Attendance** | `POST /api/attendance/check-out` | `EMPLOYEE` | Close active session & compute duration |
| **Attendance** | `GET /api/attendance/today` | `EMPLOYEE` | Get live status, today's sessions & total |
| **Attendance** | `GET /api/attendance/history` | `EMPLOYEE` | Get date-grouped personal history |
| **Reports** | `GET /api/reports/attendance` | `ADMIN` | Monthly report (`?employeeId=&year=&month=`) |

---

## 🚀 Getting Started

### Prerequisites

* **Node.js** 20.9+ and **npm**
* **MongoDB Atlas** cluster (or local MongoDB instance)

### 1. Clone the Repository

```bash
git clone https://github.com/Sashin517/hr-attendance.git
cd hr-attendance
```

### 2. Backend Setup (Express + MongoDB)

```bash
cd backend
npm install
```

Create a `.env` file inside `backend/`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:3000
APP_TIMEZONE=Asia/Colombo
```

Seed the initial Admin and Employee accounts, then start the server:

```bash
npm run seed
npm run dev
```

### 3. Frontend Setup (Next.js)

```bash
cd ../frontend
npm install
```

Create a `.env.local` file inside `frontend/`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🗺️ Implementation Checklist & Roadmap

* [x] JWT + bcrypt authentication & server-synced session hydration
* [x] Enforced first-login temporary password reset flow
* [x] Strict RBAC isolation (`ADMIN` / `EMPLOYEE`) on API & UI layers
* [x] Admin employee CRUD, debounced search, profile view & soft deactivation
* [x] Employee check-in/check-out with server timestamps & multi-session support
* [x] Admin monthly attendance report with daily breakdowns & open-session safety
* [x] Production deployment on Render (Backend) & Vercel (Frontend)
* [ ] CSV / PDF export for monthly attendance reports
* [ ] Leave request & approval workflow
* [ ] Automated email dispatch for onboarding temporary credentials

---

## 👨‍💻 Author

**Sashin Deemantha** — Full-Stack Developer & UI/UX Designer

* Live Demo: [https://your-vercel-url.vercel.app](https://your-vercel-url.vercel.app)
* Built with Next.js, TypeScript, Node.js, Express, and MongoDB Atlas.