# Getting started

Two ways to run Bharat Earth locally: the full stack under Docker Compose (fastest way to see
everything working together), or each service run natively (fastest inner loop while developing).

## Option A — Docker Compose (full stack)

Requires Docker and Docker Compose.

```bash
cp .env.example .env
docker compose up --build
```

- Frontend: http://localhost:8081
- Backend API: http://localhost:8080/api/v1
- Swagger UI: http://localhost:8080/swagger-ui.html
- Postgres: localhost:5432 (credentials from `.env`)
- Redis: localhost:6379

The frontend container's nginx proxies `/api/*` to the backend service, so the SPA talks
same-origin and no CORS configuration is needed in this mode.

## Option B — Native (recommended while developing)

### Prerequisites

- Node.js 20+
- Java 21 (JDK)
- Maven 3.9+ (or use the wrapper once added to `backend/`)
- Postgres 16 and Redis 7 — easiest via Docker:
  ```bash
  docker compose up postgres redis
  ```

### Backend

```bash
cd backend
cp src/main/resources/application-dev.yml src/main/resources/application-dev.yml   # already present, edit as needed
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

Runs on http://localhost:8080. Swagger UI at `/swagger-ui.html`.

Useful Maven targets:

| Command | Purpose |
|---|---|
| `mvn compile` | Compile only |
| `mvn test` | Run the test suite (uses in-memory H2, no external services required) |
| `mvn spotless:check` | Verify formatting |
| `mvn spotless:apply` | Auto-fix formatting |
| `mvn package` | Build the runnable jar |

### Frontend

```bash
cd frontend
npm install
cp .env.example .env   # point VITE_API_BASE_URL at the backend, e.g. http://localhost:8080/api/v1
npm run dev
```

Runs on http://localhost:5173.

Useful npm scripts:

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Vite dev server |
| `npm run typecheck` | TypeScript project check |
| `npm run lint` | ESLint |
| `npm run format` / `format:check` | Prettier |
| `npm run test` / `test:watch` / `test:coverage` | Vitest |
| `npm run build` | Production build to `dist/` |

### Or: use the helper scripts

```bash
./scripts/setup.sh   # installs frontend deps, verifies backend prerequisites
./scripts/dev.sh      # starts postgres+redis via docker, then both dev servers
```

See `scripts/README.md` for what each script does.

## Environment variables

| File | Scope |
|---|---|
| `.env` (repo root) | Docker Compose service configuration |
| `backend/.env` *(not used directly by Spring — see below)* | — |
| `frontend/.env` | Vite build-time variables (`VITE_*`) |

Spring Boot reads configuration from `backend/src/main/resources/application*.yml` plus OS
environment variables (see the tables inside those files for overridable keys like `DB_URL`,
`REDIS_HOST`, `CORS_ALLOWED_ORIGINS`). There is no `backend/.env` file — environment variables are
passed directly (via `docker-compose.yml`, your shell, or your IDE run configuration).
