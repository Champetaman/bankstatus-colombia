# Docker Deployment

Primary runtime entrypoint is the root `docker-compose.yml`.

Services:
- `frontend` (Next.js) on port `3000`
- `backend` (Fastify API) on port `3001`
- `worker` (BullMQ monitor scheduler/processor)
- `postgres` (state storage)
- `redis` (queue + cache)

Run:

```bash
docker-compose up --build
```
