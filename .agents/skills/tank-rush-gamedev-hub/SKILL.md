---
name: tank-rush-gamedev-hub
description: >-
  Master hub and workflow router for Tank Rush game development (2D top-down
  42px anime-chibi pixel-art arena shooter/brawler on Canvas 2D + Web Audio +
  PeerJS). Use first whenever designing, building, auditing, or polishing Tank
  Rush heroes, skins, character appearance, 8-direction movement/animation,
  movement physics, combat skills, VFX, SFX, maps, bot AI, balance, or releases.
---

# Tank Rush — Game Development Hub

Read this hub first before starting any Tank Rush task. It maps the live game
architecture, owner rules, and routes to the specialized skills in
`.agents/skills/` and bridged skills in `.claude/skills/`.

## Skill Routing Map

| Task | Primary Skill | Companion / Toolkit |
| --- | --- | --- |
| Hero concept, cast silhouette/color niche, layered fantasy costume & anti-ugliness gates | `tank-rush-hero-concept-design` | `hero-design`, `tank-rush-character-appearance` |
| Painterly 42px anime-chibi sprite creation (reference-anchored hybrid pipeline) | `tank-rush-hybrid-sprite-pipeline` | `pixel-art-studio`, `pixel-art`, `codixel` |
| Character appearance QA, cast parity, floor contrast, skins | `tank-rush-character-appearance` | `tank-rush-hero-concept-design`, `tank-rush-hybrid-sprite-pipeline` |
| Cast-wide frame audit, seam/stiffness/orphan repair & multi-frame action upgrades | `tank-rush-frame-audit-repair` | `tank-rush-character-movement`, `pixelcore`, `check_sheets.py` |
| 8-dir walk/run/action animation, stride craft, movement physics, terrain/portals, input feel, netcode | `tank-rush-character-movement` | `pixel-art-studio` (`references/animation.md`), `codixel` (`P.Rig`) |
| Combat kit design, Hold-to-Aim Q, Canvas 2D pixel VFX, hitstop/shake, Web Audio SFX | `tank-rush-combat-vfx-audio` | `tank-rush-vfx-polish-mastery`, `tank-rush-hero-kit`, `pixelfx`, `spritefx`, `skill-design` |
| High-craft pixel VFX choreography, 5-phase timing, aerial/leap/dash/slam juice | `tank-rush-vfx-polish-mastery` | `pixelfx`, `spritefx`, `tank-rush-combat-vfx-audio`, `gamedev-craft-feedback` |
| Maps, terrain (`terrain`), bushes, water, portals, themes, procedural layouts | `tank-rush-map-design` | `level-design`, `procedural-gen`, `roguelike` |
| Dual-mode & multi-mode balance, Bot AI & training, automated QA, build & `SHA256SUMS` | `tank-rush-balance-and-qa` | `tank-rush-qa`, `enemy-design` |

## Live Game Snapshot (Current Architecture)

- **Viewport & rendering**: `960×576` logical Canvas 2D, `CAMERA_ZOOM = 1.5` (shared keyboard stays `1.0`), `imageSmoothingEnabled = false`, binary alpha (`0` or `255`), `42px` hero height. Maps > 13M px² stream via `512px` terrain chunks (`paintRegion` / `blitGround`).
- **Game modes** (`GAME_MODES` in `dist/app.js`, `Engine` in `dist/engine.js`):
  - `royale` (**Chạy Bo**): `129×89` giant island, up to 20 players, waiting lobby (`Sân Bay`), drop plane (`air: 'plane'`) + steerable parachute (`air: 'chute'`), shrinking safe zone, portals, rivers/lakes, HP + Armor.
  - `team` (**Đấu Đội 4v4**): `21×11` symmetrical 3-lane arenas (with bases, respawns, portals, bushes, water), 8 players, matchmaking, `MODE_TUNE.team`.
  - `brawl` (**Hỗn Chiến**): `25×15` 7-hero FFA arenas, `MODE_TUNE.brawl`.
  - `explore` (**Thám Hiểm Hầm Ngục**): `27×19` 3-floor dungeon with stairs, fog of war, 5 chests or 4 Guards (`team: 'mob'`).
  - `quick` (**Bắn Nhau Nhanh**): `15×9` (4p) or `21×13` (>4p), unlimited time, **3 Hearts** (`HEART_GRACE = 2.5s`), map pickups, first to 5.
  - `test` (**Test Nhân Vật**): open training yard with 4 cover pillars, 2 dummies, 2.4s Q cooldown, live hero switcher.
