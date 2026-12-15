# ApplyTrack

Job and internship application tracker for students and job seekers (MERN foundation).

## Features
- Register, log in and log out; JWT in an HttpOnly cookie; session persists on refresh
- Application CRUD with validation, delete confirmation and quick status updates
- Per-user data isolation on every query
- Dashboard with total, active, interview and offer counts plus the five most recently updated applications

## Stack
React 18 + Vite, React Router, Axios, Lucide, custom CSS. Node, Express, Mongoose, MongoDB, bcryptjs, jsonwebtoken, cookie-parser, Helmet, express-rate-limit.

## Architecture
Modular monolith. `server/src` has config, models, controllers, routes and middleware; `app.js` (Express setup) is separate from `server.js` (DB connect and listen). The client calls `/api/v1` on the same origin: Vite proxies `/api` in development, and Express serves `client/dist` in production. Cookies are `SameSite=Strict` (`Secure` when `NODE_ENV=production`), and state-changing requests are checked against the request origin.

## Install
```
npm run setup
cp server/.env.example server/.env   # set JWT_SECRET and MONGODB_URI
```
Use a local MongoDB or an Atlas connection string in `MONGODB_URI`. Generate a secret with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.

## Run
- `npm run dev`: API on :5000, client on :5173
- `npm run build && npm start`: production build served by Express on :5000. Set `NODE_ENV=production` and `CLIENT_URL` to your public URL; Secure cookies require HTTPS (localhost is exempt in most browsers).

## Limitations
- No search, filtering, sorting or pagination; the list returns all applications
- No status history, Kanban view, schedule view or analytics
- No automated tests
- No password reset or email verification

See `ROADMAP.md` for the pending Code0 activities.
