---
name: reader-panel
description: Read a story in order as three different first-time readers - one who remembers every fact, one who decides on each first and last line whether to go on, one who knows what the genre owes - and note where each of them stops, frowns or gets lost. Use before showing a story to a person, after the lines are written.
---

> Chép cho repo này; nguồn, giấy phép và phần đã sửa ghi ở `.claude/skills/THIRD_PARTY.md`. Với Tank Rush, đọc `tank-rush-continuity` trước.

# Reader panel

A simulated read. It finds what the writer can no longer see; it does not replace a real player.

1. Dump the text exactly as it is met, in order. Nothing the reader has not reached yet: no design notes, no truth sheet, no later chapters.
2. Read it once per reader, only with that reader's guide:
   - `references/continuity-reader.md` remembers every fact.
   - `references/first-page-reader.md` decides at each opening and closing line whether to go on.
   - `references/genre-reader.md` knows what this genre owes.
3. After **every line** write down, in the reader's words, the question in their head. A question the next lines do not touch, and that the story does not mean to leave open, is a fault.
4. Report the place, the quoted line, the question, and how bad it is. No repairs yet.
5. Two readers stopping at the same line is one fault, and the first to repair.
