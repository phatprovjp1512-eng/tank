---
name: game-bosses
description: "Build one boss attack the player can beat, then the whole fight - tell, commitment, contact, recovery, counterplay, second decision in phase two, defeat and payout saved once. Use for a new boss or move, or a boss that feels unfair or hits through cover."
---

> Chép từ github.com/MengTo/Skills (MIT, xem LICENSE trong thư mục này). Với Tank Rush, đọc `tank-rush-dungeon/SKILL.md` trước. Ví dụ là game 3D có xương nhân vật; phần lấy dùng là nhịp đòn, khoá hướng, một lần trúng một lần tính, và bảng triệu chứng trong `references/rain-hollow.md`. Không chép script và ảnh.

# Game Bosses

Start with the player's answer. For the Keywarden in Rain Hollow I wanted you to see a chain wind up, step out of its path and get to his exposed side while he hauled it back. That sentence tells you what the room, rig and combat clock need to do.

## Build one attack you can beat

1. **Find the authority.** Locate the current AI decision, fixed update, collision queries, pose sampler, combat events and save record. Run an existing fight first. Record the target, distance, frame of commitment, first damaging tick and first safe punish. Preserve working timings when the request is visual.
2. **Choose the room with the attack in mind.** Project the boss's reach onto the floor. Fit its body, the backswing, two escape routes and a path for the player to close distance. Stand at the door and at the near wall with the live camera. Keep the attacking hand and the safe lane in view.
3. **Commit before contact.** Write one row per move with its range, aim cutoff, active interval, physical source, possible defenses, recovery and next legal moves. A queued phase change waits for a decision boundary. Give each follow-up its own strike ID and time measured from a common origin.
4. **Resolve the strike once.** Cache the locked bearing and target ID. Clip reach against the scene at weapon height. Sweep the moving volume over each active step. A geometric miss can connect later in the window. Consume a valid overlap once, including a block or invulnerable roll. Route damage, pull, hit stop, sound, shake and damage numbers from the resolved event.
5. **Pose the outcome.** Sample the stance, apply shoulder and grip corrections, refresh transforms, then attach the weapon. Pass the clipped reach to the pose and the danger indicator. Give a miss, shield contact and a wall stop different returns. Cancel temporary geometry on stagger, death or unload. Keep separate pose state for simultaneous instances.
6. **Add the second decision.** Change the player's answer in phase two. Try a delayed second cut after a familiar lift, a stationary web under an early aim point, or a volley from individually blockable mouths. Keep a punish window. Stagger escorts so a gap in the boss's pattern remains playable.
7. **Finish the room.** Persist the defeat ID and payout together. Retire hazards by owner. Let a dissolving spirit linger visually after disabling its attacks and targeting. Reopen the save and revisit the room.

Read [How I built the four guardians](references/rain-hollow.md) for the hook timing, Queen's web, Hart's charge, three-jaw volley and placement rules. Use the rigging notes there when a good-looking attack feels late or detached.

## Check the result in the game

Replay the same input with the camera facing the opposite way, one render stall, a wall closing during release, a late entry and an interrupted recovery. Compare event logs and frames at lock, contact and withdrawal. If event ticks differ, trace the simulation first. If only the hand or effect drifts, fix pose sampling or transforms. Verify the fight at normal speed with sound off and with reduced motion enabled.

Deliver the move table, replay inputs, measured failure and fix, and the remaining untested cases. A passing example is evidence about the example. Verify the real encounter separately.
