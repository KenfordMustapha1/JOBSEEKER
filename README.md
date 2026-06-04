# Government Services Portal

Official-style sign-in, sign-up, citizen dashboard, and admin console. Built with **Node.js + Express**, **React (Create React App — no Vite)**, and **MongoDB Atlas**.

## Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | React 18 + react-scripts (CRA)      |
| Backend  | Node.js + Express                   |
| Database | MongoDB Atlas (Mongoose)            |
| Auth     | JWT + bcrypt                        |

## Quick start

### 1. Server

```bash
cd server
npm install
npm run dev
```

The admin account is created automatically on first server start (no separate seed step needed).
Optional manual seed: `npm run seed`

API runs at `http://localhost:5000`.

**Default admin (after seed):**

- Email: `admin@govportal.local`
- Password: `Admin@12345`

Change these in `server/.env` before seeding in production.

### 2. Client

```bash
cd client
npm install
npm start
```

App runs at `http://localhost:3000` and proxies API calls to the server.

## Pages

- `/signin` — Sign in
- `/signup` — Register (citizen role by default)
- `/dashboard` — User home after login
- `/admin` — Admin console (users, roles, activate/deactivate)

## Environment

Copy `server/.env.example` to `server/.env` and set:

- `MONGODB_URI` — Atlas connection string with database name (e.g. `govportal`)
- `JWT_SECRET` — Long random secret for production
- `CLIENT_URL` — Frontend origin for CORS

**Never commit `.env` or share database passwords publicly.** Rotate Atlas credentials if they were exposed.

## Security notes

- Passwords are hashed with bcrypt (12 rounds).
- Admin routes require JWT + `role: admin`.
- First admin is created via `scripts/seedAdmin.js`, not public signup.

## Troubleshooting MongoDB Atlas

| Error | Fix |
|-------|-----|
| `querySrv ECONNREFUSED` | Server auto-falls back to standard URI via SRV DNS lookup |
| `unable to verify the first certificate` (Windows) | Use `npm run dev` (passes `--use-system-ca`) |
| `IP isn't whitelisted` / `MongooseServerSelectionError` | Atlas → **Network Access** → **Add Current IP Address** → wait 1–2 min, retry |
| Wrong password / auth failed | Atlas → **Database Access** → edit user password → update `MONGODB_URI` |

After whitelisting your IP:

```bash
cd server
node scripts/seedAdmin.js
npm run dev
```
