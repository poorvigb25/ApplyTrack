# ApplyTrack

ApplyTrack is a MERN job and internship application tracker. It helps users organize applications, monitor recruitment progress, and keep track of upcoming deadlines, assessments, and interviews.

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

No application screenshot files are present in this repository checkout. Genuine screenshots can be added here when available; image links are intentionally omitted rather than pointing to files that do not exist.

## AI development experience

The initial AI-assisted project foundation established the MERN application, authentication, user-isolated application CRUD, validation, and dashboard. **The following four contributions were developed subsequently with Code0**; this distinction and the development prompts are recorded in [`docs/code0-experience.md`](docs/code0-experience.md).

1. **Search, filtering, sorting, and pagination** — case-insensitive search, combined filters, server-side pagination, sorting, and debounced search. Evidence: [application controller](server/src/controllers/applications.js), [applications page](client/src/pages/Applications.jsx), [API tests](server/test/api.test.js).
2. **Kanban board and chronological status history** — drag-and-drop with an accessible status selector, atomic status/history updates, and optimistic updates with rollback. Evidence: [board page](client/src/pages/Board.jsx), [application model](server/src/models/Application.js), [application controller](server/src/controllers/applications.js), [API tests](server/test/api.test.js).
3. **Recruitment schedule** — user-scoped events, chronological agenda, filters, date-aware deadlines, summary counts, and overdue handling. Evidence: [schedule page](client/src/pages/Schedule.jsx), [schedule utilities](client/src/services/schedule.js), [application controller](server/src/controllers/applications.js), [schedule tests](client/test/schedule.test.js).
4. **Automated testing, debugging, and security verification** — isolated server integration tests, client schedule tests, syntax/build checks, and dependency auditing. No reproducible application defect was found in the executed automated tests. Evidence: [server tests](server/test/api.test.js), [client tests](client/test/schedule.test.js), [development log](docs/code0-experience.md).

## Known limitations and security

- Advanced analytics are deferred. Password reset and email verification are not implemented.
- No manual UI testing is claimed; automated test coverage does not prove the absence of all defects.
- Dependency audits report unresolved issues. The server audit reports 2 critical vulnerabilities through Mongoose/MongoDB. The client audit reports 4 issues in total (2 high, 2 moderate); 2 affect production dependencies through React Router, while the other 2 affect development dependencies through Vite/esbuild. Available fixes require major-version upgrades, so these dependencies remain unchanged. Review with `npm audit --prefix server` and `npm audit --prefix client` before deployment.

## Future enhancements

- **Deferred:** Advanced analytics, including status distribution, monthly trends, source breakdown, and interview/offer conversion rates.
- Password reset and email verification.
- Resolve dependency advisories through tested, compatible major-version upgrades.
