# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

Adventure Time is a productivity tool disguised as a medieval fantasy idle RPG. Users start a work timer, which sends their character on an expedition. When they stop the timer, the character returns with XP and rewards proportional to time worked.

## Stack

- **Monorepo** (npm workspaces): `client/` and `server/`
- **Client**: React 18 + Vite, no routing library, no state management library — all state lives in `App.jsx`
- **Server**: Node.js + Express (ESM), single-file entrypoint (`server/src/index.js`), no router abstraction
- **Database**: PostgreSQL + Prisma (schema at root `/prisma/schema.prisma`)

## Development commands

All commands run from the project root unless noted.

```bash
# Install all dependencies (root + workspaces)
npm install && npm --workspace client install && npm --workspace server install

# Start local PostgreSQL (custom port 5433)
npm run db:start

# Push Prisma schema + seed data
npm run prisma:push
npm run prisma:seed

# Run servers (each in its own terminal)
npm run dev:server   # Express on :4000, uses --watch for hot reload
npm run dev:client   # Vite on :5173

# Prisma Studio
npm run prisma:studio

# Stop local PostgreSQL
npm run db:stop
```

Environment variables are in `.env` at project root. The server reads it via `--env-file=../.env`.

## Architecture

### Server (`server/src/`)

All routes are in `index.js`. The pattern is flat Express routes with inline Prisma calls — no router files, no controller layer.

- `lib/prisma.js` — singleton Prisma client
- `middleware/auth.js` — JWT sign/verify; `authMiddleware` attaches `req.auth.sub` (userId) to all `/api/*` routes after the auth routes
- `services/game.js` — pure game logic (XP formulas, zone/skin unlock rules, session outcome calculation, expedition report generation)

Auth routes (`/api/auth/register`, `/api/auth/login`) come before `app.use("/api", authMiddleware)`, so they are public. Everything else requires a Bearer token.

### Client (`client/src/`)

- `App.jsx` — single source of truth for all application state; orchestrates API calls and passes props down
- `lib/api.js` — thin fetch wrapper; all calls return parsed JSON or throw with `message`; API base URL from `VITE_API_URL` env var (defaults to `http://localhost:4000/api`)
- `lib/gameWorld.js` — client-side game constants/helpers
- `components/` — pure presentational components receiving props from `App.jsx`

### Key gameplay rules (encoded in server)

- 1 active session max per player (enforced server-side)
- Sessions require minimum 60 seconds to earn any XP
- XP formula: `round(minutes × zone.xpPerMinute)`
- Level formula: `xpToNextLevel(level) = round(100 × 1.35^(level-1))`
- Tab close → client fires `pagehide` event and attempts `PUT /api/sessions/:id/cancel` with `keepalive: true`
- Session end is a Prisma transaction: session update + character update + expedition create atomically

### Data model

`User` → has one `Character` → holds `level`, `xp`, `skinId`  
`Session` → belongs to `User` + `Zone` → has one `Expedition` (created on session end)  
`Zone` has `xpPerMinute` and `minLevel`  
`Skin` has `levelRequired` — best unlocked skin is auto-equipped on level-up

## Test accounts (seeded)

| Email | Password | Level |
|---|---|---|
| `alice@adventure.com` | `password123` | 1 |
| `bob@adventure.com` | `password123` | 5 |
