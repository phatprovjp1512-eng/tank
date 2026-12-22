#!/usr/bin/env node
/**
 * Headless Bot-vs-Bot Balance Simulator for Tank Rush.
 * Loads dist/engine.js directly and measures win rates & kills/match vs baseline (`red`)
 * in BOTH HP/Armor mode and 3-Heart Quick mode.
 *
 * Run from repository root:
 *   node .agents/skills/tank-rush-balance-and-qa/scripts/sim_balance.mjs blade --matches 20
 *   node .agents/skills/tank-rush-balance-and-qa/scripts/sim_balance.mjs all --matches 12 --mode both
 */
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
require(path.join(ROOT, "dist", "engine.js"));

const ALL_HEROES = Object.keys(Engine.CHARACTERS);

function parseArgs(argv) {
  const opts = { hero: "all", matches: 16, mode: "both", ffa: false, maxSec: 45 };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--matches" && argv[i + 1]) opts.matches = Math.max(1, parseInt(argv[++i], 10));
    else if (a === "--mode" && argv[i + 1]) opts.mode = argv[++i];
    else if (a === "--ffa") opts.ffa = true;
    else if (a === "--max-sec" && argv[i + 1]) opts.maxSec = Math.max(10, parseInt(argv[++i], 10));
    else if (!a.startsWith("--")) opts.hero = a;
  }
  return opts;
}

function runDuel(heroId, opponentId, hearts, matches, maxSec) {
  let heroWins = 0;
  let oppWins = 0;
  let draws = 0;
  let heroKills = 0;
  let oppKills = 0;
  const dt = 1 / 30;
  const maxSteps = Math.round(maxSec / dt);

  for (let m = 0; m < matches; m++) {
    // Alternate spawn slot to eliminate spawn bias
    const swapped = m % 2 === 1;
    const roster = swapped
      ? [
          { name: "Opp", bot: true, color: 1, tankId: opponentId },
          { name: "Hero", bot: true, color: 0, tankId: heroId },
        ]
      : [
          { name: "Hero", bot: true, color: 0, tankId: heroId },
          { name: "Opp", bot: true, color: 1, tankId: opponentId },
        ];
    const heroIdx = swapped ? 1 : 0;
    const oppIdx = 1 - heroIdx;
    const eng = new Engine(roster, 1, 0, {
      cols: 15,
      rows: 9,
      mode: "quick",
      hearts,
      roundTime: maxSec,
      maxItems: 0,
    });
    // Skip 3s countdown fast
    eng.state.phase = "play";
    eng.state.time = maxSec;

    for (let step = 0; step < maxSteps && eng.state.phase === "play"; step++) {
      eng.step(dt, []);
    }
    const s = eng.state;
    heroKills += s.players[heroIdx].kills || 0;
    oppKills += s.players[oppIdx].kills || 0;
    if (s.winner === heroIdx) heroWins++;
    else if (s.winner === oppIdx) oppWins++;
    else draws++;
  }

  const ratio = oppWins > 0 ? heroWins / oppWins : heroWins > 0 ? Infinity : 1.0;
  return { heroWins, oppWins, draws, heroKills, oppKills, ratio };
}

function fmtRatio(r) {
  if (!Number.isFinite(r)) return "  INF";
  return r.toFixed(2).padStart(5) + "x";
}

function statusTag(r) {
  if (!Number.isFinite(r) || r > 1.35) return "STRONG";
  if (r < 0.75) return "WEAK";
  if (r >= 0.85 && r <= 1.2) return "TARGET";
  return "WATCH";
}

function main() {
  const opts = parseArgs(process.argv);
  const targets =
    opts.hero === "all"
      ? ALL_HEROES.filter((id) => id !== "red")
      : [opts.hero];

  for (const h of targets) {
    if (!Engine.CHARACTERS[h]) {
      console.error(`Unknown hero '${h}'. Available: ${ALL_HEROES.join(", ")}`);
      process.exit(1);
    }
  }

  const modes =
    opts.mode === "both"
      ? [
          { label: "HP+Armor (0 hearts)", hearts: 0 },
          { label: "3-Heart Quick", hearts: 3 },
        ]
      : opts.mode === "hearts"
      ? [{ label: "3-Heart Quick", hearts: 3 }]
      : [{ label: "HP+Armor (0 hearts)", hearts: 0 }];

  console.log(
    `Tank Rush Bot-vs-Bot Balance Sim (${opts.matches} 1v1 matches per hero vs baseline 'red', max ${opts.maxSec}s/round)`
  );
  console.log("NOTE: Automated bot-vs-bot benchmark only (not human playtesting). Target band: 0.85x - 1.20x.\n");

  for (const mode of modes) {
    console.log(`=== ${mode.label} ===`);
    console.log(
      `${"Hero".padEnd(12)} ${"Wins".padStart(5)} ${"RedW".padStart(5)} ${"Draw".padStart(5)} ${"Win%".padStart(7)} ${"Ratio".padStart(7)}  Status`
    );
    console.log("-".repeat(54));
    for (const h of targets) {
      const r = runDuel(h, "red", mode.hearts, opts.matches, opts.maxSec);
      const decided = r.heroWins + r.oppWins;
      const winPct = decided ? ((100 * r.heroWins) / decided).toFixed(1) + "%" : "  N/A";
      console.log(
        `${h.padEnd(12)} ${String(r.heroWins).padStart(5)} ${String(r.oppWins).padStart(5)} ${String(r.draws).padStart(5)} ${winPct.padStart(7)} ${fmtRatio(r.ratio).padStart(7)}  ${statusTag(r.ratio)}`
      );
    }
    console.log("");
  }
}

main();
