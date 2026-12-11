# productivityOS

A productivity dashboard that gamifies your life. You can earn XP, track daily completions and build consistency with weekly streak contracts.

**Live demo:** https://productivity-os-gilt.vercel.app

## Features

- **Subjects and milestones:** break a goal into subjects, then milestones with checklists or counters.
- **XP and ranks:** finishing work earns XP, and your total XP sets your rank.
- **Daily progress and streaks:** a weekly streak contract is created for you by a background worker, and a heatmap and history calendar show your days.
- **Pomodoro:** focus sessions tied to a subject or milestone.
- **Weakness tracker:** log weak spots with notes and mark them resolved.
- **Showcase:** finished subjects with their total XP and time spent.

## Tech stack

| Part | Tools |
| --- | --- |
| Client | Next.js 16, React 19, Tailwind CSS 4, shadcn/ui (Radix), react-hook-form + zod, framer-motion |
| Server | Fastify 5, PostgreSQL (raw `pg`), zod, JWT with `jose` (refresh token in cookies), bcrypt |
| Background jobs | BullMQ on Redis |
| Email | Resend (verification codes) |
| Infra | Docker Compose for local Postgres and Redis, Vercel for the client |

## Prerequisites

- Node.js 20.11 or newer, and npm
- Docker with Docker Compose
- A [Resend](https://resend.com) API key, so sign-up verification emails can be sent

## Getting started

1. **Clone the repo**

   ```bash
   git clone https://github.com/SaptoparnoSarkar/productivityOS.git
   cd productivityOS
   ```

2. **Install dependencies** (root, client and server each have their own `package.json`)

   ```bash
   npm install
   npm install --prefix client
   npm install --prefix server
   ```

3. **Set up environment variables**

   ```bash
   cp server/.env.example server/.env
   echo "API_URL=http://localhost:4000" > client/.env.local
   ```

   Fill in `server/.env` using the [table below](#environment-variables). Also add `COOKIE_SECRET`, which the server reads but `.env.example` doesn't list yet.

4. **Start Postgres and Redis**

   ```bash
   docker compose --env-file server/.env up -d
   ```

   Passing `--env-file` makes the database container use the same user, password and database name as the server.

5. **Run the database migrations**

   ```bash
   npm run migrate --prefix server
   ```

   This runs the numbered SQL files in `server/src/db/migrations` and records them in a `schema_migrations` table, so running it again is safe.

6. **Start everything**

   ```bash
   npm run dev
   ```

   This starts the client on http://localhost:3000, the API on http://localhost:4000 and the streak worker, all in one terminal.

## Environment variables

### Server (`server/.env`)

| Variable | Required | Description | Example |
| --- | --- | --- | --- |
| `POSTGRES_DB` | Yes, for local Postgres | Database name | `productivityOS` |
| `POSTGRES_USER` | Yes, for local Postgres | Database user | `user` |
| `POSTGRES_PASSWORD` | Yes, for local Postgres | Database password | `your-password` |
| `DB_HOST` | Yes, for local Postgres | Database host | `localhost` |
| `DB_PORT` | Yes, for local Postgres | Database port | `5432` |
| `DATABASE_URL` | No | Full connection string (e.g. Supabase). When set, it replaces the five `POSTGRES_*`/`DB_*` values | `postgresql://...` |
| `REDIS_HOST` | No | Redis host, defaults to `localhost` | `localhost` |
| `REDIS_PORT` | No | Redis port, defaults to `6379` | `6379` |
| `REDIS_URL` | No | Full Redis URL for a hosted Redis. When set, it replaces host and port | `redis://...` |
| `JWT_SECRET` | Yes | Secret for signing access and refresh tokens | a long random string |
| `COOKIE_SECRET` | Yes | Secret for the Fastify cookie plugin | a long random string |
| `RESEND_API_KEY` | Yes | Resend key for verification emails | `re_...` |
| `PORT` | No | API port, defaults to `4000` | `4000` |

### Client (`client/.env.local`)

| Variable | Required | Description | Example |
| --- | --- | --- | --- |
| `API_URL` | Yes | Where Next.js forwards `/api/*` and `/auth/*` requests. The client won't start without it | `http://localhost:4000` |

Never commit real values. `.env` files are already in `.gitignore`.

## Scripts

Run these from the repo root.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts client, server and worker together |
| `npm run dev:client` | Starts only the Next.js client |
| `npm run dev:server` | Starts only the Fastify API |
| `npm run dev:worker` | Starts only the BullMQ streak worker |
| `npm test` | Runs the Vitest tests in client, then server |
| `npm run migrate --prefix server` | Applies database migrations |
| `npm run build --prefix client` | Builds the client for production |
| `npm run build --prefix server` | Compiles the server to `server/dist` |

## Project structure

```
productivityOS/
├── client/              # Next.js app
│   └── src/
│       ├── app/         # Routes: auth pages and /dashboard
│       ├── components/  # UI grouped by feature
│       ├── lib/api/     # Typed API calls
│       └── schemas/     # zod form schemas
├── server/              # Fastify API
│   └── src/
│       ├── routes/      # HTTP routes
│       ├── services/    # Business logic
│       ├── db/          # SQL queries, migrations and migrate.ts
│       ├── workers/     # BullMQ worker
│       └── jobs/        # Scheduled jobs (streak contract scan)
└── docker-compose.yml   # Postgres and Redis for local development
```

## License

[MIT](LICENSE)
