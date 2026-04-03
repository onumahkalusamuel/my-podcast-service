#!/bin/sh
set -e

echo "Running Prisma migrations..."
npx prisma migrate deploy

if [ "$1" = "worker" ]; then
  echo "Starting worker..."
  exec node dist/worker.js
else
  echo "Starting server..."
  exec node dist/main.js
fi