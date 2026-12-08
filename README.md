# PHL2B7A — Bug Fixing & Debugging (CourseMaster)

Bug-fixed version of the CourseMaster project.

- `frontend/` — React + Vite (from Pullock4981/courseMaster_frontEnd)
- `backend/` — Express + MongoDB (from Pullock4981/courseMaster_Backend)

Each folder's README has setup steps, environment variables, and a **Bug Fix Summary**.
Full bug report: https://docs.google.com/document/d/1wiiVVfACGmovDPR-u_f4t6axQDX35RhBHxxPkkH3OJ0/edit

## Run locally

cd backend && npm ci && cp .env.example .env # set MONGODB_URI, JWT_SECRET
npm run dev
cd ../frontend && npm ci && echo "VITE_API_BASE_URL=http://localhost:5000/api" > .env
npm run dev

