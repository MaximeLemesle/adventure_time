#!/bin/zsh

set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DATA_DIR="$PROJECT_ROOT/.postgres-data"

if [ -d "$DATA_DIR" ] && pg_ctl -D "$DATA_DIR" status >/dev/null 2>&1; then
  pg_ctl -D "$DATA_DIR" stop >/dev/null
  echo "PostgreSQL local arrete."
else
  echo "Aucun PostgreSQL local a arreter."
fi
