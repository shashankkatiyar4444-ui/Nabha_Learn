# NABHA LEARN

A locally runnable bilingual (English/Hindi) learning platform for students and teachers. It uses Node.js 20+, Express 5, MongoDB/Mongoose, JWT, bcryptjs, express-validator, Helmet and Socket.IO. The frontend is a responsive Bootstrap 5.3 single-page app in vanilla JavaScript.

## Run locally

Requirements: Node.js 20 or newer and MongoDB Community Server (or Docker). No paid services or external API keys are needed. Bootstrap and the optional font are loaded from public CDNs; the application itself and all data run locally.

1. Copy `.env.example` to `.env` and set a long random `JWT_SECRET`.
2. Start MongoDB locally, or run `docker compose up -d mongo`.
3. Install and seed: `npm install` then `npm run seed`.
4. Start: `npm start` (or `npm run dev` for watch mode).
5. Open [http://localhost:3000](http://localhost:3000).

Seeded account password for all logins: `Learn@123`.

Teacher accounts:

| Coverage | Email |
|---|---|
| All subjects | `teacher@nabha.local` |
| Mathematics | `mathematics.teacher@nabha.local` |
| Science | `science.teacher@nabha.local` |
| English | `english.teacher@nabha.local` |
| Hindi | `hindi.teacher@nabha.local` |
| Social Studies | `social-studies.teacher@nabha.local` |

There are five student logins for each subject teacher. Each is assigned a class and subject; classes 11 and 12 include one student in each stream (Science, Commerce, Humanities). The all-subject teacher can see the complete roster. Subject teachers see their own five students and subject results.

| Subject teacher | Student email | Class / stream |
|---|---|---|
| Mathematics | `anaya@nabha.local` | 5 |
| Mathematics | `mira.math@nabha.local` | 5 |
| Mathematics | `arjun.math@nabha.local` | 6 |
| Mathematics | `diya.math@nabha.local` | 6 |
| Mathematics | `ishaan.math@nabha.local` | 7 |
| Science | `kabir@nabha.local` | 7 |
| Science | `meera.science@nabha.local` | 8 |
| Science | `vivaan.science@nabha.local` | 8 |
| Science | `sara.science@nabha.local` | 9 |
| Science | `reyansh.science@nabha.local` | 9 |
| English | `aadhya.english@nabha.local` | 10 |
| English | `rohan.english@nabha.local` | 10 |
| English | `tara.english@nabha.local` | 11 / Science |
| English | `dev.english@nabha.local` | 11 / Commerce |
| English | `myra.english@nabha.local` | 11 / Humanities |
| Hindi | `aarav.hindi@nabha.local` | 12 / Science |
| Hindi | `kiara.hindi@nabha.local` | 12 / Commerce |
| Hindi | `ayaan.hindi@nabha.local` | 12 / Humanities |
| Hindi | `saanvi.hindi@nabha.local` | 5 |
| Hindi | `kabir.hindi@nabha.local` | 6 |
| Social Studies | `nisha.social@nabha.local` | 7 |
| Social Studies | `advik.social@nabha.local` | 8 |
| Social Studies | `pari.social@nabha.local` | 9 |
| Social Studies | `krish.social@nabha.local` | 10 |
| Social Studies | `anvi.social@nabha.local` | 10 |

`npm run seed` resets users, lessons, quiz results, and lesson completion records in the configured database before inserting these demo accounts and 26 lessons. Use only against a local/demo database.

To add or refresh the class roster in an existing database **without deleting quiz results or lesson completions**, run `npm run seed:roster`. This repeatable command provisions the master and subject teachers plus the 25 assigned student accounts.

## Features

- Student/teacher roles; student registration captures class and subject, and requires a Science, Commerce, or Humanities stream for classes 11 and 12. Teacher accounts are provisioned by the seed/admin process.
- Teacher self-registration is available with a private invite code configured by the local administrator in `TEACHER_INVITE_CODE`; new self-registered teachers receive all-subject dashboard access.
- Lesson catalog across Mathematics, Science, English, Hindi and Social Studies. Lesson text, question prompts, options and explanations have English and Hindi variants.
- Students can mark lessons complete and track their completion bar. Teachers can see total class completions and each student's completed lesson count.
- Server-scored lesson quizzes, randomized practice, and student progress dashboard.
- Teacher dashboard with student roster, recent class results, class average and subject statistics.
- JWT-authenticated Socket.IO classroom chat; the server rejects blank or over-300-character messages.
- Language toggle updates page copy and lesson content immediately; light/dark theme persists in the browser.
- Text-to-speech uses the browser speech engine when available. It does not require an audio service.

## API

All HTTP routes use `/api`. Responses use `{ "success": boolean, "message": string, "data": ... }`; validation errors include an `errors` array. Send `Authorization: Bearer <token>` for protected routes.

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | Server and database status |
| POST | `/api/auth/register` | Public | Create a student with class/subject/stream, or a teacher with `role: "teacher"` and a valid `teacherCode` |
| POST | `/api/auth/login` | Public | Get JWT and profile |
| GET | `/api/auth/me` | Signed in | Current profile |
| GET | `/api/lessons` | Signed in | List/filter lessons (`subject`, `q`) |
| GET | `/api/lessons/:id` | Signed in | Lesson and quiz |
| POST | `/api/lessons/:id/complete` | Student | Mark a lesson complete (idempotent) |
| POST | `/api/lessons/:id/quiz` | Student | Submit answer indexes for server scoring |
| GET | `/api/practice/random?count=5` | Student | Random practice questions (count 1–20) |
| POST | `/api/practice/submit` | Student | Submit `{answers:[{lessonId,questionIndex,answer}]}` |
| GET | `/api/progress` | Student | Own results and summary |
| GET | `/api/teacher/dashboard` | Teacher | Students, results and statistics |

Socket.IO uses the same origin at `/socket.io`. Pass the token as `io({auth:{token}})` and emit `chat:send` with `{text}`. Events are `chat:message` and `chat:error`.

## Manual test checklist (18 scenarios)

1. Start MongoDB and verify `GET /api/health` reports `connected`.
2. Run the seed script and verify the master teacher, five subject teachers, and 25 student logins are available; classes 5–10 have at least two students each and classes 11–12 cover all three streams.
3. Verify the lesson catalog contains 26 lessons across five subjects.
4. Register a student with a valid class and subject (plus a stream in class 11 or 12) and verify a JWT is returned.
5. Try registration with a malformed email and verify a 422 response.
6. Try registration with a short password and verify a 422 response.
7. Log in with a wrong password and verify a 401 response.
8. Sign in as a student and verify lessons load.
9. Filter lessons by subject and search by title.
10. Open a lesson and verify English and Hindi lesson/question content.
11. Submit a lesson quiz with correct answers and confirm the score is calculated by the server.
12. Submit too few quiz answers and verify the server rejects the submission.
13. Sign in as a student and start randomized practice; verify five questions are shown.
14. Submit practice and verify the returned score/review.
15. Mark a lesson complete; verify the student's completion count and progress bar update and the lesson card shows a completed badge.
16. Verify a missing/wrong teacher invite code is rejected and a valid code creates an all-subject teacher; call the dashboard as a student (403), then verify subject and master teacher rosters.
17. Connect Socket.IO without a token and with an expired token; both connections should be rejected.
18. In chat, verify a 300-character message is broadcast, a 301-character message is rejected, and the language/theme toggles work on desktop and mobile widths.

## Optional Docker

`docker compose up --build` starts MongoDB and the app. Then run `docker compose exec app npm run seed` and open port 3000. The app container reads the `JWT_SECRET` from the environment; set a unique value before exposing it beyond localhost.

## Notes

This is a local learning/demo app. For a public deployment, configure a strong secret, restrict CORS to the deployed origin, enable TLS, add rate limiting and account recovery, and review data retention requirements.
