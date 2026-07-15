# WorkLog

A digital replacement for BRCM College of Business Administration's paper
**Student Diary (Log) Weekly Recording** and **Weekly Attendance Log** forms.
Students fill in one form per week; faculty review and approve it; anyone can
export a PDF that looks like the original paper form for printing/submission.

---

## 1. What's included

- **Student dashboard** — profile summary, a week-by-week progress strip, and quick actions (fill this week, view previous logs, download a PDF).
- **Weekly Diary form** — Week No., date range, Tasks Assigned, Activities Performed, Key Learnings, Additional Remarks, and a supervisor signature (draw or upload).
- **Weekly Attendance Log** — Monday–Saturday rows with in/out time, auto-calculated daily and weekly hours, plus student and industry-mentor signatures.
- **Draft → Submit → Approve workflow** — students can save drafts and edit freely; submitting locks the log; faculty approve it.
- **Faculty dashboard** — list of all students, drill into any student's logs, review a log's diary + attendance, download the PDF, and approve.
- **PDF export** — a print-ready two-page PDF (diary page + attendance page) generated server-side with `pdf-lib`, laid out to mirror the original paper form.

## 2. Tech stack

| Layer     | Choice                                              |
|-----------|------------------------------------------------------|
| Frontend  | React + Vite + Tailwind CSS + React Router           |
| Backend   | Node.js + Express                                    |
| Database  | PostgreSQL via Prisma ORM                            |
| Auth      | JWT + bcrypt password hashing                        |
| PDF       | pdf-lib                                              |
| Signature | react-signature-canvas (draw) + file upload          |

## 3. Folder structure

```
worklog/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma        # Users, Students, WeeklyLogs, Attendance, Signatures
│   │   └── seed.js              # Demo student + faculty accounts
│   └── src/
│       ├── config/db.js         # Prisma client singleton
│       ├── middleware/          # JWT auth guard, role guard, error handler
│       ├── controllers/         # auth, student, weeklyLog, attendance, faculty, pdf
│       ├── routes/              # one router per resource + combined index
│       ├── utils/               # asyncHandler, ApiError, validators, hours math, pdfGenerator
│       ├── app.js                # Express app (middleware + routes)
│       └── server.js             # process entry point
└── frontend/
    └── src/
        ├── api/                  # axios calls per resource
        ├── components/
        │   ├── ui/               # Button, Card, Input, TextArea, Badge, Modal
        │   ├── layout/           # Navbar, ProtectedRoute
        │   ├── SignaturePad.jsx
        │   ├── AttendanceTable.jsx
        │   └── WeekProgressStrip.jsx
        ├── hooks/useAuth.jsx      # auth context (login/register/logout)
        ├── pages/
        │   ├── Login.jsx, Register.jsx, NotFound.jsx
        │   ├── student/           # Dashboard, WeeklyDiaryForm, PreviousLogs
        │   └── faculty/           # Dashboard, StudentLogs, LogView
        ├── utils/                 # date + hours helpers
        └── App.jsx, main.jsx
```

## 4. Database schema (Prisma)

- **User** — login account (`email`, `passwordHash`, `role: STUDENT | FACULTY`).
- **Student** — 1:1 with User; `name`, `company`, `internshipStart/End`, `totalWeeks`.
- **WeeklyLog** — one per (student, weekNumber); diary fields + `status: DRAFT | SUBMITTED | APPROVED`.
- **Attendance** — one row per weekday per WeeklyLog; `inTime`/`outTime` (HH:MM) and a server-computed `totalHours`.
- **Signature** — one per (WeeklyLog, role) where role is `SUPERVISOR | STUDENT | MENTOR`; stores a base64 PNG.

Foreign keys cascade on delete (deleting a student removes their logs; deleting a log removes its attendance rows and signatures).

## 5. Local setup

