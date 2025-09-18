#!/bin/sh
set -e

mkdir -p /app/.next
chown -R node:node /app/.next

export $(grep -v '^#' /app/.env | xargs || true)

export PORT=${PORT:-4001}
export NODE_ENV=${NODE_ENV:-production}

envsubst < /app/.env.example > /app/.env

echo "Running with env:"
cat /app/.env

npm run build

npm start
