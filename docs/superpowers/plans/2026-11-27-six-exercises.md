# Six Exercises Implementation Plan

**Goal:** add bom-dia, terra unilateral, abdução deitado, cadeirinha, prancha and mergulho no banco.
**Architecture:** each is a `src/exercises/<id>.json` using the `free` movement, extended only where needed.
**Spec:** `docs/superpowers/specs/2026-11-27-six-exercises-design.md`

## Global Constraints
- `reviewed: false`; Portuguese copy; penetration <= 3 mm; no jumps; <= 4 MB per exercise.
- Re-exporting the five existing exercises is not needed and their JSON is unchanged.

## Review Focus
- Planted hands/feet drifting between stored depths.
- Mirrored left side wrong for one-sided exercises.
- Body or bones passing through floor, wall or bench.
- Muscles detached or distorted at the end pose.
- Existing five exercises regressing.

## Every exercise task
Add JSON; register in `screen.ts` (hash = JSON `id`), `build-exercise.sh` default list and
`tests/exercise-asset.test.ts` (test first: fails with missing asset); export with
`RENDERS=<scratchpad>/renders tools/convert/build-exercise.sh <file>`; inspect renders; `npm test`; commit.
If it cannot be made to look right, drop it and record why in TODO.md.

## Tasks
1. goodmorning (`#bom-dia`): free, anchor `ball`.
2. deadlift (`#terra-unilateral`): `sides: ["r","l"]`; test decides two-sided from `motion.sides.length > 1` or lunge.
3. abduction (`#abducao`): `body.roll` (degrees about the Y axis of the room) in `free_pose`; sides differ.
4. wallsit (`#cadeirinha`): `props?: {box:number[]; at:number[]}[]` in `Exercise`; drawn in `player.ts` and renders.
5. plank (`#prancha`): `plant.wrist` / forearm support in `free_pose`.
6. benchdip (`#mergulho`): planted hands plus bench box.
7. Update TODO.md; run `npm test`, `npm run build`; check screens in the browser.
