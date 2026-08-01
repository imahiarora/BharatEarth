#!/usr/bin/env bash
# Bharat Earth — tear down the Docker Compose stack, optionally wiping data volumes.
# Usage: ./scripts/docker-reset.sh          (stop containers, keep data)
#        ./scripts/docker-reset.sh --wipe   (stop containers, delete Postgres/Redis volumes)
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

if [ "${1:-}" = "--wipe" ]; then
  echo "==> Stopping stack and deleting data volumes"
  docker compose down --volumes
else
  echo "==> Stopping stack (data volumes preserved — pass --wipe to delete them)"
  docker compose down
fi
