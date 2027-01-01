#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$ROOT_DIR"

echo "Node version: $(node --version)"
node tests/physics.cjs
node tests/rooms.cjs
node build.mjs
node tests/worker.mjs

TMP_BUNDLE="$(mktemp /tmp/tank-rush-bundle.XXXXXX.html)"
trap 'rm -f "$TMP_BUNDLE"' EXIT
node bundle.cjs "$TMP_BUNDLE"
test -s "$TMP_BUNDLE"
echo "Standalone bundle smoke test passed ($(wc -c < "$TMP_BUNDLE") bytes)"
