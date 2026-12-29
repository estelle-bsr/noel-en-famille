#!/usr/bin/env bash
# Starts the application created by package.sh, checks that it serves its pages, then quits it.
# Usage: packaging/check.sh, after packaging/package.sh.
set -euo pipefail
cd "$(dirname "$0")/.."

log=build/check.log
CALENDAR_DATA_DIR=build/check-data CALENDAR_NO_BROWSER=1 \
  build/app/Noel-en-Famille/Noel-en-Famille >"$log" 2>&1 &
application=$!
trap 'kill "$application" 2>/dev/null || true; cat "$log"' EXIT

address=""
for _ in $(seq 60); do
  address=$(grep -o "http://127.0.0.1:[0-9]*/" "$log" || true)
  [ -n "$address" ] && break
  sleep 1
done
[ -n "$address" ] || { echo "The application did not start."; exit 1; }

for page in "" calendrier.html cadeaux.html data/exercises.json static/images/logo.svg api/state; do
  curl --fail --silent --show-error --output /dev/null "$address$page"
  echo "OK /$page"
done

token=$(curl --fail --silent --dump-header - --output /dev/null "$address" | sed -n 's/.*csrftoken=\([^;]*\).*/\1/p')
curl --fail --silent --show-error --request POST --cookie "csrftoken=$token" --header "X-CSRFToken: $token" "${address}api/quit"
wait "$application"
echo "OK quit"
