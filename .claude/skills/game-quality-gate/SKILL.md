---
name: game-quality-gate
description: Judge whether a game build is actually good enough to ship or show — hard gates, a scored rubric with evidence rules, and a failure-mode catalogue (floaty jump, sponge enemies, economy inflation, and more) with cause and fix. Use before calling any game, template, or prototype done, ready, or polished, and when reviewing someone else's build honestly.
---

> Chép từ github.com/6afe/claude-code-game-dev (MIT, xem LICENSE trong thư mục này). Với Tank Rush, đọc `tank-rush-dungeon/SKILL.md` trước.


# Game Quality Gate

"Done" is a claim, and claims need evidence. This skill is the gate a
build must pass before anyone calls it ready, polished, or respectable —
including your own work, especially your own work. It exists because
feature lists lie: a game can have menus, enemies, and a score and still
not be a game.

## The honesty rule (applies to every score below)

- **No evidence, no points.** A criterion scores above 2/5 only with
  evidence you can point at: a test that ran, a simulation table, a
  playtest note, a profiler capture, a recording. "It should work" is a 2.
- **Label what was proven where.** Logic tested headlessly ≠ rendered in
  the engine ≠ played by a human ≠ shipped. Say which rung you are on:
  `built` → `locally checked` → `runtime-tested in engine` →
  `playtested` → `shipped`. Never skip rungs in wording.
- **Score the build in front of you**, not the design doc, the roadmap,
  or the version you intend to write next.

## Hard gates (any failure = not shippable, regardless of rubric score)

A build that fails a hard gate is not "mostly done". It is not done.

1. **Complete loop.** A new player can start, play, reach a win or lose
   state, and restart — without a developer, a console, or a workaround.
   No dead-end screens, no soft-locks, no "restart by reloading" unless
   that is the documented, working restart.
2. **Output matches the ask.** What was requested is what exists: the
   genre, controls, and scope that were specified, not a nearby easier
   thing. Extra features do not compensate for a missing requested one.
3. **No placeholder in the critical path.** Grey boxes are fine in a
   prototype labelled as one; a "finished" build with placeholder art,
   lorem text, or TODO mechanics in the main loop fails.
4. **First 60 seconds teach the game.** A new player performs the core
   verb successfully within a minute, unaided. If they need the README,
   the gate fails (the README is for developers, not players).
5. **Performance floor.** Holds target frame rate on the target device
   class, measured, not assumed. Hitches on spawn/death/level-up count.
6. **Failure is recoverable.** Death, pause, resize, tab-switch, and
   restart all behave. Losing progress to a crash is a gate failure,
   not a bug for later.

## Rubric (score each 0–5, evidence required above 2)

| Criterion | Weight | 5 looks like | 0 looks like |
|---|---|---|---|
| Playable loop completeness | 25% | Start→play→win/lose→restart, difficulty arc, reason to replay | Demo scene, no end state |
| Game feel | 20% | Buffering/coyote/i-frames tuned per genre table, feedback hierarchy, proportional juice | Input lag, flat hits, shake on everything |
| Balance | 20% | Simulation-backed numbers, pressure/TTK/economy curves reviewed, tails checked | Numbers by vibes, sponge or trivial enemies |
| Performance | 15% | Profiled on target hardware, pools/caps where counts grow, no per-frame allocs in hot paths | Untested, hitches, unbounded spawning |
| Polish & clarity | 20% | Readable states (HP, danger, invulnerability), HUD answers "what now?", accessibility settings for shake/flash | Mystery damage, color-only signals, dead UI |

Weighted score = Σ(score × weight) / 5 × 100.

- **≥ 80 and all hard gates pass:** ship / show it.
- **60–79:** playable, name the two weakest criteria and fix those first.
- **< 60 or any hard-gate failure:** prototype. Say so plainly; do not
  dress it up with adjectives.

## Failure-mode catalogue (symptom → cause → fix → verify)

| Symptom | Usual cause | Fix | Verify by |
|---|---|---|---|
| Floaty jump | Symmetric gravity, no jump cut | Fall gravity 1.5–2.5× rise, release cuts upward velocity ×0.4–0.5 | Apex/landing timing vs genre table |
| Unresponsive controls | No input buffer; anticipation delays physics | Buffer 100–150ms, coyote 80–120ms, effect starts frame 1 | Press jump just before landing/after ledge |
| Sponge enemies | HP scaled, player DPS not; TTK never computed | Compute TTK per enemy/level; basic enemy 2–4 hits early | Balance sim TTK table |
| Trivial enemies / no threat | Pressure ratio < 0.4 all game; contact damage trivial vs i-frames | Raise spawn rate/mix before HP; check incoming DPS vs player HP pool | Pressure-ratio curve |
| Economy inflation | Faucet grows, sink flat | Sinks scale (tiers ×1.5+), diminishing best faucet, simulate 90 days/persona | Faucet/sink sim, optimizer persona |
| Grind wall | XP/cost curve steeper than income curve | Plot time-per-level, not XP-per-level; front-load rewards | Time-to-level table |
| RNG misery | Flat low rate, no pity, mean quoted instead of tail | Pity past the median, dupe conversion, publish odds | p50/p90/p99 Monte-Carlo |
| Feedback inflation | Every event max shake/flash/particles | Feedback budget by event importance; quiet moments | Play muted + eyes-only pass |
| Mystery damage | No i-frame read, no direction indicator, spawn on player | Blink/vignette, spawn distance floor, damage direction cue | Die on purpose; can you say what killed you? |
| Hitch on spawn/death | Instantiate/free in hot path, first-use shader/texture compile | Pools, warm-up spawns, caps on alive count | Profiler during peak wave |
| Difficulty cliff | One variable (HP) scaled exponentially, no new decisions | Scale mix/behaviour/constraints; pressure ratio crosses 1.0 late, briefly | Pressure curve + playtest success by attempt |
| Soft-lock / dead end | State machine missing transition (pause during game over, restart from victory) | Enumerate states × inputs; test every transition | State-machine test (headless if logic is separable) |

## How to run the gate

1. List hard gates, pass/fail each, with the evidence (or its absence).
2. Score the rubric; attach evidence per criterion or cap at 2.
3. Name the top failure modes present, with cause and fix — not a
   generic wishlist.
4. Verdict in one sentence using the rung labels: e.g. "Locally checked
   prototype, 69/100, hard gates pass except human playtest pending."
5. If asked to improve it: fix hard gates first, then weakest rubric
   criteria, one variable at a time, re-run the evidence.

## Pitfalls

- Scoring the intention ("the full game will have…") instead of the build.
- Averaging away a hard-gate failure with polish points.
- Calling headless logic tests "the game works" — they prove rules, not
  rendering, input feel, or fun.
- Adding content to raise the score when the loop itself is weak. Depth
  in one genre beats shallow coverage of five.