### Prerequisites
- Node.js 18+
- A PostgreSQL database (local install, or a free instance on [Neon](https://neon.tech), [Supabase](https://supabase.com), or Render)

### Backend

```bash
cd backend
cp .env.example .env       # then edit DATABASE_URL and JWT_SECRET
npm install
npx prisma migrate dev --name init   # creates tables in your database
npm run seed                          # optional: creates demo accounts
npm run dev                           # starts the API on http://localhost:5000
```

Demo accounts created by `npm run seed`:
- Student — `student@brcm.edu` / `student123`
- Faculty — `faculty@brcm.edu` / `faculty123`

### Frontend

```bash
cd frontend
cp .env.example .env        # VITE_API_URL should point at your backend
npm install
npm run dev                 # starts the app on http://localhost:5173
```

Open `http://localhost:5173`, log in with a demo account (or register a new one), and you're in.

## 6. API reference

All routes are prefixed with `/api`. Protected routes require `Authorization: Bearer <token>`.

| Method | Route                                   | Who      | Purpose                              |
|--------|------------------------------------------|----------|---------------------------------------|
| POST   | `/auth/register`                         | Public   | Create a student or faculty account   |
| POST   | `/auth/login`                            | Public   | Log in, returns a JWT                 |
| GET    | `/auth/me`                               | Any      | Current user                          |
| GET    | `/students/me`                           | Student  | Dashboard profile + stats             |
| PUT    | `/students/me`                           | Student  | Update profile / internship details   |
| POST   | `/weekly-logs`                           | Student  | Create a weekly log (+ optional attendance) |
| GET    | `/weekly-logs`                           | Student  | List my logs                          |
| GET    | `/weekly-logs/:id`                       | Owner/Faculty | Get one log                     |
| PUT    | `/weekly-logs/:id`                       | Student  | Update a draft log                    |
| DELETE | `/weekly-logs/:id`                       | Student  | Delete a draft log                    |
| POST   | `/weekly-logs/:id/submit`                | Student  | Lock and submit for approval          |
| GET    | `/weekly-logs/:id/attendance`            | Owner/Faculty | Get attendance rows              |
| PUT    | `/weekly-logs/:id/attendance`            | Student  | Bulk save Mon–Sat attendance rows     |
| POST   | `/weekly-logs/:id/signature`             | Student  | Save a drawn/uploaded signature       |
| GET    | `/weekly-logs/:id/pdf`                   | Owner/Faculty | Download the generated PDF        |
| GET    | `/faculty/students`                      | Faculty  | List all students + progress          |
| GET    | `/faculty/students/:studentId/logs`      | Faculty  | A student's logs                      |
| GET    | `/faculty/logs/:id`                      | Faculty  | Review one log                        |
| GET    | `/faculty/logs/:id/pdf`                  | Faculty  | Download the PDF                      |
| PUT    | `/faculty/logs/:id/approve`              | Faculty  | Approve a submitted log               |

### Validation notes
- `weekNumber`, `dateFrom`/`dateTo`, `tasksAssigned`, `activitiesPerformed` are required to create a log; `dateFrom` must be ≤ `dateTo`.
- Attendance `inTime`/`outTime` must be `HH:MM` 24-hour strings; `totalHours` is always recalculated server-side, never trusted from the client.
- A log can only be edited or deleted while its status is `DRAFT`; submitting requires a supervisor signature first.
- Duplicate week numbers for the same student are rejected (one log per week).

## 7. Deployment

**Backend → Render**
1. Push this repo to GitHub.
2. Create a new **Web Service** on Render pointed at `backend/`.
3. Build command: `npm install && npx prisma generate`. Start command: `npm start`.
4. Add environment variables from `backend/.env.example` (use Render's managed Postgres, or an external one, for `DATABASE_URL`).
5. Run `npx prisma migrate deploy` once (Render's shell, or a one-off job) to create tables.

**Frontend → Vercel**
1. Import the repo, set the project root to `frontend/`.
2. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
3. Add `VITE_API_URL` pointing at your deployed Render backend's `/api` URL.

## 8. Notes on scope

This was built to replicate the two paper forms as closely as possible while
making entry easier — it intentionally does not add features the brief didn't
ask for (no notifications, comments, file attachments beyond the signature
image, etc.). The PDF export mirrors the original headings, spacing, and
Monday–Saturday attendance table so it can be printed and submitted as-is.
