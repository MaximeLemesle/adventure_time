#!/bin/zsh

set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DATA_DIR="$PROJECT_ROOT/.postgres-data"
LOG_FILE="$PROJECT_ROOT/.postgres.log"
PORT="5433"
SOCKET_DIR="/tmp"

if [ ! -d "$DATA_DIR" ]; then
  initdb -D "$DATA_DIR" -U postgres --auth=trust >/dev/null
fi

if ! pg_ctl -D "$DATA_DIR" status >/dev/null 2>&1; then
  pg_ctl -D "$DATA_DIR" -l "$LOG_FILE" -o "-p $PORT -h 127.0.0.1 -k $SOCKET_DIR" start >/dev/null
fi

psql -h 127.0.0.1 -p "$PORT" -U postgres -d postgres -tc "SELECT 1 FROM pg_database WHERE datname = 'adventure_time'" | grep -q 1 || createdb -h 127.0.0.1 -p "$PORT" -U postgres adventure_time

echo "PostgreSQL local pret sur postgresql://postgres@127.0.0.1:$PORT/adventure_time"
