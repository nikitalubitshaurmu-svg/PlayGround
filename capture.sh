#!/usr/bin/env bash
set -euo pipefail
PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$PROJECT_DIR"

: "${RUNTIME_DIR:?RUNTIME_DIR must point to the runtime scripts}"
: "${CAPTURE_URL:?Set CAPTURE_URL to the exact preview URL}"
: "${CAPTURE_DIR:?Set CAPTURE_DIR to an evidence directory}"

case "$CAPTURE_URL" in
  https://*|http://*) ;;
  *) echo 'CAPTURE_URL must be an absolute HTTP(S) URL.' >&2; exit 1 ;;
esac
case "$CAPTURE_DIR" in
  /*) ;;
  *) echo 'CAPTURE_DIR must be an absolute path outside the project.' >&2; exit 1 ;;
esac
case "$CAPTURE_DIR/" in
  "$PROJECT_DIR/"|"$PROJECT_DIR/"*) echo 'CAPTURE_DIR must be outside the project directory.' >&2; exit 1 ;;
esac

run_timed() {
  /usr/bin/time -p "$@"
}

run_timed mkdir -p "$CAPTURE_DIR"
export CAPTURE_STRICT=1
export CAPTURE_READY_SELECTOR='canvas#game'
run_timed node "$RUNTIME_DIR/scripts/default-capture.mjs"
