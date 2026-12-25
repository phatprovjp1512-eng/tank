---
name: adhd
description: Find ideas past the obvious ones - write ideas under several strange points of view that never see each other (a small child, four friends on a call, "nobody may attack", an old street game, a trade), judge only afterwards, name the traps, deepen the best three. Use on /adhd, or when the owner wants new ideas for a mechanic, feature, job, boss or name and the first answers sound familiar. Not for bugs with a known cause, look-ups or small fixes.
license: MIT
---

> Chép từ github.com/UditAkhourii/adhd (MIT, xem LICENSE). Đã sửa cho repo này: thêm góc nhìn và bẫy riêng của game, thêm cách chạy không cần agent, bớt góc nhìn chỉ dành cho máy chủ, bỏ phần cài công cụ dòng lệnh. Với Tank Rush, đọc `tank-rush-identity` trước.

# ADHD

Stop picking the textbook answer. The first three answers are the ones anybody would give in thirty seconds: correct and forgettable. The interesting answers live past number three, in the awkward middle nobody walks into. This skill walks there.

## Before you start

Ask three questions. If any answer is no, skip this skill and answer directly.

1. **Open-ended?** Are there several good answers, or is there one right one?
2. **Worth it?** Would the obvious answer cost a lot if it were wrong: a new core mechanic, a new mode, the hook of a story job, the name of something players will say aloud?
3. **Open phrasing?** If the owner said "quick" or "just", they want the direct answer.

### Two ways to run it

| Way | When | How |
|---|---|---|
| **Sealed pages** (default) | Always allowed | One frame at a time, by yourself. Write its six ideas to its own scratch file, close it, go to the next. Never reopen or refer to an earlier page until every frame is done |
| **Separate agents** | Only when the owner typed `/adhd` or agreed to agents for this | One agent per frame, all started together, none seeing another's output. About 8 agent calls in all, so it costs several times more |

Sealed pages are weaker: earlier ideas still leak into later ones. Make up for it by choosing frames that are far apart, and by throwing out any idea that is an earlier one in new clothes. Say which way you used.

## The loop

Two strict phases. Mixing them kills idea quality, because the critic strangles the generator.

### Phase 1: Diverge (no critic)

1. Write the problem in one line, then list what is fixed: the owner's rules and decisions already made.
2. Pick 5 frames. At least three from the game table, and always one tagged `wild`.
3. For each frame, follow this instruction exactly, and give it to the agent word for word if you use agents:

   > You are in DIVERGENT mode. You are a generator, not a critic.
   > Generate 6 short distinct ideas under this frame. Each idea is one
   > phrase or one sentence. Do not evaluate. Do not rank. Do not hedge.
   > The first three obvious answers everyone would give are banned.
   > Push past them into the awkward middle.

### Phase 2: Focus (critic on)

1. **Score.** Rate each idea 0 to 10 on novelty (distance from the obvious default), viability (could it ship in this game) and fit (does it answer the problem).
2. **Name the traps.** An idea that looks attractive but has a hidden cost gets one line saying why. See the list below.
3. **Cluster.** 3 to 6 groups by underlying angle, not by surface words.
4. **Deepen the top 3.** Rank by novelty 0.35 + viability 0.40 + fit 0.25, leave out traps. For each: how it works in 4 to 8 sentences, the risk that would sink it, the first concrete step, and 3 variations.

## Frames for this game

| Frame | Point of view | Tags |
|---|---|---|
| **Đứa em tám tuổi** | Cầm máy lần đầu, không đọc chữ, bấm lung tung. Cái gì làm nó cười, cái gì nó làm lại mười lần? | wild |
| **Bốn người bạn trong cuộc gọi** | Chuyện gì khiến họ hét tên nhau? Chuyện gì tối mai còn kể lại? | |
| **Người đã chơi hai trăm giờ** | Chán hết rồi, tìm cách phá luật cho vui. Người đó đang tự bày ra trò gì? | |
| **Cấm đánh** | Không ai được gây sát thương. Mười phút đó vẫn phải hay | wild |
| **Đồ vật làm chủ** | Kể từ phía cái thùng, cánh cửa, chiếc xe hàng. Nó muốn gì, nó làm khó người chơi thế nào? | wild |
| **Trò chơi ngoài sân** | Trốn tìm, kéo co, bịt mắt bắt dê, ô ăn quan, nhảy dây. Luật nào bê vào được nguyên vẹn? | |
| **Nghề thật** | Thợ rèn, người lái đò, bán hàng rong, gác đêm, thợ săn ong. Động tác nào của nghề thành cách chơi? | |
| **Chỉ một ngón tay** | Trên điện thoại, một cần và một nút. Bỏ hết phần còn lại | |
| **Rút cột nhà** | Nói ra thứ ai cũng coi là phải có (máu, vũ khí, trùm, đồng hồ). Giờ nó biến mất | wild |

