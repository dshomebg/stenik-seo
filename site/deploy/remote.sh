#!/usr/bin/env bash
# Сървърната половина на deploy.ps1.
#   remote.sh deploy <git sha> <пакет.tar>
#   remote.sh rollback
# Пипа само проекта stenikseo. Изходът е на английски: кирилицата се чупи в конзолата.
set -euo pipefail

MODE=${1:?mode}
DIR=${STENIKSEO_DIR:-/opt/stenikseo}
cd "$DIR"
PORT=$(grep -E '^APP_PORT=' .env | cut -d= -f2 | tr -d '\r' || true)
PORT=${PORT:-3400}

healthy() {
  for _ in $(seq 30); do
    [ "$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$PORT/login" || true)" = 200 ] && return 0
    sleep 2
  done
  return 1
}

start() { # $1 = издание
  docker tag "stenikseo-app:$1" stenikseo-app:latest
  docker compose up -d --no-build app
  healthy
}

current=$(cat .release 2>/dev/null || true)

if [ "$MODE" = rollback ]; then
  prev=$(cat .release-prev 2>/dev/null || true)
  [ -n "$prev" ] || { echo "No previous release to go back to."; exit 1; }
  echo "--- Rolling back: $current -> $prev"
  start "$prev" || { echo "Release $prev is not healthy."; exit 1; }
  echo "$prev" > .release
  echo "$current" > .release-prev
  echo "Running release: $prev"
  exit 0
fi

SHA=${2:?sha}
TAR=${3:?tar}

# Първо пускане: запазваме това, което върви сега, за да има накъде да се връщаме.
if [ -z "$current" ]; then
  docker tag stenikseo-app:latest stenikseo-app:initial
  current=initial
  echo "$current" > .release
fi

echo "--- Unpacking $SHA (running now: $current)"
tar -xf "$TAR"

echo "--- Building"
docker compose --profile tools build app tools
docker tag stenikseo-app:latest "stenikseo-app:$SHA"

echo "--- Database backup and migrations"
mkdir -p backups && chmod 700 backups
docker compose exec -T db pg_dump -U stenikseo stenikseo | gzip > "backups/$(date +%Y%m%d-%H%M%S)-$SHA.sql.gz"
docker compose --profile tools run --rm -T tools npm run db:migrate < /dev/null

echo "--- Starting"
if ! start "$SHA"; then
  docker compose logs --tail 30 app || true
  echo "Release $SHA is not healthy, going back to $current."
  start "$current" || echo "WARNING: $current is not healthy either."
  exit 1
fi
if [ "$current" != "$SHA" ]; then
  echo "$current" > .release-prev
  echo "$SHA" > .release
fi
echo "Running release: $SHA"
