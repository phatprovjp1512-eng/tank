#!/usr/bin/env node
// Rebuild dist/sprites.js from assets/sprites/manifest.json and the PNG sheets it names.
// Run from the repo root:  node .claude/skills/tank-rush-character-art/scripts/embed_sprites.mjs [--check]
// --check only reports whether dist/sprites.js is up to date (exit 1 if not).
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const SRC = join(ROOT, "assets", "sprites");
const OUT = join(ROOT, "dist", "sprites.js");
const manifest = JSON.parse(readFileSync(join(SRC, "manifest.json"), "utf8"));

const files = [];
for (const ch of Object.values(manifest.characters)) {
  for (const sheet of Object.values(ch)) {
    if (sheet && typeof sheet === "object" && typeof sheet.file === "string" && !files.includes(sheet.file)) files.push(sheet.file);
  }
}
const dataUris = {};
for (const f of files) dataUris[f] = "data:image/png;base64," + readFileSync(join(SRC, f)).toString("base64");
const names = Object.values(manifest.characters).map(c => c.name).join(", ");

const js = `// Auto-embedded ${manifest.pixelHeight}px binary-alpha pixel-art sprite sheets (${names}).
// Source assets live in assets/sprites/ with assets/sprites/manifest.json.
(() => {
  'use strict';
  const manifest = ${JSON.stringify(manifest)};
  const dataUris = ${JSON.stringify(dataUris)};
  const images = {};
  const loaded = {};
  const listeners = [];

  for (const [file, uri] of Object.entries(dataUris)) {
    const img = new Image();
    img.decoding = 'sync';
    img.onload = () => {
      loaded[file] = true;
      for (const fn of listeners) {
        try { fn(file); } catch {}
      }
    };
    img.src = uri;
    images[file] = img;
  }

  window.SpriteSheets = {
    manifest,
    images,
    ready(file) {
      return Boolean(loaded[file] && images[file]?.naturalWidth > 0);
    },
    onLoad(fn) {
      if (typeof fn !== 'function') return;
      listeners.push(fn);
      if (Object.keys(dataUris).every((k) => loaded[k])) fn('all');
    }
  };
})();
`;
let old = "";
try { old = readFileSync(OUT, "utf8"); } catch {}
if (process.argv.includes("--check")) {
  console.log(old === js ? "dist/sprites.js is up to date" : "dist/sprites.js is STALE: rerun without --check");
  process.exit(old === js ? 0 : 1);
}
writeFileSync(OUT, js);
console.log(`wrote dist/sprites.js: ${files.length} sheets, ${js.length} bytes${old === js ? " (unchanged)" : ""}`);
