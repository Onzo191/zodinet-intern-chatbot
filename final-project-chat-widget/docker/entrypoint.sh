#!/bin/sh
set -e
if [ ! -f ./.env.example ]; then
  exit 1
fi

envsubst < ./.env.example > .env.production

exec "$@"
