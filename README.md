# Internship Recruitment Portal

A full-stack MERN application connecting students and recruiters.

## Features
- JWT-based authentication with role-based access (Student / Recruiter)
- Students: Browse jobs, search/filter, apply with cover letter, track application status
- Recruiters: Post/edit/delete jobs, view applicants, update application status

## Tech Stack
- **Frontend**: React.js, React Router, Axios
- **Backend**: Node.js, Express.js
- **Database**: MongoDB + Mongoose
- **Auth**: JWT + bcryptjs

## Project Structure
```
InternshipPortalNew/
├── backend/
│   ├── models/         # User, Job, Application
│   ├── routes/         # auth, jobs, applications
│   ├── middleware/     # JWT auth + role guard
│   └── server.js
└── frontend/
    └── src/
        ├── api/        # Axios instance
        ├── context/    # AuthContext
        ├── components/ # Navbar, ProtectedRoute
        └── pages/      # Home, Login, Register, Dashboard, JobDetail, JobForm
```

## Setup & Run

### Prerequisites
- Node.js >= 16
- MongoDB running locally on port 27017

### Backend
```bash
cd backend
npm install
# Edit .env to set your JWT_SECRET and MONGO_URI
npm run dev
```
Server runs at: http://localhost:5000

### Frontend
```bash
cd frontend
npm install
npm start
```
App runs at: http://localhost:3000

## API Endpoints

| Method | Endpoint | Access |
|--------|----------|--------|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET | /api/jobs | Public |
| GET | /api/jobs/:id | Public |
| GET | /api/jobs/recruiter/mine | Recruiter |
| POST | /api/jobs | Recruiter |
| PUT | /api/jobs/:id | Recruiter |
| DELETE | /api/jobs/:id | Recruiter |
| POST | /api/applications | Student |
| GET | /api/applications/mine | Student |
| GET | /api/applications/job/:jobId | Recruiter |
| PUT | /api/applications/:id/status | Recruiter |
