# ApplyTrack — Job Application & Recruitment Management System

ApplyTrack is a full-stack MERN application designed to help students, graduates and job seekers manage their job and internship applications through a centralized platform.

It combines application tracking, an interactive Kanban board, recruitment scheduling, advanced search and filtering, and automated testing to simplify the recruitment process.

**Technology Stack:** MongoDB, Express.js, React.js and Node.js.

**Development Approach:** AI-assisted development with four structured Code0 development activities, implementation plan reviews and independent verification.
## Features

- Account registration, login and logout with a persistent JWT session in an HttpOnly cookie.
- User-scoped application creation, viewing, editing, deletion, and status updates.
- Dashboard with application totals, active applications, interviews, offers, and recently updated roles.
- Case-insensitive company and role search; status, priority, and employment-type filters; sorting and server-side pagination.
- Kanban board with drag-and-drop status changes and chronological status history.
- Recruitment agenda with deadline, assessment, and interview events, date and event filters, and overdue indicators.
- Input validation, ownership checks, request-origin checks, and rate-limited login and registration.

## Technology

- **Frontend:** React 18, Vite, React Router, Axios, dnd-kit, Lucide, custom CSS.
- **Backend:** Node.js, Express 4, Mongoose, MongoDB, bcryptjs, JSON Web Tokens, cookie-parser, Helmet, express-rate-limit.
- **Tests:** Node.js built-in test runner, Supertest, and mongodb-memory-server.

## Architecture

The client uses the `/api/v1` API. In development, Vite proxies `/api` requests to Express; in production, Express serves the built client and API from the same origin. Express routes and middleware dispatch to controllers, which use Mongoose models for MongoDB access.

```mermaid
flowchart LR
    User[User] --> Browser[React client]
    Browser -->|/api/v1 and HttpOnly cookie| Express[Express API]
    Browser -. development only .-> Vite[Vite dev server]
    Vite -. proxies /api .-> Express
    Express --> Routes[Routes and middleware]
    Routes --> Controllers[Controllers]
    Controllers --> Models[Mongoose models]
    Models --> MongoDB[(MongoDB)]
    Express -. production serves client/dist .-> Browser
```

### API overview

| Purpose | Routes |
|---|---|
| Authentication | `POST /api/v1/auth/register`, `/login`, `/logout`; `GET /api/v1/auth/me` |
| Dashboard and schedule | `GET /api/v1/dashboard`, `GET /api/v1/schedule` |
| Applications | `GET/POST /api/v1/applications`, `GET /api/v1/applications/board`, `GET/PATCH/DELETE /api/v1/applications/:id` |
| Health | `GET /api/v1/health` |

Application, board, schedule, and dashboard data require authentication and are scoped to the signed-in user.

## Prerequisites

- Node.js and npm.
- MongoDB running locally, or a MongoDB Atlas database URI.

## Setup

From the repository root, install all dependencies:

```sh
npm run setup
```

Create `server/.env` from the checked-in example. In PowerShell:

```powershell
Copy-Item server\.env.example server\.env
```

On macOS/Linux, use `cp server/.env.example server/.env`. Then configure `server/.env`:

```dotenv
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/applytrack
JWT_SECRET=replace_with_a_generated_random_secret
CLIENT_URL=http://localhost:5173
```

The MongoDB URI above is a local example, not a credential. Replace `JWT_SECRET` with a randomly generated secret; for example, run `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` and copy its output into your local `.env`. Never commit `.env` or real credentials. `.gitignore` excludes environment files while allowing `.env.example`.

## Run

Start the backend and frontend together from the repository root:

```sh
npm run dev
```

The API listens on `http://localhost:5000` and the Vite client on `http://localhost:5173`. To start them separately, use `npm run dev --prefix server` and `npm run dev --prefix client` in separate terminals.

For production, set `NODE_ENV=production` and `CLIENT_URL` to the public application URL in `server/.env`, then run:

```sh
npm run build
npm start
```

Express serves the production client on the configured API port (5000 by default). Production cookies require HTTPS.

## Tests and verification

Run the automated suites from the repository root:

```sh
npm test --prefix server
npm test --prefix client
```

The server tests use an isolated in-memory MongoDB and Supertest; they do not use the configured application database. The first run may download a MongoDB binary. Client schedule logic tests use Node's built-in test runner. Build the client with `npm run build`.

**Recorded verification:** 8 server tests passed and 4 client tests passed; 0 failures and 0 skipped tests. The production build succeeded, as did both recorded server syntax checks. These are automated results; Code0 did not perform manual UI testing.

## Screenshots
<img width="1530" height="950" alt="Screenshot 2026-12-19 183831" src="https://github.com/user-attachments/assets/d1e3b72b-a36f-492e-8aa1-ad2246a9472f" />
<img width="1527" height="862" alt="Screenshot 2026-12-19 184722" src="https://github.com/user-attachments/assets/e1cf470f-a4b5-4969-8bf0-d09e7e05b2b8" />
<img width="1515" height="867" alt="Screenshot 2026-12-19 184836" src="https://github.com/user-attachments/assets/df4d9244-39b5-426f-8722-dd70f814ffdc" />
<img width="1526" height="847" alt="Screenshot 2026-12-19 184856" src="https://github.com/user-attachments/assets/155949e4-6f21-47e1-9b1a-33cd43c0d1ba" />
<img width="1523" height="938" alt="Screenshot 2026-12-19 184927" src="https://github.com/user-attachments/assets/fa472a2e-d557-4162-86f2-e4aa46221609" />
<img width="1495" height="952" alt="Screenshot 2026-12-19 184943" src="https://github.com/user-attachments/assets/ae3a753f-306b-4cd6-ad8f-b56f5f4916df" />




## AI development experience

The initial AI-assisted project foundation established the MERN application, authentication, user-isolated application CRUD, validation, and dashboard. **The following four contributions were developed subsequently with Code0**; this distinction and the development prompts are recorded in [`docs/code0-experience.md`](docs/code0-experience.md).

1. **Search, filtering, sorting, and pagination** — case-insensitive search, combined filters, server-side pagination, sorting, and debounced search. Evidence: [application controller](server/src/controllers/applications.js), [applications page](client/src/pages/Applications.jsx), [API tests](server/test/api.test.js).
2. **Kanban board and chronological status history** — drag-and-drop with an accessible status selector, atomic status/history updates, and optimistic updates with rollback. Evidence: [board page](client/src/pages/Board.jsx), [application model](server/src/models/Application.js), [application controller](server/src/controllers/applications.js), [API tests](server/test/api.test.js).
3. **Recruitment schedule** — user-scoped events, chronological agenda, filters, date-aware deadlines, summary counts, and overdue handling. Evidence: [schedule page](client/src/pages/Schedule.jsx), [schedule utilities](client/src/services/schedule.js), [application controller](server/src/controllers/applications.js), [schedule tests](client/test/schedule.test.js).
4. **Automated testing, debugging, and security verification** — isolated server integration tests, client schedule tests, syntax/build checks, and dependency auditing. No reproducible application defect was found in the executed automated tests. Evidence: [server tests](server/test/api.test.js), [client tests](client/test/schedule.test.js), [development log](docs/code0-experience.md).


## Future enhancements

- **Deferred:** Advanced analytics, including status distribution, monthly trends, source breakdown, and interview/offer conversion rates.
- Password reset and email verification.
- Resolve dependency advisories through tested, compatible major-version upgrades.
