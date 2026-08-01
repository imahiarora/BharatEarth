# Bharat Earth — Architecture

## Repository layout

```
bharat-earth/
  frontend/    React + TypeScript + Vite SPA (Command Center, twin visualization, ops UI)
  backend/     Spring Boot 3 / Java 21 REST API (Postgres + Redis)
  shared/      Type-only contracts kept in sync between frontend and backend DTOs
  docs/        This folder
  scripts/     Local dev automation (setup, dev servers, docker helpers)
  docker/      Dockerfiles and nginx config used by docker-compose.yml
  .github/     CI workflows (frontend-ci, backend-ci, docker-build)
```

Each side of the stack is independently runnable and independently deployable; `docker-compose.yml`
at the repo root is the only place that wires all four runtime pieces (Postgres, Redis, backend,
frontend) together for local development.

## Frontend architecture

See `frontend/README.md` for the full breakdown. In short: a Vite/React SPA with route-based code
splitting, Zustand for global UI/system state, a typed fetch client for API access, and a
Tailwind-driven design system. The frontend never talks to Postgres or Redis directly — it only
ever calls the backend's versioned REST API.

## Backend architecture

The backend follows a conventional layered structure, applied per-domain rather than per-layer, so
each business capability (`region`, `system`, ...) is a self-contained package:

```
com.bharatearth
├── config/            Cross-cutting configuration: security, CORS, OpenAPI, Redis/cache
├── common/
│   ├── exception/     ApiException hierarchy + GlobalExceptionHandler (translates -> HTTP)
│   ├── response/      ApiResponse<T> / ApiErrorResponse envelopes used by every endpoint
│   └── logging/       Request correlation-id filter
├── system/            Live platform health (DB + Redis probes)
└── region/            Reference domain slice: entity -> repository -> service -> controller
```

**Why a domain-per-package layout instead of a layer-per-package layout (`controllers/`,
`services/`, `repositories/`)?** Once the platform has 10+ domains (layers, simulations, alerts,
reports...), a layer-first layout forces you to jump between five top-level folders to read one
feature end-to-end. A domain-first layout keeps everything for "regions" in `region/`, which is
what most of the team will be doing most of the time. `config/` and `common/` remain
layer-organized because they are genuinely cross-cutting, not domain-specific.

### Request flow (example: `GET /api/v1/twin/regions`)

1. `RequestLoggingFilter` assigns/reuses a correlation id and logs the access line.
2. Spring Security's filter chain applies the CORS policy and, currently, permits the route
   (see `SecurityConfig` for the documented rationale — no auth module exists yet).
3. `RegionController` delegates to `RegionService`.
4. `RegionServiceImpl` checks the `regions` Redis cache first (`@Cacheable`); on a miss it reads
   through `RegionRepository` (Spring Data JPA / Postgres) and populates the cache.
5. `RegionMapper` converts each `Region` JPA entity to a `RegionResponse` DTO — the entity never
   leaves the service layer, so persistence-shape changes can't silently change the API contract.
6. The controller wraps the list in `ApiResponse<T>` and returns it; any thrown `ApiException`
   instead flows to `GlobalExceptionHandler`, which produces a matching `ApiErrorResponse`.

### Persistence

Schema is owned by Flyway migrations (`backend/src/main/resources/db/migration`), not Hibernate
auto-DDL — `ddl-auto: validate` means the app will refuse to start if the JPA entities and the
actual schema disagree, catching drift immediately instead of silently patching the schema in
production.

### Caching

Redis backs both `@Cacheable` service methods and is available directly via `RedisTemplate` for
ad-hoc use (rate limiting, ephemeral computed values). Cache values are JSON-serialized
(`GenericJackson2JsonRedisSerializer`), not Java-serialized, so they're inspectable with `redis-cli`
and stable across redeploys.

### Security posture today vs. after the auth module

There is currently no identity/auth system, so every `/api/v1/**` route is public — appropriate for
a platform whose twin/monitoring data is meant to be publicly viewable. What's already in place and
will **not** need to be rebuilt when auth lands: stateless sessions, CSRF disabled (token-based auth
doesn't need it), configured CORS, and standard security headers. Adding JWT auth means adding a
filter + tightening `authorizeHttpRequests` rules in the same `SecurityConfig` — not a rewrite.

## Contracts (`shared/`)

`shared/types/*.ts` are hand-maintained TypeScript mirrors of the backend's DTOs (`RegionResponse`,
`SystemStatusResponse`, `ApiResponse`/`ApiErrorResponse`). They exist so a frontend engineer can see
the exact backend contract without reading Java, and so contract drift is visible as a diff in one
place. If/when the API surface grows large enough that hand-syncing becomes error-prone, generating
this package from the backend's OpenAPI spec (already exposed at `/v3/api-docs`) is the natural next
step — the package is structured so that swap is transparent to importers.
