#!/usr/bin/env bash
# Bharat Earth — start a native development session.
# Brings up Postgres + Redis via Docker Compose, then runs the backend and
# frontend dev servers in parallel, streaming both logs to this terminal.
# Ctrl-C stops both dev servers and leaves Postgres/Redis running (re-run
# `docker compose down` manually if you want to stop those too).
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

echo "==> Starting Postgres + Redis"
docker compose up -d postgres redis

echo "==> Waiting for Postgres + Redis to report healthy"
until [ "$(docker inspect -f '{{.State.Health.Status}}' bharat-earth-postgres 2>/dev/null)" = "healthy" ] &&
      [ "$(docker inspect -f '{{.State.Health.Status}}' bharat-earth-redis 2>/dev/null)" = "healthy" ]; do
  sleep 1
done
echo "==> Postgres + Redis healthy"

cleanup() {
  echo ""
  echo "==> Stopping dev servers"
  kill "$BACKEND_PID" "$FRONTEND_PID" 2>/dev/null || true
  wait "$BACKEND_PID" "$FRONTEND_PID" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

echo "==> Starting backend (profile: dev)"
(cd backend && mvn -q spring-boot:run -Dspring-boot.run.profiles=dev) &
BACKEND_PID=$!

echo "==> Starting frontend"
(cd frontend && npm run dev) &
FRONTEND_PID=$!

wait "$BACKEND_PID" "$FRONTEND_PID"