- **Current 8-Hero Cast**:
  - **Playable (`PLAYABLE`)**: `red` (`nam-sung-luc`), `green` (`nu-tieu-lien`), `hunter` (`lao-thu`).
  - **Preview (`preview: true`, Test Nhân Vật / Brawl / Team)**: `engineer` (`ky-su-drone`), `blade` (`song-kiem`), `puppeteer` (`roi-su`), `knight` (`hiep-si`), `chakram` (`vong-dao` — Chiến Binh Vòng Đao).

## Owner's Non-Negotiable Rules

1. **Nam Súng Lục (`red`) and Nữ Tiểu Liên (`green`) are one hero in two looks.** Keep `WEAPONS`, `CHARACTERS`, and `SKILLS` identical (enforced by `tests/physics.cjs`).
2. **No magic in base heroes.** Magic aesthetics belong strictly to cosmetic skins (e.g., *Huyết Quỷ Thư*). Base heroes & portals are physical/mechanical.
3. **Skins are purely cosmetic.** Same hitbox, timing, frame layout, and stats.
4. **Original art only.** Never copy characters, maps, names, or sprites from other games.
5. **No paid image-generation APIs.** Author sprites deterministically in code (`assets/art-src/<id>/`) or clean user-supplied references locally.
6. **Multi-agent repo hygiene.** Both Antigravity and Claude Code push to `main`. Always run `git fetch origin main` and inspect `git log HEAD..origin/main` before modifying sprites or code. Do NOT rerun legacy `assets/art-src/song-kiem/build.py`, `roi-su/build.py`, or `hiep-si/build.py` (they predate the anime-chibi redesigns); use `upgrade_run.py` for `hiep-si`/`roi-su` run cycles.
7. **Never edit `dist/sprites.js` by hand.** Run `node .claude/skills/tank-rush-character-art/scripts/embed_sprites.mjs`.
8. **VFX never changes gameplay rules.** All damage, hitboxes, terrain, cooldowns, and movement live in `dist/engine.js`.

## End-to-End Hero Shipping Pipeline

1. **Concept & Roster Gap** → Propose 2–3 original silhouettes, palettes, and combat hooks distinct from all 8 existing heroes (`tank-rush-character-appearance`). Wait for user sign-off.
2. **Kit & Movement Contract** → Lock normal attack, Hold-Q skill, mobility budget, counterplay weakness, and multi-mode numbers (`tank-rush-character-movement`, `tank-rush-combat-vfx-audio`).
3. **Visual & Motion Audit** → Run all 3 checkers until 0 errors:
   - `python3 .agents/skills/tank-rush-character-appearance/scripts/audit_appearance.py <id> --lineup /tmp/lineup.png`
   - `python3 .agents/skills/tank-rush-character-movement/scripts/audit_movement.py <id> --gif /tmp/move.gif --strip /tmp/strip.png`
   - `python3 .claude/skills/tank-rush-character-art/scripts/check_sheets.py <id>`
4. **Manifest & Embed** → Update `assets/sprites/manifest.json` and run `node .claude/skills/tank-rush-character-art/scripts/embed_sprites.mjs`.
5. **Wire Game Code** → Follow `tank-rush-hero-kit` across `dist/engine.js`, `dist/network.js`, `dist/showcase.js`, `dist/render.js`, `dist/app.js`.
6. **Full QA, Bot Training & Release** → Follow `tank-rush-balance-and-qa` and `tank-rush-qa`: `physics.cjs`, `audit.cjs`, `rooms.cjs`, `match.cjs`, `build.mjs`, `worker.mjs`, `bundle.cjs`, `browser-smoke.cjs`, `tournament.cjs`/`brawl.cjs`/`team.cjs`, `SHA256SUMS`.
