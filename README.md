# Bharat Earth

**AI-powered Digital Twin and Decision Intelligence Platform for India.**

Bharat Earth models India's states and union territories as a live, queryable digital twin —
geospatial layers, simulation scenarios, and decision-support analytics presented through a
mission-control-grade interface.

## Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, React Three Fiber / Three.js, Framer Motion, GSAP, Zustand |
| Backend | Java 21, Spring Boot 3, PostgreSQL, Redis, Spring Security, springdoc-openapi (Swagger), Lombok, Maven |
| Infra | Docker, Docker Compose, GitHub Actions |

## Repository layout

```
bharat-earth/
  frontend/    React SPA
  backend/     Spring Boot REST API
  shared/      Type contracts shared between the two
  docs/        Architecture, API conventions, setup guide
  scripts/     Local dev automation
  docker/      Dockerfiles + nginx config
  .github/     CI workflows
```

See [`docs/architecture.md`](docs/architecture.md) for how the pieces fit together.

## Quick start

```bash
git clone <repo-url> bharat-earth && cd bharat-earth
cp .env.example .env
docker compose up --build
```

- Frontend → http://localhost:8081
- Backend API → http://localhost:8080/api/v1
- Swagger UI → http://localhost:8080/swagger-ui.html

For native development (faster inner loop, hot reload on both sides), see
[`docs/getting-started.md`](docs/getting-started.md) or run:

```bash
./scripts/setup.sh
./scripts/dev.sh
```

## Documentation

- [`docs/architecture.md`](docs/architecture.md) — module layout, request flow, design rationale
- [`docs/getting-started.md`](docs/getting-started.md) — full local setup (Docker and native)
- [`docs/api-conventions.md`](docs/api-conventions.md) — response envelope, error codes, versioning
- [`frontend/README.md`](frontend/README.md) — frontend-specific conventions
- [`scripts/README.md`](scripts/README.md) — what each dev script does

## Status

This is an active hackathon build. Current state:

- ✅ Frontend application shell — routing, design system, layout, global state, API client,
  loading/error/toast infrastructure
- ✅ Backend foundation — layered Spring Boot service with a reference domain (`region`), live
  system health, centralized error handling, Redis caching, Postgres via Flyway migrations
- ✅ Monorepo, Docker Compose stack, CI for both stacks
- 🚧 Authentication module, digital twin 3D viewport, simulation engine, alerting, analytics —
  not yet built

## Contributing (during the hackathon)

- Don't redesign a module that's already built — extend it.
- Every module should compile/build/pass its test suite before the next one starts.
- Follow the existing patterns in `region/` (backend) and the design-system primitives in
  `frontend/src/components/ui/` (frontend) rather than introducing new ones for the same purpose.
