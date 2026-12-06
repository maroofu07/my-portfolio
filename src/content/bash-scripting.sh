#!/usr/bin/env bash
# ILLUSTRATIVE EXAMPLE: a practice script written while learning Bash.
# It is not part of a deployed system.

set -euo pipefail

LOG_DIR="${1:-./logs}"
BACKUP="backup-$(date +%F).tar.gz"

if [ ! -d "$LOG_DIR" ]; then
  echo "Directory not found: $LOG_DIR" >&2
  exit 1
fi

# Count ERROR lines per log file
for file in "$LOG_DIR"/*.log; do
  count=$(grep -c "ERROR" "$file" || true)
  echo "$file: $count errors"
done

# Archive the logs
tar -czf "$BACKUP" "$LOG_DIR"
echo "Created $BACKUP"
