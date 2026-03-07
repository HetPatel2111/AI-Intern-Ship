# Internship Match AI

Full-stack internship matching platform with:
- Student and company auth
- Resume skill extraction (PDF/TXT)
- Internship recommendations with match scoring
- Application tracking dashboard
- Government internship import scripts

## Tech Stack

- Frontend: React + Vite + TypeScript + TanStack Query
- Backend: Express + TypeScript
- Database: PostgreSQL + Drizzle ORM

## Project Structure

- `client/` frontend app
- `server/` backend APIs and routing
- `shared/` shared schemas and API contracts
- `script/` database seed/import utilities

## Prerequisites

- Node.js 20+
- npm 10+
- PostgreSQL (local or cloud)
- Optional: Docker Desktop (for local Postgres via compose)

## Environment Variables

Copy `.env.example` to `.env` and set values:

```bash
PORT=5000
SESSION_SECRET=change-this-secret
JWT_SECRET=change-this-jwt-secret
DATABASE_URL=postgresql://user:password@host:5432/dbname
```

## Local Setup

### Option A: One command (Docker + local Postgres)

```bash
npm install
npm run setup:local
npm run dev
```

### Option B: Use your own PostgreSQL

```bash
npm install
npm run db:push
npm run db:seed
npm run dev
```

App runs at `http://localhost:5000`.

## Production Build

```bash
npm install
npm run build
npm start
```

Build output:
- Client assets: `dist/public`
- Server bundle: `dist/index.cjs`

## Deployment Checklist

1. Set environment variables in your hosting platform:
   - `NODE_ENV=production`
   - `PORT` (if needed by platform)
   - `DATABASE_URL`
   - `SESSION_SECRET`
   - `JWT_SECRET`
2. Ensure DB schema is applied:
   - `npm run db:push`
3. Seed initial data if needed:
   - `npm run db:seed`
4. Build and start:
   - Build command: `npm run build`
   - Start command: `npm start`

## Useful Scripts

- `npm run dev` start dev server
- `npm run build` production build
- `npm run start` run production build
- `npm run check` TypeScript check
- `npm run db:start` start docker postgres
- `npm run db:stop` stop docker postgres
- `npm run db:push` apply schema changes
- `npm run db:seed` seed base data
- `npm run setup:local` install + db start + push + seed

## Data Import Utilities

- `script/import-govt-internships.ts` import PM internship dataset
- `GOVT_COMPANIES_REFERENCE.txt` generated company list reference

## Notes

- `.env` is intentionally git-ignored.
- `*.log` files are ignored to avoid committing runtime logs.
