#!/usr/bin/env bash
# Bharat Earth — one-time local environment setup.
# Installs frontend dependencies, checks backend prerequisites, and seeds
# the .env files each service reads from.
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "==> Bharat Earth setup"

# --- Root env -----------------------------------------------------------
if [ ! -f "$ROOT_DIR/.env" ]; then
  cp "$ROOT_DIR/.env.example" "$ROOT_DIR/.env"
  echo "==> Created .env from .env.example"
else
  echo "==> .env already exists, leaving it untouched"
fi

# --- Frontend -------------------------------------------------------------
echo "==> Installing frontend dependencies"
(cd "$ROOT_DIR/frontend" && npm install)

if [ ! -f "$ROOT_DIR/frontend/.env" ]; then
  cp "$ROOT_DIR/frontend/.env.example" "$ROOT_DIR/frontend/.env"
  echo "==> Created frontend/.env from frontend/.env.example"
fi

# --- Backend prerequisites -------------------------------------------------
echo "==> Checking backend prerequisites"
if command -v java >/dev/null 2>&1; then
  JAVA_VERSION="$(java -version 2>&1 | head -n 1)"
  echo "    java: $JAVA_VERSION"
else
  echo "    WARNING: java not found on PATH. Install JDK 21 before running the backend natively."
fi

if command -v mvn >/dev/null 2>&1; then
  echo "    maven: $(mvn -version | head -n 1)"
else
  echo "    WARNING: mvn not found on PATH. Install Maven 3.9+, or use ./mvnw once added."
fi

if command -v docker >/dev/null 2>&1; then
  echo "    docker: $(docker --version)"
else
  echo "    WARNING: docker not found. Docker Compose mode (see docs/getting-started.md) will not work."
fi

echo "==> Setup complete. Next: ./scripts/dev.sh, or see docs/getting-started.md"
