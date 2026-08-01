# Scripts

| Script | Purpose |
|---|---|
| `setup.sh` | One-time setup: installs frontend deps, seeds `.env` files, checks backend prerequisites (Java 21, Maven, Docker) are on `PATH`. |
| `dev.sh` | Starts Postgres + Redis via Docker Compose, waits for both to be healthy, then runs the backend (`dev` profile) and frontend dev servers in parallel. Ctrl-C stops both dev servers. |
| `docker-reset.sh` | Stops the full Docker Compose stack. Pass `--wipe` to also delete the Postgres/Redis data volumes. |

All scripts are safe to re-run and assume they're invoked from anywhere inside the repo (they
resolve the repo root relative to their own location).
