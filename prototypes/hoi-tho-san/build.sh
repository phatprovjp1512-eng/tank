#!/usr/bin/env bash
# Builds the playable prototype beside the real game, never inside it: bash prototypes/hoi-tho-san/build.sh <new empty folder>
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; root="$(cd "$here/../.." && pwd)"; out="${1:?give a folder outside the repo}"
mkdir -p "$out"; [ -z "$(ls -A "$out")" ] || { echo "$out is not empty"; exit 1; }
out="$(cd "$out" && pwd)"
mkdir "$out/assets"; cp -r "$root/dist" "$root/bundle.cjs" "$out/"; cp -r "$root/assets/sprites" "$out/assets/"
patch -s -d "$out" -p1 < "$here/game.patch"
cp "$here"/src/*.js "$out/dist/"; cp "$here"/sprites/*.png "$out/assets/sprites/"
cd "$out" && node "$root/.claude/skills/tank-rush-character-art/scripts/embed_sprites.mjs" && node bundle.cjs "$out/hoi-tho-san.html" && echo "$out/hoi-tho-san.html"
