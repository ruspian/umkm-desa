#!/usr/bin/env bash
# Deploy otomatis ke server sendiri: tarik kode terbaru dari main, bangun ulang
# kalau ada perubahan, lalu pastikan web sehat. Kalau versi baru tidak sehat,
# kembali ke versi sebelumnya dan tidak mencoba commit yang sama lagi.
#
# Dijalankan berkala lewat cron (lihat README, bagian "Deploy otomatis").
# Aman dijalankan sesering apa pun: tanpa perubahan, skrip langsung selesai.

set -euo pipefail

cd "$(dirname "$0")/.."

BRANCH="${DEPLOY_BRANCH:-main}"
HEALTH_TIMEOUT="${DEPLOY_HEALTH_TIMEOUT:-180}"
STATE_DIR="${DEPLOY_STATE_DIR:-/var/tmp}"
FAILED_FILE="$STATE_DIR/asli-deploy-failed"
COMPOSE=(docker compose --profile tunnel)

log() { echo "$(date -Is) $*"; }

# Satu deploy dalam satu waktu
exec 9>"$STATE_DIR/asli-deploy.lock"
if ! flock -n 9; then
  log "deploy lain masih berjalan, dilewati"
  exit 0
fi

# Git dijalankan sebagai pemilik folder, supaya cron milik root tidak kena
# peringatan "dubious ownership"
OWNER="$(stat -c %U .git)"
git_run() {
  if [ "$(id -un)" != "$OWNER" ]; then
    sudo -u "$OWNER" git "$@"
  else
    git "$@"
  fi
}

CURRENT_BRANCH="$(git_run rev-parse --abbrev-ref HEAD)"
if [ "$CURRENT_BRANCH" != "$BRANCH" ]; then
  log "folder ini di cabang '$CURRENT_BRANCH', bukan '$BRANCH'. Dilewati."
  exit 1
fi

git_run fetch --quiet origin "$BRANCH"
LOCAL="$(git_run rev-parse HEAD)"
REMOTE="$(git_run rev-parse "origin/$BRANCH")"

[ "$LOCAL" = "$REMOTE" ] && exit 0

if [ -f "$FAILED_FILE" ] && [ "$(cat "$FAILED_FILE")" = "$REMOTE" ]; then
  # Sudah pernah dicoba dan gagal. Menunggu commit baru, bukan mengulang tiap menit.
  exit 0
fi

app_status() {
  local id
  id="$(docker compose ps -q app 2>/dev/null || true)"
  [ -n "$id" ] || { echo "tidak-ada"; return; }
  docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' "$id"
}

wait_healthy() {
  local waited=0 status
  while [ "$waited" -lt "$HEALTH_TIMEOUT" ]; do
    status="$(app_status)"
    if [ "$status" = "healthy" ] || [ "$status" = "running" ]; then
      return 0
    fi
    sleep 5
    waited=$((waited + 5))
  done
  return 1
}

log "deploy ${LOCAL:0:7} -> ${REMOTE:0:7}"
git_run merge --ff-only --quiet "origin/$BRANCH"

if "${COMPOSE[@]}" up -d --build && wait_healthy; then
  rm -f "$FAILED_FILE"
  docker image prune -f >/dev/null || true
  log "selesai, versi ${REMOTE:0:7} berjalan"
  exit 0
fi

log "GAGAL: versi ${REMOTE:0:7} tidak sehat. Kembali ke ${LOCAL:0:7}."
echo "$REMOTE" > "$FAILED_FILE"
git_run reset --keep --quiet "$LOCAL"
"${COMPOSE[@]}" up -d --build || log "peringatan: gagal menjalankan versi sebelumnya, cek 'docker compose logs'"
exit 1
