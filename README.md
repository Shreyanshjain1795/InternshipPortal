# 🎯 Internship Recruitment Portal

**Live demo:** https://internship-portal-tan.vercel.app

<img width="2880" height="1800" alt="Screenshot 2026-12-09 222334" src="https://github.com/user-attachments/assets/a446e7a2-aea6-4c1a-984c-c51b189ced13" />
<img width="2880" height="1800" alt="Screenshot 2026-12-09 223207" src="https://github.com/user-attachments/assets/c57c87a2-068a-407e-954f-0966624624b6" />
<img width="2880" height="1800" alt="Screenshot 2026-12-09 222538" src="https://github.com/user-attachments/assets/ee4c7718-dab6-4c16-a483-c2ab4ca6f719" />

A full-stack **MERN** platform that connects students and recruiters — students discover and apply to internship openings, while recruiters post jobs and manage applicants through a real application-tracking pipeline.

Built with **React 19**, **Node.js/Express**, and **MongoDB**, featuring JWT authentication with role-based access control, and **34 tests** (23 backend integration + 11 frontend component tests).

---

## ✨ Features

### 👨‍🎓 For Students
- Browse all open internships with **search** and type-based filtering
- View full job details and **apply with a cover letter**
- Track application status (`Pending → Reviewed → Accepted / Rejected`) on a personal dashboard

### 🧑‍💼 For Recruiters
- Post, edit, and delete internship listings (scoped to the owner — recruiters can't touch each other's jobs)
- View all applicants per job with student name & email
- Update applicant status through the hiring pipeline

### 🔐 Platform-wide
- **JWT authentication** with 7-day tokens, passwords hashed with **bcrypt**
- **Role-based access control** (Student / Recruiter) enforced by middleware on every protected route
- **Duplicate-application prevention** via a compound unique MongoDB index
- Public job browsing — no account needed to explore openings
- **Tested**: 34 tests (backend integration with in-memory MongoDB + frontend component tests)

## 🛠️ Tech Stack

| Layer | Technologies |
|-------|-------------|
| **Frontend** | React 19, React Router 7, Axios, Context API |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB, Mongoose 7 |
| **Auth** | JWT, bcryptjs, role-guard middleware |
| **Testing** | Jest, Supertest, mongodb-memory-server, Testing Library |

## 📐 Architecture

```
┌──────────────┐         ┌─────────────────────┐         ┌──────────────┐
│  React SPA   │  Axios   │  Express REST API   │ Mongoose│   MongoDB    │
│  (Vercel)    │ ───────► │  (Render)           │ ──────► │ (Atlas)      │
└──────────────┘  JWT     │  /api/auth           │         └──────────────┘
                          │  /api/jobs           │
                          │  /api/applications   │
                          └─────────────────────┘
```

### Project Structure
```
├── backend/
│   ├── models/           # User, Job, Application (Mongoose schemas)
│   ├── routes/           # auth, jobs, applications
│   ├── middleware/       # JWT auth + role guard
│   ├── tests/            # Jest + Supertest integration tests
│   ├── jest.config.js
│   ├── .env.example
│   └── server.js
└── frontend/
    ├── src/
    │   ├── api/          # Axios instance (baseURL from REACT_APP_API_URL)
    │   ├── context/      # AuthContext (login state, JWT in localStorage)
    │   ├── components/   # Navbar, ProtectedRoute
    │   └── pages/        # Home, Login, Register, Dashboard, JobDetail, JobForm
    └── .env.example
```

## 🚀 Quick Start (Local)

### Prerequisites
- Node.js ≥ 16
- MongoDB running locally (or use an [Atlas](https://www.mongodb.com/atlas) free cluster)

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env          # then edit MONGO_URI + JWT_SECRET
npm run dev
```
Server: http://localhost:5000

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env           # default points to the local backend
npm start
```
App: http://localhost:3000

### 3. Run the tests
```bash
# Backend integration tests (in-memory MongoDB, no local DB required)
cd backend && npm test
```
```
Test Suites: 3 passed, 3 total
Tests:       23 passed, 23 total
```
```bash
# Frontend component tests
cd frontend && npm test
```
```
Test Suites: 4 passed, 4 total
Tests:       11 passed, 11 total
```

## ☁️ Deployment Guide

### Database — MongoDB Atlas (free tier)
1. Create a free **M0 cluster** at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a database user, and under **Network Access** allow `0.0.0.0/0` (or your host's IPs)
3. Copy the connection string: `mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/internship-portal`

### Backend — Render (free tier)
1. New → **Web Service** → connect your GitHub repo
2. **Root directory:** `backend` · **Build command:** `npm install` · **Start command:** `npm start`
3. **Environment variables:**

   | Key | Value |
   |-----|-------|
   | `MONGO_URI` | your Atlas connection string |
   | `JWT_SECRET` | a long random string (`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`) |

4. Deploy — Render provides the health check at `GET /api/health`. Verify: `https://<your-service>.onrender.com/api/health` → `{"status":"ok"}`

### Frontend — Vercel (free tier)
1. New Project → import the GitHub repo
2. **Root directory:** `frontend` (framework auto-detected as Create React App)
3. **Environment variables:**

   | Key | Value |
   |-----|-------|
   | `REACT_APP_API_URL` | `https://<your-backend>.onrender.com/api` |
   | `DISABLE_ESLINT_PLUGIN` | `true` (CRA 5 build compatibility) |

4. Deploy → your app is live at `https://<project>.vercel.app`

## 🔌 API Reference

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/health` | Public | Service health check |
| POST | `/api/auth/register` | Public | Register (student/recruiter), returns JWT |
| POST | `/api/auth/login` | Public | Login, returns JWT |
| GET | `/api/jobs` | Public | List open jobs (`?search=&type=`) |
| GET | `/api/jobs/:id` | Public | Job details |
| GET | `/api/jobs/recruiter/mine` | Recruiter | Own job listings |
| POST | `/api/jobs` | Recruiter | Create job |
| PUT | `/api/jobs/:id` | Recruiter (owner) | Update job |
| DELETE | `/api/jobs/:id` | Recruiter (owner) | Delete job |
| POST | `/api/applications` | Student | Apply to a job (one per job) |
| GET | `/api/applications/mine` | Student | Own applications + status |
| GET | `/api/applications/job/:jobId` | Recruiter | Applicants for a job |
| PUT | `/api/applications/:id/status` | Recruiter | Update application status |

## 🧪 Testing

The backend is covered by integration tests that run against an in-memory MongoDB instance (no local DB required):

| Suite | Covers |
|-------|--------|
| `auth.test.js` | Registration (both roles), duplicate email, invalid role (400), login success/failure, bcrypt hashing, password never in API responses |
| `jobs.test.js` | Public listing (open jobs only), auth + role guards, ownership enforcement on update/delete, search filter, 404s |
| `applications.test.js` | Apply flow, duplicate-application rejection, recruiter/student role guards, applicant listing, status updates |

Frontend component tests (Jest + Testing Library):

| Suite | Covers |
|-------|--------|
| `AuthContext.test.js` | Guest default, localStorage restore, login/logout state + storage sync |
| `ProtectedRoute.test.js` | Redirect to /login, role-based redirects, allowed-role rendering |
| `Navbar.test.js` | Guest vs student vs recruiter menus, logout clears session |
| `App.test.js` | Root route smoke test |

## 🗺️ Roadmap

- [ ] Resume (PDF) upload with applications
- [ ] Recruiter email notifications on new applicants
- [ ] Job deadline handling & auto-close
- [ ] Pagination on job listings

## 📄 License

MIT