## General frames

| Frame | Vantage prompt | Tags |
|---|---|---|
| **competitor trying to break it** | You are a hostile competitor or attacker. Generate approaches that exploit, fail, or sabotage the obvious solution. Then invert into ideas. | code, design |
| **biology** | Transplant a mechanism from biology (immune systems, neural plasticity, cell signaling, evolution, gut flora). Force-fit it onto this engineering problem. | code, wild |
| **logistics** | Steal mechanisms from logistics: queues, batching, just-in-time, hub-and-spoke, returns, last-mile. Apply them literally. | code, design |
| **markets** | Treat the problem as a market. Buyers, sellers, market-makers. What does an auction, a futures contract, a clearing house look like here? | design, wild |
| **inversion** | Ask the OPPOSITE question. If goal is X, brainstorm how to guarantee NOT X. Then negate each answer back. | code, design, general |
| **extreme: $0 budget, 1 hour** | No money, no team, one hour. What is the crudest version that still does the load-bearing thing? | code, general |
| **speedrunner** | You are a speedrunner. Find glitches, skips, out-of-bounds tricks, frame-perfect shortcuts. What is the abusive-but-legal path? | code, wild |
| **ant colony** | No central planner. Many dumb agents, local rules, pheromone trails. How does the problem solve itself emergently? | code, wild |

Change the picks from one session to the next, so the same problem gives different candidates.

## Traps seen in this game

- Cần thêm một nút trên điện thoại.
- Chỉ hay khi đủ bốn người, hoặc chỉ một cặp tướng làm được.
- Lệch nửa giây là hỏng: chơi mạng luôn trễ.
- Nam và Nữ thành khác nhau; tướng phải dùng phép thuật.
- Che tên đi thì ra một game khác (`tank-rush-identity` mục 3).
- Thẻ chọn 1 trong 3: chủ dự án đã bỏ.
- Thêm con số mà không đổi điều người chơi làm.
- Phải viết chữ chỉ dẫn mới hiểu.

## What the owner sees

Plain Vietnamese, one screen. Not the scores, not thirty ideas.

1. **Ba ý**, mỗi ý: tên gọi, mười giây chơi kể bằng động từ, vì sao hợp với game này, điều dễ làm nó hỏng, cách thử nhanh nhất. Đánh dấu ★ ý lạ mà làm được.
2. **Bẫy**: hai, ba ý nghe hay mà không nên làm, mỗi ý một câu vì sao.
3. **Một câu hỏi** mở ra hướng khác nếu chưa ý nào trúng.

Say which one you would pick and why, then wait: the owner chooses before anything is built.

## Anti-patterns

These are how this skill goes wrong. Watch for them.

- **Convergence disguised as divergence.** Ten minor variations of one idea
  is not breadth. If every candidate shares the same underlying assumption,
  you have not diverged. You have decorated.
- **Weird-for-weird's-sake with no convergence.** A pile of 30 unsorted
  absurdities is as useless as one safe answer. Always converge.
- **Walls of equally-weighted prose.** Pull out the best and say so.
- **Refusing to commit.** After diverging, take a position on what is
  actually promising. "Here are 20 ideas, you decide" is a cop-out.
  Generate wide, but converge with a real opinion.
- **Peeking.** Reading an earlier page while writing the next one. The later frame then only decorates the first.

## When to stop

Stop when new ideas repeat the shape of old ones. Do not pad to hit a number. For a name, 3 frames with 4 ideas each are enough.
