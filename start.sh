#!/usr/bin/env bash
set -euo pipefail
PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$PROJECT_DIR"
PORT="${PORT:-3000}"
DIST_DIR="$PROJECT_DIR/dist"
METADATA_DIR="${OPENCODE_WEB_DIR:-/home/runner/work/_temp/omgithub-web}"
export PORT

run_timed() {
  /usr/bin/time -p "$@"
}

run_timed npm install --ignore-scripts --no-audit --no-fund --package-lock=false
run_timed mkdir -p "$DIST_DIR" "$METADATA_DIR"
run_timed cp "$PROJECT_DIR/index.html" "$PROJECT_DIR/game.js" "$PROJECT_DIR/style.css" "$PROJECT_DIR/favicon.ico" "$DIST_DIR/"
run_timed node -e 'const fs=require("fs"); const p=process.argv[1], d=process.argv[2]; fs.writeFileSync(p, JSON.stringify({project:d,directory:d+"/dist"}, null, 2)+"\n")' "$METADATA_DIR/deployment-output.json" "$PROJECT_DIR"
run_timed python3 -m http.server "$PORT" --bind 0.0.0.0 --directory "$DIST_DIR"
