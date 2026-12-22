---
name: tank-rush-balance-and-qa
description: >-
  Dual-mode combat balancing (HP/Armor vs 3-Heart Quick mode), Bot AI (think)
  authoring, automated headless simulation, test suite execution, bundling, and
  SHA256SUMS release verification for Tank Rush. Use when tuning hero numbers,
  promoting a preview hero to PLAYABLE, adding bot AI for a new hero, running
  balance simulations, or preparing a Tank Rush release build.
---

# Tank Rush — Dual-Mode Balance, Bot AI & Release QA

Use this skill whenever tuning numbers, writing bot AI, promoting a preview
hero (`preview: true` → playable), or running the release verification gate.

## 1. The Dual-Mode Balance Problem

Tank Rush has two fundamentally different damage models:

| Mode | Survival Pool | Key Dynamics | Common Pitfall |
| --- | --- | --- | --- |
| **HP + Armor** (`royale`, `explore`) | `90–100 HP` + `50 Armor` (`armorRegen: 4s delay, 10/s`) | DPS, chip damage, armor-regen disengage, burst thresholds | Melee/low-damage heroes underperform if they need 10+ hits; small `14→15` dmg bumps can flip breakpoint TTK drastically |
| **3 Hearts** (`quick`) | `3 Hearts`, `HEART_GRACE = 2.5 s` invulnerability after losing a heart | Hit reliability beats raw DPS; multi-hit fans/melee/shields easily crush gun bots that miss or shoot slowly | Unreliable gun bots vs guaranteed melee/fan hits inflate melee win rate `2×–4×` |

### Balancing Design Levers (Keep Both Modes Healthy)

- **Target Band**: In headless bot simulations against baseline `red` / `green`,
  aim for **0.85× – 1.20×** win/damage parity in HP/Armor mode.
- **Separate Heart-Mode Tuning**: Whenever a hero has spammy low-damage hits,
  summon chips, or defensive slams, DO NOT break HP mode to fix Heart mode —
  use Heart-mode-specific rules:
  - Secondary effect instead of heart loss (e.g., Song Kiếm `Đâm Lén` applies
    `60%` slow in Heart mode; Rối Sư puppet poke pushes back instead of taking
    a heart; Hiệp Sĩ shield slam requires `>= heartCharge` blocks to cost a heart).
  - Multi-projectile protection (e.g., `invuln` blink prevents a 3-knife fan
    from taking multiple hearts at once).
- **Always label bot runs honestly**: Bot simulations measure **bot-vs-bot**
  strength (gun bots shoot slower and don't kite like humans). Always note run
  count and never call bot sims "human playtesting".

## 2. Running Automated Balance Benchmarks

Use the official multi-threaded tournament & mode benchmarks (or the quick 1v1 helper):

```bash
# Full round-robin 8-hero tournament (6000-8000 rounds recommended for tuning; target 48-53%)
node tests/tournament.cjs 8000

# Hỗn Chiến (7-hero FFA, target >= 10% win rate per hero; tuned via MODE_TUNE.brawl)
node tests/brawl.cjs 2000

# Đấu Đội 4v4 (target 47-53% team win rate; tuned via MODE_TUNE.team)
node tests/team.cjs 1000

# Quick 1v1 spot-check against baseline 'red'
node .agents/skills/tank-rush-balance-and-qa/scripts/sim_balance.mjs blade --matches 20

# Retrain bot tactical weights (TACTIC_KEYS -> TRAINED) after tuning numbers or think()
node tests/train.cjs 8 250 --write
```

## 3. Bot AI (`think()` in `dist/engine.js`) Rules

Every hero must have competent bot logic in `think()` so solo matches and
disconnected-player takeovers feel smart and fair:

1. **Respect global tactical states first**: skip `air: 'plane' | 'chute'`, handle
   `p.air`, `p.piloting`, `outOfZone`, `squadMove` (Team 4v4 — never walk into
   enemy base), bush stealth (`hideMove`), low-ammo reload, and armor regen wait.
2. **Match gun-bot reaction cadence**: enforce the same fire cadence
   (`brain.load = 0.85 + Math.random() * 0.85`) and aim scatter (`brain.error`)
   across melee/skill heroes so bot benchmarks stay honest.
3. **Never waste shots on invulnerable targets**: respect `untouchable`
   (blinking `invuln`, airborne, or Knight shield facing the bot).
4. **Hazard & portal awareness**: dodge `leap`/`drill` red landing circles and
   route across portals via `waypoint()` (`engine.gateOf`).

## 4. Full Release QA & Packaging Gate

Run **every** command below from the repository root (see also `tank-rush-qa`):

```bash
# 1. JS syntax + Sprite & animation verification (must have 0 errors)
for f in dist/*.js; do node --check "$f" || exit 1; done
python3 .claude/skills/tank-rush-character-art/scripts/check_sheets.py
python3 .agents/skills/tank-rush-character-appearance/scripts/audit_appearance.py
python3 .agents/skills/tank-rush-character-movement/scripts/audit_movement.py

# 2. Verify dist/sprites.js matches assets/sprites/ (re-embed if STALE!)
node .claude/skills/tank-rush-character-art/scripts/embed_sprites.mjs --check

# 3. Core engine, soak audit, rooms, and 4v4 matchmaking tests
timeout 450 node tests/physics.cjs
node tests/audit.cjs
node tests/rooms.cjs
node tests/match.cjs

# 4. Worker build, worker test, standalone HTML release bundle, and browser smoke
node build.mjs
node tests/worker.mjs
node bundle.cjs releases/Tank-Rush.html
node tests/browser-smoke.cjs
```

Regenerate `SHA256SUMS` (stage new files first or include all tracked files plus
`dist/server/index.js` and `dist/.openai/hosting.json`) and verify:

```bash
sha256sum -c SHA256SUMS | grep -vc ": OK$"   # must print 0
```
