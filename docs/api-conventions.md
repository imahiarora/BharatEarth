# API conventions

## Base path & versioning

All endpoints are namespaced under `/api/v1`. A breaking contract change gets a new version
prefix (`/api/v2`) rather than mutating `/v1` in place, so existing frontend deployments never
break mid-release.

## Response envelope

Every successful response is wrapped:

```json
{
  "data": { "...": "..." },
  "timestamp": "2026-07-31T10:15:00Z"
}
```

Every error response uses a matching shape:

```json
{
  "status": 404,
  "code": "RESOURCE_NOT_FOUND",
  "message": "Region with identifier '...' was not found",
  "path": "/api/v1/twin/regions/...",
  "timestamp": "2026-07-31T10:15:00Z",
  "details": null
}
```

`details` is populated only for validation failures (`code: "VALIDATION_FAILED"`), as a list of
`{ "field": "...", "message": "..." }`.

## Standard error codes

| HTTP | code | Meaning |
|---|---|---|
| 400 | `VALIDATION_FAILED` | Request body failed `@Valid` constraints |
| 400 | `MALFORMED_REQUEST` | Request body was not parseable JSON |
| 403 | `ACCESS_DENIED` | Authenticated but not permitted (reserved for the auth module) |
| 404 | `RESOURCE_NOT_FOUND` | Referenced entity does not exist |
| 409 | `RESOURCE_CONFLICT` | Request conflicts with current state (e.g. duplicate unique key) |
| 500 | `INTERNAL_ERROR` | Unhandled server error — logged server-side with full detail; never leaks internals to the client |

New domain modules should throw a subclass of `com.bharatearth.common.exception.ApiException`
(or reuse `ResourceNotFoundException` / `ResourceConflictException`) rather than introducing new
ad-hoc exception handling — `GlobalExceptionHandler` already knows how to translate any
`ApiException` correctly.

## Correlation IDs

Every response includes an `X-Request-Id` header. Clients may send their own via the same header
to have it echoed back and used in backend logs, which makes it possible to correlate a specific
frontend error report with the exact backend log lines for that request.

## Request/response DTOs, never entities

Controllers never accept or return JPA entities directly. Each domain defines a `*Request` (input,
validated) and `*Response` (output) DTO plus a mapper — see `region/` for the reference pattern.
This keeps persistence-layer changes (renaming a column, splitting a table) from silently becoming
breaking API changes.
