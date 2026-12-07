# Coding curriculum research: Weeks 9, 12, 13 (calibration for the winter games)

Scope: the three most recent real Scratch lessons, read to calibrate pacing and
difficulty for Lantern Lookout, Parcel Post and Moon Signal. Only teacher
material was read; no student accounts or student projects were opened.
Downloaded `.sb3` files were unzipped into a fresh temp directory and only
`project.json` was parsed (Python `-I`). Opcode counts live in
`tests/fixtures/coding-games/historic-opcodes.json`; the teacher reference
projects are copied to `tests/fixtures/coding-games/historic/`.

## Soccer Striker (Week 9)

- **Sources:** `scripts/seed-coding-soccer.mjs`;
  `~/Downloads/KeenKids_Soccer_Striker_Claude_Code_Kit/` (Teacher_Guide.md,
  Slide_Notes.json with 67 slides, Teacher_Reference.sb3). The kit's
  `Soccer_Striker!.sb3` is the same file as `~/Downloads/Soccer_Striker!.sb3`
  (identical sha256) and has one extra `repeat` in the dribble branch that the
  guide calls a mistake, so only `Teacher_Reference.sb3` was inventoried.
- **Core loop:** arrow keys move Player inside one `forever` of `if key pressed`
  blocks; Ball is pushed when touching Player; Space near the Ball kicks it at
  the Goal; touching Goal → Score +1, reset by broadcast `ResetPlayer`; first
  to 3 wins; Goalie glides.
- **Hardest concept:** dribbling, where Ball copies Player's direction with
  `(direction of Player)` from the Sensing `of` block, then the kick must pop
  the ball clear so the dribble branch does not fight the kick.
- **Teaching pattern:** 1–3 blocks per slide, and every slide names *which
  sprite* is selected ("Select Ball, not Player"), followed by a short test
  slide ("Dribble test", "First shot test", "Scoreboard check") that lists
  the symptom → cause fixes.
- **Reference opcodes (31 types, 84 blocks incl. shadow menus):** see fixture. It uses five
  opcodes **outside** the winter-games translator set: `motion_movesteps`,
  `motion_ifonedgebounce`, `motion_pointtowards`, `motion_setrotationstyle`,
  `sensing_of` (+ their menus).
- **Gaps:** 6 seed steps + 4 challenges, applied to both bands (no G1-2/G3-4
  split). The kit has no timing table; the 67-slide deck is far over a
  45-minute session for G1-2.

## Thanksgiving Feast (Week 12)

- **Sources:** `scripts/seed-w12-thanksgiving-feast.mjs`;
  `~/Downloads/KeenKids_Thanksgiving_Feast_Claude_Kit/` (README_START_HERE.md,
  MASTER_PROMPT.md); `public/scratch-starters/Thanksgiving_Feast_Starter_G12.sb3`
  / `_G34.sb3`; `~/Downloads/Thanksgiving_Feast!.sb3` (backdrop only) and
  `Thanksgiving_Feast! (1).sb3` (Chef + Food + backdrop, 0 blocks).
- **Core loop:** Chef follows the mouse (`set x to mouse x`); a hidden Food
  spawner clones itself at random times; clones fall with `repeat until y < -170`;
  touching Chef → Score +1; Score > 9 → "Feast Ready!" and stop all.
- **Hardest concept:** clones. Kids have to grasp that clones are born hidden
  (so `show` comes first) and that `delete this clone` is needed in two
  places, on catch and on miss, or one pumpkin scores twice.
- **Teaching pattern:** WATCH → BUILD (1–3 new blocks) → TRY, with 11 demos in
  48 minutes (2–5 min each). Each demo ends with a "DONE when:" check. Win
  checks use `>` (Score > 9) instead of `=` so a skipped value still wins.
- **Reference opcodes:** **none found.** There is no solved Feast project.
  The final script map exists only as text in MASTER_PROMPT.md §4. Both
  `.sb3` files in Downloads are zero-block starters.
- **Gaps:** G3-4 was an open design brief (4 chunks, backdrop-only starter),
  so there is no G3-4 build sequence to calibrate against.

## Ski to the Lodge / Ski Adventure (Week 13)

- **Sources:** `scripts/seed-w13-ski-to-the-lodge.mjs`;
  `public/scratch-starters/Ski_Starter_G12.sb3` / `_G34.sb3`;
  `~/Downloads/Week 13 Coding - Ski Adventure/` (Teacher Quick Reference.md,
  `Ski Adventure - Completed Game.sb3`); `~/Downloads/Week_13_Coding.sb3`
  and `Week_13_Coding (1).sb3` (zero-block starters, 6 and 8 sprites).
- **Core loop (seed):** Skier steers up/down with clamps; Distance ticks up
  every 0.5 s; Trees and Rocks scroll right → left (`repeat until x < -235`,
  `change x by -5`) and cost a life; Stars give a life back (capped at 3);
  Distance > 99 wins, Lives < 1 loses.
- **Core loop (reference .sb3, Dec 1):** a simpler 45-minute version.
  `when up/down arrow key pressed` moves the Skier ±30; Tree and Star scroll in
  a `forever` and respawn when `x position < -220`; star +1, tree −1;
  `wait until Stars = 5` → "You win!".
- **Hardest concept:** the scrolling world (the skier stays still and the
  obstacles move) together with the respawn/hide that makes one obstacle cost
  exactly one life.
- **Teaching pattern:** a "DONE when:" line per demo; an explicit cut order
  when time runs short; G3-4 watches the shared demo and then does the extras
  (18 shared + 7). The quick reference adds "Common fixes" (symptom → fix)
  and a "Quick win test: change 5 to 1, test, then change it back."
- **Reference opcodes (18 types, 43 blocks incl. shadow menus):** all inside the translator set.
- **Gaps / inconsistency:** the seeded steps (Lives/Distance, 18/25 demos)
  and the Dec 1 reference project (Stars to 5, 8 steps) describe **different
  games**. The opcode inventory reflects the reference `.sb3`, not the seeded
  run-sheet. No solved project exists for the 25-step seeded version.

## Calibration applied to the winter games

| Signal from history | Applied as |
|---|---|
| G1-2: 11–18 demo actions in ~45–48 min, 1–3 new blocks each | G1-2: 9–11 demo actions, 1–3 new blocks each |
| First visible result within the first 2 demos | Something moves or glows on the sprite by step 2–3 |
| "DONE when:" checkpoint per demo | Every step ends with the visible result to check |
| `>` instead of `=` for win checks (Feast, Ski seed) | Win checks use `>` (Score > 4, Delivered > 3) |
| Double-scoring was the recurring bug (Feast clones, Soccer goal) | Each game has an explicit guard (Ready/Listening flags, stop after win) |
| Out-of-set opcodes appear in Soccer only | Winter solutions stay inside the translator set |
| New concept per week: clones (W12), scrolling + lives (W13) | New concept per game: costume feedback (Lantern), if/else on costume name (Parcel), broadcast + ordered state (Moon) |
