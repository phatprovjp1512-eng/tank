#!/usr/bin/env bash
# Builds the playable prototype beside the real game, never inside it: bash prototypes/hoi-tho-san/build.sh <new empty folder>
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; root="$(cd "$here/../.." && pwd)"; out="${1:?give a folder outside the repo}"
mkdir -p "$out"; [ -z "$(ls -A "$out")" ] || { echo "$out is not empty"; exit 1; }
cp -r "$root/dist" "$root/bundle.cjs" "$out/"
patch -s -d "$out" -p1 < "$here/game.patch"
cp "$here/land.js" "$here/hunt.js" "$here/hunt-art.js" "$out/dist/"
cd "$out" && node bundle.cjs "$out/hoi-tho-san.html" && echo "$out/hoi-tho-san.html"
