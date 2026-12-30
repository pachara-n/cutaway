# Authoring guide: lessons, pictures, practice, cheat sheets

Cutaway is a Thai reading site for junior developers. One big picture, a little text, Next. No interview talk, no "beware of AI" asides.
Model to copy: `src/content/lessons/p02/p02-hash-tables-collisions.yaml` + `src/stories/p02-hash-tables-collisions.ts`.

## Files per pillar (pXX)

| File | What |
|---|---|
| `src/content/lessons/pXX/<slug>.yaml` | text, schema in `src/lesson/schema.ts` |
| `src/stories/<slug>.ts` | pictures, types in `src/stage/types.ts`; step keys = step ids |
| `src/practice/pXX.ts` | `export default definePractice([...])`, types in `src/practice/types.ts` |
| `src/cheatsheets/pXX.ts` | `export default defineSheet({...})`, types in `src/cheatsheets/types.ts` |

Teach the concept before the syntax: why it is built this way, what it costs, where it breaks. Command details belong in `deep` or the cheat sheet. Each pillar has at least three practice sets.

## Text rules

1. Reader: about one year of coding, has built a small CRUD app. Knows variables, functions, arrays. Does not know the lesson's terms yet.
2. One idea per step. 9-16 steps (schema limit 16). Body 25-55 words in 1-2 short paragraphs (checker limit 75).
3. Start from a concrete situation with a person, a number or a line of code. Then the idea. Then how it works. Then where it goes wrong. Then one real example. Last step is `recap` with 3-4 bullets.
4. Say the Thai meaning first, English term in parentheses once: `การชนกัน (collision)`. At most 2 new terms per step. Never use a term before explaining it.
5. Heading = what the reader sees or wonders, not a term. `shortTh` = 2-4 Thai words, for the progress rail.
6. Calm, plain spoken Thai. No hype (จุดตาย, กฎเหล็ก, พังยกแผง, เป๊ะ, 100%), no em dash, no semicolons in prose, no "ไม่ใช่แค่ X แต่ Y". Prefer short sentences with a clear subject.
7. Made-up numbers must read as an example ("สมมติ", "ในตัวอย่างนี้"). No unsourced statistics. Numbers must agree between body, picture and HUD.
8. Senior detail goes in `deep` (one per 3-4 steps at most) or is dropped. `tip` only when it adds something, on about a third of the steps.
9. Every technical claim must be true. Check doubtful ones against primary docs (MDN, RFC, official docs). `sources`: 2-4 links you actually opened, primary docs preferred.
10. `summaryTh` says what the reader will understand. `level`: basic = read first, next = later.
11. Original stories and numbers. Do not reuse examples from other learning sites.

## Picture rules (canvas 720 x 600)

- `at` is the object's centre. Keep everything inside x 20..700, y 20..580. If the step has HUD chips, keep the top-left clear: objects at x < 150 per chip start at y 66+.
- `what` is one plain sentence per object. The reader's side panel lists it under "ในภาพ", so it must read well on its own.
- Fill the space: use two or three depths (upper left, middle, lower right), not one row. Aim for at least 65% of the width and 45% of the height.
- 2-5 objects per step. Text inside objects is short.
- Objects persist: put them in `cast` once and keep the same id through the lesson, so they glide or change instead of being replaced. At least 60% of transitions keep an object. Move an object only when the move means something.
- Show the mechanism itself: real cells, rows, code lines, a timeline (`lanes`), a tree, before/after numbers. A row of icons joined by arrows is the last resort.
- One thing changes per step, and it is what the text talks about. Use `hot`/`bad`/`ok`/`dim` on parts, `focus` for objects (required with 3+ objects), `fault: true` for a broken object.
- Wires can point at parts: `table.2`, `code.1`, `tree.k42`. A wire must not cross a third object. Use `flip`, `labelT`, or move things.
- Colours carry meaning and stay the same through a lesson: amber = the request/input, teal = the right path/result, blue = machine or process, violet = calculation/rules, rose = trouble, emerald = success, slate = background.
- HUD: 0-3 chips with numbers that change between steps.
- `what`: one plain sentence for every object with a name.
- `like: 'step'` inherits a previous step. `show`, `focus` and `hud` replace, `set` and `wires` merge. Clear inherited lists explicitly (`bad: []`).
- Sizes: device about 112 x 121 plus caption. cells: height 38, width = cellW x n. code/table/card rows 26 high.

## Practice: 3 sets per pillar

Two picture sets of different types (`fix`, `spot`, `trace`) and one `quiz` of exactly 5 questions.
- A new situation, not a replay of the lesson. Reading the lessons must be enough to solve it.
- Wrong options are things a junior would really try, similar in length to the right one. Explain kindly why each falls short and what happens. No trick questions.
- `fix`: 3-4 options, each with its own picture step that shows the consequence, numbers included. Exactly one `solved`, ideally one `partial`.
- `spot`: `targets[].pick` is an object id or a part (`code.3`). `misses` explains tempting wrong picks. `step` shows the repaired picture.
- `trace`: 3-5 rounds. `step` = picture before the answer (must not reveal it), `after` = picture with the answer.
- quiz: spread right answers over positions. 3-4 choices.
- ids: `pXX-something`. Links point to the lesson step that teaches it.

## Cheat sheet: 1 per pillar

`introTh` one or two sentences. 4-7 `picks` (situation -> what to reach for). Optional `flow`. 1-3 comparison `tables` with short cells. One card per lesson, plus up to 3 for ideas that deserve one: 2-4 `points`, optional short `code` and `watchTh`.

## Check your work

    npx tsx scripts/verify-content.ts pXX
    npx tsx scripts/shoot.tsx <slug-or-practice-id> <absolute-scratch-path>.png

The checker must print OK. Then look at the contact sheet of every lesson and visual practice set: is the point of each step obvious from the picture alone? Is anything cramped, tiny, empty or misleading? Fix and shoot again. Finally reread the Thai as a junior would, aloud.
