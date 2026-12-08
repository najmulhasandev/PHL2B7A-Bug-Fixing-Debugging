# CourseMaster — Backend API

REST API for **CourseMaster**, an e-learning platform. It handles authentication, courses, enrollments, assignments, quizzes, user management and admin analytics.

Upstream walkthrough video: https://drive.google.com/file/d/1vjMrBxr0-7xqjxMX2EBEBw30D_av1pOu/view

## Tech stack

- Node.js + Express 5
- MongoDB + Mongoose
- JWT authentication, bcrypt password hashing
- Zod request validation
- Nodemailer (optional welcome email)

## Setup

```bash
npm ci
cp .env.example .env    # set MONGODB_URI and JWT_SECRET
npm run seed            # optional: sample courses and local dev accounts
npm run dev             # http://localhost:5000 (nodemon)
```

| Command | Purpose |
|---|---|
| `npm run dev` | Development server with auto-restart |
| `npm start` | Production server |
| `npm run seed` | Reset and seed the database (prints the dev account credentials) |

The seeded accounts are for local development only. Change or remove them before you deploy.

### Environment variables

| Variable | Required | Description |
|---|---|---|
| `MONGODB_URI` | yes | MongoDB connection string |
| `JWT_SECRET` | yes | Secret used to sign JWTs; use a long random string |
| `PORT` | no | Server port (default `5000`) |
| `NODE_ENV` | no | `development` or `production` |
| `ADMIN_REGISTRATION_KEY` | no | Enables admin self-registration. Without it, admin registration is disabled. |
| `ADMIN_EMAIL` | no | Email for the seeded admin account |
| `EMAIL_SERVICE`, `EMAIL_USER`, `EMAIL_PASSWORD` | no | Welcome email (for Gmail, use an App Password) |
| `FRONTEND_URL` | no | Frontend URL used in emails |

If email isn't configured, registration still works and no welcome email is sent.

## API reference

Base URL: `http://localhost:5000/api`

Protected routes need `Authorization: Bearer <token>`. On every request the server reloads the user's current role and ban status from the database. A banned or deleted user gets `401` or `403` even if their token is still valid.

Error responses look like `{ "message": "..." }`. Validation errors also include `errors: [{ field, message }]`.

### Auth — `/api/auth`

| Method | Path | Auth | Notes |
|---|---|---|---|
| POST | `/register` | — | `{ name, email, password, adminKey? }`. Role is always `student` unless `adminKey` matches `ADMIN_REGISTRATION_KEY`. A wrong key fails the registration. |
| POST | `/login` | — | `{ email, password }`. Banned accounts are rejected. |
| GET | `/me` | user | Current user |

### Courses — `/api/courses`

| Method | Path | Notes |
|---|---|---|
| GET | `/` | Query: `page` (1), `limit` (8), `search` (title/instructor, matched literally), `sort` (`price_asc` \| `price_desc`), `category`, `tags` (comma-separated) |
| GET | `/:id` | Full course with syllabus |

### Enrollments — `/api/enrollments` (student)

| Method | Path | Notes |
|---|---|---|
| POST | `/:courseId` | Body `{ batchId? }`. Returns 400 if already enrolled. |
| GET | `/my` | The student's enrollments |
| PATCH | `/:enrollId/complete-lesson` | Body `{ lessonId }` (required). Only the enrollment owner can update it. |

### Assignments — `/api/assignments` (student)

| Method | Path | Notes |
|---|---|---|
| POST | `/submit` | `{ courseId, lessonId, answer, answerType: "text" \| "link" }`. The answer can't be blank, links must be http(s), and the lesson must belong to the course. |
| GET | `/my` | The student's submissions |
| GET | `/stats` | Submission stats |

### Quizzes — `/api/quizzes` (student)

| Method | Path | Notes |
|---|---|---|
| POST | `/submit` | `{ courseId, lessonId, answers: number[] }`, returns `{ total, score, percent }` |
| GET | `/my` | The student's quiz submissions |
| GET | `/stats` | Quiz stats |

### Admin — `/api/admin` (admin)

| Method | Path | Notes |
|---|---|---|
| POST | `/courses` | Create a course (`price` ≥ 0) |
| PATCH | `/courses/:id` | Update a course; schema validators run |
| DELETE | `/courses/:id` | Also deletes the course's enrollments and assignment/quiz submissions |
| GET | `/enrollments` | Query: `courseId`, `batchId` |
| GET | `/assignments` | Query: `courseId` |
| PATCH | `/assignments/:id/review` | `{ status: "submitted" \| "reviewed", reviewNotes?, grade? (0–100) }` |
| GET | `/analytics` | 30-day enrollment chart, top courses, platform totals |

