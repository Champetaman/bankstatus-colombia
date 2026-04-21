# BankStatus Colombia

Production-ready status platform that monitors major Colombian financial services using synthetic checks and displays live health, incidents, and uptime trends.

## Features

- Near real-time status dashboard (auto-refresh every 30s)
- Service detail pages with 24h/7d/30d uptime
- Incident timeline and historical check graph
- Daily uptime statistics with chart and table
- Dark mode support
- Fastify REST API with OpenAPI docs
- BullMQ + Redis background monitoring every 60s
- PostgreSQL + Prisma persistence
- Redis caching for high-read endpoints
- API rate limiting, structured logging, optional Sentry integration
- Monorepo with shared packages and Dockerized deployment

## Monorepo Structure

```txt
apps/
  frontend/   # Next.js App Router UI
  backend/    # Fastify API
  worker/     # BullMQ synthetic monitoring workers
packages/
  ui/         # shared UI components
  config/     # shared monitor settings and seed catalog
  types/      # shared TypeScript contracts
infrastructure/
  docker/
  terraform/  # optional placeholders
prisma/
  schema.prisma
  migrations/
docker-compose.yml
```

## Architecture

1. Worker enqueues synthetic check jobs every 60 seconds (BullMQ + Redis).
2. Worker performs HTTP checks per service:
   - status code validation
   - response body validation (expected substring)
   - latency measurement
3. Worker persists each check, computes current service status, updates incidents, and updates daily uptime.
4. Backend exposes cached REST endpoints for frontend and public API consumers.
5. Frontend polls backend APIs and renders a responsive status UI.

## Status Logic

- `OPERATIONAL`: successful checks and low latency
- `DEGRADED`: slow responses (>1500ms) or intermittent failures
- `OUTAGE`: repeated failures (recent-window threshold)
- `UNKNOWN`: insufficient recent data

## API Endpoints

- `GET /health`
- `GET /services`
- `GET /services/:slug/status`
- `GET /services/:slug/history`
- `GET /incidents`
- `GET /uptime`
- OpenAPI/Swagger UI: `GET /docs`

## Environment Variables

Copy `.env.example` and adjust values:

- `DATABASE_URL`
- `REDIS_URL`
- `NEXT_PUBLIC_API_URL`
- `RATE_LIMIT_MAX`
- `RATE_LIMIT_WINDOW`
- `WORKER_CONCURRENCY`
- `LOG_LEVEL`
- `SENTRY_DSN` (optional)

## Local Development (Node)

```bash
npm install
npm run db:generate
npm run db:migrate
npm run seed:services --workspace @bankstatus/backend
npm run dev
```

Frontend runs on `http://localhost:3000`, backend on `http://localhost:3001`.

## Docker Deployment (Recommended)

```bash
docker-compose up --build
```

Services:
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:3001`
- Swagger: `http://localhost:3001/docs`

## Deployment Targets

### Frontend (Vercel)

- Deploy `apps/frontend`
- Set `NEXT_PUBLIC_API_URL` to your backend public URL

### Backend + Worker (Railway / Fly.io / Render)

- Deploy `apps/backend` and `apps/worker` as separate services
- Share `DATABASE_URL` and `REDIS_URL`
- Run migrations before startup: `npm run db:migrate`

## Quality Tooling

- TypeScript in all apps/packages
- Prisma schema + SQL migrations
- ESLint + Prettier
- Husky pre-commit hook (`lint-staged`)

## Extending Service Coverage

Add new providers by updating `packages/config/src/index.ts` (`MONITORED_SERVICES`) with:

- `name`
- `slug`
- `website`
- `statusPage` (optional)
- `checkUrl`
- `expectedSubstring` (optional)
- `timeoutMs` (optional)

Re-run seed:

```bash
npm run seed:services --workspace @bankstatus/backend
```
