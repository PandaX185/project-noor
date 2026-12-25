#!/usr/bin/env bash
set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)"
cd "$ROOT_DIR"
npx rolldown "$SCRIPT_DIR/chk.ts" --file /tmp/chk.out.mjs --platform node >/dev/null
node /tmp/chk.out.mjs "$@"
