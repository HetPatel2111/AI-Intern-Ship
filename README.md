# Internship Match AI (Local Setup)

This project now runs fully local (frontend + backend + PostgreSQL).

## 1. Prerequisites

- Node.js 20+
- Docker Desktop (recommended for automatic local database setup)

## 2. Environment

`.env` is already included with local defaults:
- `PORT=5000`
- `DATABASE_URL=postgresql://postgres:postgres@localhost:5433/internship_match_ai`

If you want custom values, edit `.env`.

## 3. One-command setup

```powershell
npm run setup:local
```

This command:
- installs dependencies
- starts PostgreSQL in Docker
- applies Drizzle schema
- seeds starter data

## 4. Start app

```powershell
npm run dev
```

Open `http://localhost:5000`.

## 5. Useful commands

```powershell
npm run db:start
npm run db:stop
npm run db:push
npm run db:seed
npm run dev:local
```
