#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

cp -f .env.dev .env

npm install

# Собираем фронтенд для Nginx (папка dist/)
npm run build

docker compose -f compose.migrate.yml run --rm migrate upgrade head
docker compose -f compose.seed.yml run --rm seed app/fixtures/seed.py
docker compose up