# PHL2B7A — Bug Fixing & Debugging (CourseMaster)

Bug-fixed version of **CourseMaster**, an e-learning platform with a React frontend and an Express + MongoDB backend. Submitted for the Programming Hero Level 2 (Batch 7) *Bug Fixing & Debugging* assignment by **Najmul Hasan**.

| Folder | Stack | Upstream |
|---|---|---|
| [`frontend/`](frontend/README.md) | React 19, Vite, Redux Toolkit, Tailwind CSS + DaisyUI | Pullock4981/courseMaster_frontEnd |
| [`backend/`](backend/README.md) | Node.js, Express 5, MongoDB/Mongoose, JWT, Zod | Pullock4981/courseMaster_Backend |

Both projects were imported with `git subtree`. The original upstream commits are kept unchanged. Each bug fix is its own commit and references its bug ID.

Full bug report with reproduction steps: https://docs.google.com/document/d/1wiiVVfACGmovDPR-u_f4t6axQDX35RhBHxxPkkH3OJ0/edit?usp=sharing

## Run locally

Requirements: Node.js 20+, MongoDB (local or Atlas).

```bash
# Backend — http://localhost:5000
cd backend
npm ci
cp .env.example .env        # set MONGODB_URI and JWT_SECRET
npm run seed                # optional: sample courses and local dev accounts
npm run dev

# Frontend — http://localhost:5173 (in a second terminal)
cd frontend
npm ci
echo "VITE_API_BASE_URL=http://localhost:5000/api" > .env
npm run dev
```

## Bug fix summary

21 bugs fixed: 17 in the backend and 4 in the frontend. There is also one unnumbered CORS hardening fix.

| ID | Area | Fix |
|---|---|---|
| BUG-001 | backend · auth | Login verifies passwords with `bcrypt.compare` instead of plaintext equality |
| BUG-002 | backend · auth | Invalid or expired JWT returns `401` instead of falling through to the handler |
| BUG-003 | backend · enrollments | Inverted "already enrolled" check corrected |
| BUG-004 | backend · quiz | Score percentage out of 100 (was ×10); `answers` must be an array |
| BUG-005 | backend · enrollments | `enrollment.save()` awaited in `completeLesson` |
| BUG-006 | backend · enrollments | Lesson completion restricted to the enrollment owner (IDOR) |
| BUG-007 | backend · auth | Role derived on the server; admin requires a valid `ADMIN_REGISTRATION_KEY` |
| BUG-008 | backend · auth | Banned users blocked at login and `/auth/me` |
| BUG-009 | backend · admin | `?courseId=` filter on admin assignment list now applied |
| BUG-010 | backend · validation | Zod v4 `issues` mapped to `{ field, message }` |
| BUG-011 | backend · config | `.env.example` lists backend variables (it listed frontend ones) |
| BUG-012 | frontend · auth | Token saved under the key it is read from; `Bearer` header sent |
| BUG-013 | frontend · enrollments | `fetchMyEnrollments` stores the payload array |
| BUG-014 | frontend · routing | `ProtectedRoute` bypass removed; failed verification logs out |
| BUG-015 | frontend · auth | Hard-coded JWT "Dev Bypass" panel and nav links removed |
| BUG-016 | backend · auth | Current role and ban status loaded from the DB on every request |
| BUG-017 | backend · courses | Regex metacharacters escaped in course search |
| BUG-018 | backend · admin | Assignment review validates status enum and grade 0–100 |
| BUG-019 | backend · courses | Negative prices rejected; validators run on course update |
| BUG-020 | backend · assignments | Answer required, links must be http(s), lesson must belong to course |
| BUG-021 | backend · admin | Deleting a course/user cascades to enrollments and submissions |
| — | backend · CORS | Custom header no longer overrides allowed methods; `cors()` configured explicitly |

Details for each bug are in the [backend](backend/README.md#bug-fix-summary) and [frontend](frontend/README.md#bug-fix-summary) READMEs.
