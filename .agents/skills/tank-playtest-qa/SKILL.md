---
name: tank-playtest-qa
description: >-
  Guides live browser playtesting and visual QA for Tank Rush on desktop and
  mobile viewports. Use after UI, rendering, control, or gameplay changes to
  verify the running game visually and catch runtime console errors.
---

# Tank Rush Live Browser Playtest & Visual QA

Use this skill to visually inspect and playtest Tank Rush in a real browser after modifying visuals, controls, UI flows, or gameplay.

## Steps

1. **Start a local static server from repository root** (as a background daemon so the browser subagent can reach it):
   ```bash
   python3 -m http.server 3000 --bind 127.0.0.1 --directory dist
   ```
   (Run with `IsDaemon: true` when using `run_command`.)

2. **Open and inspect `http://127.0.0.1:3000/` using the browser subagent:**
   - Verify **zero** uncaught JavaScript console errors or failed asset requests (fonts, SVGs, PNGs, scripts).
   - **Home screen (`#home`):** Confirm logo, animated green/red hero tanks (`#green`, `#red`), Vietnamese buttons (`CHƠI NGAY`, `Tạo phòng`, `Vào phòng`, `2 người cùng máy`), sound/help/fullscreen controls.
   - **Quick play (`#quick`):** Click `CHƠI NGAY`, wait through the 3s countdown, verify `#arena` (`960x576`) renders maze walls, tanks, treads, turret aiming, HUD (`#scores`, `#round`, `#time`), and test movement (`WASD`) + firing (`Space`/click).
   - **Pause & Help modals:** Trigger `Esc`/`P` (`#menu`) and `#help` to confirm Vietnamese text layout, readability, and clean dismissal.
   - **Room UI (`#create` / `#enter`):** Confirm 6-character room code generation, copy invite button, and clean error handling on invalid room codes.
   - **Mobile viewport check (e.g., `390x844` or narrow landscape):** Confirm `#touch` controls (`#stick` and `#fire`) appear without clipping `#stage` or overlapping `#top`/`#bottom`.

3. **Stop the local server** when playtesting is complete if no longer needed.

## Known Environment Expectations

- On `http://127.0.0.1:3000/`, `/signin-with-chatgpt` and `/signout-with-chatgpt` do not exist (only available on deployed Sites with Worker + auth gateway). Do not treat a 404 on those auth routes during localhost testing as a game bug.
- Testing two tabs on `http://127.0.0.1:3000/` exercises `BroadcastChannel`, not PeerJS Internet WebRTC.