### Users — `/api/users` (admin)

| Method | Path | Notes |
|---|---|---|
| GET | `/` | List users |
| PATCH | `/:id/role` | Change role |
| PATCH | `/:id/ban` | Toggle ban |
| DELETE | `/:id` | Also deletes the user's enrollments and submissions |

## Data models

**User**: `name`, `email` (unique, lowercase), `passwordHash`, `role` (`student` | `admin`), `isBanned`, timestamps.

**Course**: `title`, `description`, `instructorName`, `price` (≥ 0), `category`, `tags[]`. `syllabus[]` holds modules, each with `lessons[]` (`title`, `videoUrl`, `assignmentPrompt`, `quiz[]` of `{ question, options[], correctIndex }`). Also has `batches[]` of `{ name, startDate }`.

**Enrollment**: `student`, `course`, `batchId`, `progress { completedLessons[], percent }`. There is a unique index on `{ student, course }`.

Indexed fields: Course `title`, `instructorName`, `category`, `tags`.

## Deployment

`vercel.json` routes all requests to `api/index.js`, which is the serverless entry. Set the environment variables above in your hosting provider. `server.js` runs the same app as a long-lived process for platforms such as Railway or Render.

---

## Bug fix summary

The full report with reproduction steps is in the Google Docs bug report submitted with this assignment.

| ID | Issue | Fix |
|---|---|---|
| BUG-001 | Login compared the plaintext password to the bcrypt hash, so every login failed | `bcrypt.compare` in `auth.service.login` |
| BUG-002 | `authMiddleware` called `next()` on an invalid or expired JWT, and handlers then crashed on `req.user.id` | Return `401 Invalid or expired token` |
| BUG-003 | Enrollment check was inverted: new enrollments were rejected as "already enrolled" | Corrected condition in `enrollment.service.enrollCourse` |
| BUG-004 | Quiz percentage was multiplied by 10 (2/2 = 10%) | Multiply by 100; validate that `answers` is an array |
| BUG-005 | `enrollment.save()` wasn't awaited in `completeLesson`, so the response went out before the data was saved and save errors were unhandled | `await enrollment.save()` |
| BUG-006 | Any logged-in user could mark lessons complete on another student's enrollment (IDOR) | Ownership check against `req.user.id`; `lessonId` required |
| BUG-007 | Admin-key registration was documented but not implemented, and the service trusted a client-supplied `role` | Role derived on the server; `adminKey` validated against `ADMIN_REGISTRATION_KEY` |
| BUG-008 | Banned users could still log in and use their token | Ban enforced in `login` and `getMe` |
| BUG-009 | Admin assignments `?courseId=` filter was ignored: the controller dropped the query and the service filtered on a field that doesn't exist | Pass `req.query`; filter on `course` |
| BUG-010 | Validation errors returned `errors: undefined` because Zod v4 uses `issues` | Map `err.issues` to `{ field, message }` |
| BUG-011 | `.env.example` contained frontend variables | Replaced with the backend variables |
| BUG-016 | Role and ban status were trusted from a 30-day JWT, so demoted admins kept admin access and banned or deleted users kept API access | `authMiddleware` loads the current user from the DB on every request |
| BUG-017 | Course search used raw input as a regex: `?search=react(` threw, and regex injection was possible | Escape metacharacters, trim, cap the length |
| BUG-018 | Assignment review accepted any `status` and `grade` (e.g. `"hacked"`, `500`) | Validate the status enum and grade 0–100; `runValidators: true` |
| BUG-019 | Courses could have a negative price, and updates skipped schema validation | `min: 0` on price; `runValidators: true` on update |
| BUG-020 | Assignment submission accepted blank answers, non-URL links and lessons from other courses | Required trimmed answer, http(s) link check, lesson-in-course check |
| BUG-021 | Deleting a course or user left orphaned enrollments and submissions, which inflated analytics | Cascade delete enrollments and assignment/quiz submissions |
| — | Custom middleware overwrote `Access-Control-Allow-Methods` with `GET, POST` | Removed; `cors()` configured explicitly |

### Verification

With no MongoDB instance available, the fixes were tested against the real Express app using `supertest` with Mongoose model methods stubbed. All 32 checks pass after the fixes; 26 of them fail on the original code.
