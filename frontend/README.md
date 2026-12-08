# CourseMaster — Frontend

React frontend for **CourseMaster**, an e-learning platform. Students browse and enroll in courses, watch lessons, submit assignments and take quizzes. Admins manage courses, enrollments, assignment reviews and analytics.

- Upstream live demo: https://course-master4981.netlify.app/
- Upstream walkthrough video: https://drive.google.com/file/d/1vjMrBxr0-7xqjxMX2EBEBw30D_av1pOu/view

## Tech stack

- React 19 + Vite
- Redux Toolkit
- React Router DOM
- Tailwind CSS + DaisyUI
- Axios

## Setup

```bash
npm ci
cp .env.example .env    # then set VITE_API_BASE_URL
npm run dev             # http://localhost:5173
```

Other scripts:

| Command | Purpose |
|---|---|
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | ESLint |

### Environment variables

| Variable | Required | Example |
|---|---|---|
| `VITE_API_BASE_URL` | yes | `http://localhost:5000/api` |

For production, point it at your deployed backend, including the `/api` suffix.

### Test accounts

Run `npm run seed` in `backend/` to create local development accounts. The seed script prints their credentials. Don't reuse them on a public deployment.

## Project structure

```
src/
├── components/        # CourseCard, Home sections, shared Navbar/Footer/Logo
├── layouts/           # Page layouts
├── pages/
│   ├── admin/         # Admin dashboard pages
│   ├── CoursePlayer/  # Lesson player
│   ├── CousrseDetails/# Course details
│   ├── Home/          # Course listing
│   ├── Login/         # Login
│   ├── Register/      # Registration
│   └── student/       # Student dashboard
├── routes/            # ProtectedRoute
├── services/          # Axios instance and API calls
├── store/             # Redux store and slices
└── utils/             # Token helpers
```

## Authentication flow

1. Login/register stores the JWT in `localStorage` under `token` (`utils/auth.js`).
2. The Axios interceptor sends `Authorization: Bearer <token>` (`services/api.js`).
3. `ProtectedRoute` verifies the token with `GET /auth/me`. If verification fails, it clears the token and redirects to `/login`.

## Features

**Public:** course listing with search, sort, filter and pagination; course details; register and login.

**Student:** enroll in courses; YouTube lesson player; mark lessons complete; track progress; submit assignments (text or link); take quizzes and see scores immediately.

**Admin:** create, update and delete courses and syllabus; manage batches; view enrollments; review and grade assignments; manage users; view analytics.

The API reference is in [`../backend/README.md`](../backend/README.md#api-reference).

## Deployment

The app is a static SPA. `vercel.json` rewrites every route to `index.html`, and Netlify needs the equivalent redirect rule. Set `VITE_API_BASE_URL` in the hosting provider's environment before you build.

---

## Bug fix summary

| ID | Issue | Fix | Files |
|---|---|---|---|
| BUG-012 | Token was saved under `user_token` but read from `token`, so the user never stayed logged in. The API also sent the raw token with no `Bearer` prefix. | `saveToken` writes `token`; the interceptor sends `Bearer <token>` | `utils/auth.js`, `services/api.js` |
| BUG-013 | `fetchMyEnrollments` stored `action.payload.data`, which was `undefined`. The student dashboard was empty or crashed. | Store the payload array, defaulting to `[]` | `store/slices/enrollmentSlice.js` |
| BUG-014 | `ProtectedRoute` could be bypassed with `?bypass=true` or `localStorage.dev_bypass`. It also allowed access when token verification failed. | Bypass removed; failed verification clears the token and redirects to `/login` | `routes/ProtectedRoute.jsx` |
| BUG-015 | The login page shipped hard-coded JWTs and a "Dev Bypass" panel granting student and admin portal access. The Navbar had matching links. | Panel and links removed | `pages/Login/Login.jsx`, `components/shared/Navbar.jsx` |

Verified with `npm run build`. ESLint reports no new errors in the changed files; the upstream codebase still has pre-existing lint errors outside this assignment's scope.
