---
name: reward-moments
description: "Design one reward beat - chest, talent pick, boss kill, level clear, near loss, rescue - so that it has anticipation, a choice inside the wait, graded feedback and a question that makes the player want another run. Use when a win, a drop or an ending feels flat. Includes feel limits and accessibility bounds."
---

> Tên gốc là `interaction-reward-moments` (github.com/ajitta/Game-Engagement-Retention-Skills, MIT, xem LICENSE trong thư mục này). Trang này do Claude viết gọn lại từ bản gốc: bỏ phần định dạng câu trả lời, chuyển hướng sang skill khác và các mục về ví tiền, luật từng nước. Các tệp trong `references/` giữ nguyên. Với Tank Rush, đọc `tank-rush-depth/SKILL.md` trước.

# Reward moments

A reward moment is a short stretch of play where anticipation, agency, uncertainty, feedback and meaning combine into one peak. It is a design term, not a claim about the brain. Longer play time is a sign to read, never a goal to push.

## Method

1. **Write the scene in four lines.** What the player wants; the verb they repeat; the loop from input to anticipation, reveal, reading and next hook; what they see and hear now.
2. **Audit before proposing.** Walk the loop beat by beat. Mark each beat present (lands), weak (fires but is not felt) or empty.
3. **Run the ten lenses** in `references/moment-lenses.md`, then read the one pattern file that fits:

| The beat turns on | Read |
| --- | --- |
| A hidden outcome: chest, talent draw, critical hit | `references/patterns-reveal.md` |
| A bar, a set, a milestone, an earned unlock | `references/patterns-progress.md` |
| Other people: co-op, rescue, a result worth showing | `references/patterns-social.md` |
| Failure, near loss, comeback, returning after a break | `references/patterns-relief.md` |
| The first session or the first win | `references/first-session.md` |
| How strong an effect should be, shake, flash, motion | `references/feel-and-accessibility.md` |
| A number or a claim that must hold up | `references/research-basis.md` |

4. **Keep three to five ideas.** Each must pass the strong-point test in `moment-lenses.md`: a game state as trigger, a choice inside the window, feedback that grades success, a question about the player's own skill left open, and a way to check it. If none passes, climb the minimum-additions ladder and stop at the first rung that works.
5. **Stage the strongest one** as four to six beats with a time for each.
6. **Plan the fiftieth time.** Full length while new, shorter once familiar, skippable after that.
7. **Name what is never cut** when effects are turned down: the layer that tells the player what happened.

## Limits

- Earned by skill beats passive; readable uncertainty beats a dice roll; a few peaks beat constant noise.
- No streaks that punish absence, no countdown pressure, no paid random draws, no fake near misses. Young players may be in the room.
- "More effects" or "add a reward" is not a proposal. Say what the player does and what changes.
- Label starting values as starting values. Do not present them as research.
