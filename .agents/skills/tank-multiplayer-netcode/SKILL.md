---
name: tank-multiplayer-netcode
description: >-
  Guides building and debugging Tank Rush 2-4 player online multiplayer, PeerJS
  WebRTC and BroadcastChannel rooms, validFrame schema validation, client-side
  prediction, reconciliation, and disconnect handling. Use when changing netcode,
  lobbies, invite links, lag compensation, or room sync.
---

# Tank Rush Multiplayer & Netcode Workflow

Use this skill when modifying `dist/network.js`, multiplayer flow in `dist/app.js`, or room tests in `tests/rooms.cjs`.

## Architecture & Authority Contract

- **Host-authoritative simulation:** Only the host instantiates and steps `Engine`. Guests send only bounded control inputs (`sendInput`); host broadcasts state snapshots (`sendState`, floats rounded to 3 decimal places via `roundNumbers`).
- **Transport:** PeerJS 1.5.5 (`dist/peerjs.min.js`) handles WebRTC signaling with room prefix `tkr-v2-` and 6-character alphanumeric room codes. Same-browser tabs also support offline `BroadcastChannel` discovery (`probe`/`found`).
- **Walls sync:** Maze walls are transmitted on round changes rather than every frame; verify `s.walls` updates cleanly on new rounds and rematches.

## Required Safety & Sync Checks

1. **Frame validation (`validFrame` in `dist/network.js`):**
   - Every remote state frame is validated before rendering.
   - Whenever adding new fields, phases, power-ups, or projectile arrays in `dist/engine.js`, update `validFrame(s, count)` with strict finite-number and array-length bounds (`< 256`, missiles/beams `<= 20`).
2. **Input sanitization:**
   - Keep `cleanName` NFC-normalized, stripped of control/bidi/HTML chars, and bounded.
   - Only pass expected control keys (`up`, `down`, `left`, `right`, `a`, `moveA`, `turn`, `fire`, `seq`) upstream.
3. **Client prediction & reconciliation (`dist/app.js`):**
   - `guestStep(mine, now, dt)` predicts local tank movement via `Engine.movePlayer(predicted, mine, dt, state.walls)`.
   - `reconcile()` replays unacknowledged inputs against authoritative host state; `interpolate(now)` smooths remote entities.
   - Any movement-speed, collision, or control change in `Engine.movePlayer` must remain deterministic and side-effect-free so prediction never drifts.
4. **Room lifecycle & edge cases:**
   - Max 4 players: reject a 5th player with Vietnamese error (`Phòng đã đủ 4 người chơi.`).
   - Reject late joiners once the match starts (`Trận đấu đã bắt đầu...`).
   - Guest disconnect mid-match: convert that slot to a bot (`disconnect` event) so the match continues; host disconnect closes the room cleanly.
   - Invite links use `#<CODE>`; remember `/signin-with-chatgpt` redirects to `/` without preserving the hash fragment.

## Verification

1. Run automated 4-player room, sync, disconnect, and rematch tests:
   ```bash
   node tests/rooms.cjs
   ```
   Confirm output: `4-player match and rematch passed`.
2. Also run `node tests/physics.cjs` if movement or state format changed.
3. **Important testing caveat:** Opening two tabs in the same browser uses `BroadcastChannel`, which tests UI/protocol flow but does **not** verify cross-network WebRTC/NAT traversal over PeerJS Cloud. Note this limitation explicitly when reporting test coverage.
