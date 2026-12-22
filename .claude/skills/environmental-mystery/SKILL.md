---
name: environmental-mystery
description: "Design a fair exploration puzzle - physical clues that lead to one deduction, evidence table, hints on the right side of each gate, wrong answers that teach. Use for secret rooms, event rooms and hidden rewards on a map or in the dungeon."
---

> Chép từ github.com/MengTo/Skills (MIT, xem LICENSE trong thư mục này). Với Tank Rush, đọc `tank-rush-dungeon/SKILL.md` trước. Tên gốc là `design-an-environmental-mystery`. Trong trận nhiều người, giữ câu đố dưới một phút và không khoá đường chính.

# Design an environmental mystery

Work backward from one deduction the visitor can articulate. Write down what they should infer, which objects support that inference and where they can act on it. Keep the actual solution out of public descriptions and previews.

## Lay a trail through the room

Give the first clue an ordinary reason to be visible. A repair log can mention a slip jammed in the door. The next object should reward that observation physically. Wedge one paper edge behind the hinge and expose a corner when the door opens. Let the player inspect it from the side where the gap exists. A desk note pointing toward the window can expose a different clue through a different action.

Make a small evidence table while designing. For each clue record its ID, location, prerequisite, observable evidence, interpretation and persistent reward. Trace the prerequisites from a fresh visit. Give each gated clue a reachable hint on the accessible side of its gate. Signal meaningful actions with shape, sound or text as well as colour.

## Separate discoveries from guesses

Assign IDs to individual collectibles and tokens. Two scraps carrying the same printed letter still need distinct IDs. Collecting a clue adds it once. Inspecting it again opens the same evidence. Store the inventory order independently so rearranging scraps never changes ownership. On restore, discard unknown IDs, remove duplicates and append owned tokens missing from an older save.

A sketch, receipt or repeated phrase can tell players how to combine the evidence. Let them revisit every necessary clue after a wrong attempt. Give useful feedback about what is missing while leaving the inference to the player. Put optional endings or bonus material after the solution and load heavy rewards only when opened.

## Play both sides of every gate

Start from an empty save. Solve in the intended order, then find independent clues in reverse order. Try duplicate pickups, an incorrect guess, reload after moving an object, and reload halfway through reordering the inventory. Test the action on the visible object and on its accessible control. Finish by reaching the reward on a fresh run using only information a visitor can discover in the room.
