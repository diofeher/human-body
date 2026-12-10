# Spine and Head Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let the lumbar and cervical spine curve and the head turn, then use it for the short crunch, full sit-up and superman, and fix the head in the bridge and bird dog.

**Architecture:** The single `trunk` bone segment is split into per-vertebra segments (L1–L5, C3–C7), a rigid `thorax` and a `head`; `trunk` stays the pelvis. Bones stay rigid per segment. Soft tissue is skinned between segments by height (new piece kind `spine`), and a new rigid kind `thorax` moves with the thorax. Every old exercise must export unchanged (new segments equal `trunk` when no spine angle is set).

**Tech Stack:** Blender (Python, `tools/convert/exercise.py`), gltf-transform, TypeScript/three.js player, vitest.

**Spec:** `docs/superpowers/specs/2026-12-05-spine-and-head-design.md`

## Global Constraints
- Thorax is one rigid block (T1–T12, all ribs, costal cartilages, sternum, clavicle, scapula, arms' parent). Curve is lumbar + cervical only.
- Each vertebra rotates about its own disc, chained from the pelvis upward.
- Angles in degrees, positive = flexion, as in `free_pose`.
- New exercises: `"reviewed": false`; Portuguese text; commits without AI attribution lines.
- Generated files under `public/exercises/` are never edited by hand; export with `tools/convert/build-exercise.sh <asset>` (~3 min each) and always look at `RENDERS=<dir>` images.
- All 13 published exercises: floor/prop clearance ≤ 10 mm (bridge's 90 mm exception is removed in Task 4), muscle report numbers not worse than at `HEAD`.
- Work on a branch `feat/spine-and-head` from `main`; one commit per task.

## Review Focus
- A side-lying or prone body (superman, `roll`) with spine angles: left side is mirrored in room space; the spine must bend the same way on both sides and not shear at the midline.
- Muscles crossing the thorax/lumbar border (erectors, rectus abdominis) must not tear or crease at the border; the existing jump test (`maxJumpMm`) must pass.
- Neck muscles that cross C7/T1 and the skull border must follow both pieces without penetrating the skull or C-vertebrae (`maxPenetrationMm ≤ 3`).
- Exercises that use `plant` wrists (push-up, plank) with spine angles of 0 must be bit-identical to before.
- The download limit (4 MB per exercise) with ~20 extra bone nodes.

---

### Task 1: Segment model with all new angles at zero

**Files:**
- Modify: `tools/convert/exercise.py` (`segment_of` ~L73, `bones`/`SOLIDS` ~L97-106, `clearance` ~L376, bones export ~L620-633, renders ~L680-700)
- Modify: `src/exercises/types.ts:33` (Segment), `src/exercises/player.ts:98-100`
- Modify: `tests/exercise-asset.test.ts:6`
- Re-export: all 13 exercises

**Interfaces:**
- Produces (Python): `SPINE = ['L5','L4','L3','L2','L1','thorax','C7','C6','C5','C4','C3','head']` (bottom→top); `segment_of(name)` returns, for any bone, one of the existing names or `trunk` (pelvis: Sacrum, Coccyx, Hip bone), `L1`…`L5`, `C3`…`C7` (from `Vertebra C3` etc.), `head` (Atlas, Axis, Occipital/Frontal/Sphenoid/Ethmoid/Vomer, sinuses, Mandible, Hyoid, laryngeal cartilages, nasal cartilages, and any other skull `.r` bone), else `thorax` (Vertebra T1–T12, ribs, costal cartilages, sternum parts, Xiphoid, Clavicle, Scapula). A helper `with_spine(sides)` copies `sides[side]['trunk']` into every name in `SPINE` that is missing; called on the result of every `pose()` (wrap `pose`).
- Produces (TS): `Segment` includes `'thorax' | 'head' | 'L1'…'L5' | 'C3'…'C7'`; midline bone nodes are named `bone-midline-<segment>`, right-side bones stay `bone-<segment>`.

- [ ] **Step 1: Failing test.** In `tests/exercise-asset.test.ts` replace the `SEGMENTS` list with the old ten plus the new twelve, and add test `'a spine segment equals the pelvis when the exercise has no spine motion'`: for exercises whose `exercise.motion.start`/`end` have no `spine` key, every new segment frame equals `trunk` frame within 1e-6.
- [ ] **Step 2:** Run `npm test -- exercise-asset`; expect FAIL (manifests lack the new segments).
- [ ] **Step 3:** Implement `segment_of`, `with_spine`, and per-segment midline export: group midline bones by `segment_of` into nodes `bone-midline-<segment>`; `segment_of_node` maps `bone-midline-X` → `X`. Update `clearance` so `rest` uses `segment_of(n)` for every bone (midline too, drop the `'trunk'` fallback); update the render loop likewise (midline nodes are not mirrored). Print all non-`.r` bone names unmatched by a rule as `NOTE` so none fall into `thorax` by accident (check the list in the log).
- [ ] **Step 4:** Update `Segment` in `types.ts`; in `player.ts` place `bone-midline-${segment}` into `[midline]` for every spine segment found, riding that segment's frames.
- [ ] **Step 5:** Re-export all 13 (`tools/convert/build-exercise.sh`, background). For each, compare `clearance` and `report` in the new manifest with `git show HEAD:public/exercises/<asset>.json`: identical. View the squat and push-up renders for a whole skeleton. Run `npm test`; expect PASS. Open the app (`run` skill) on `#agachamento`, confirm the spine and head move with the body.
- [ ] **Step 6:** Commit `feat: split the trunk into per-vertebra, thorax and head segments (no motion yet)`.

### Task 2: Spine pose in `free_pose`

**Files:**
- Modify: `tools/convert/exercise.py` (`free_pose` ~L287-358)
- Create (throwaway check input): `src/exercises/_spine-check.json` is NOT committed; use `CLEARANCE_ONLY` with a temp file in the scratchpad.

**Interfaces:**
- Consumes: `SPINE`, `with_spine` (Task 1).
- Produces: motion parts `spine` with keys `lumbar` (total flexion over L5/S1…L1/T12, fractions `[0.30, 0.25, 0.20, 0.15, 0.10]` bottom→top), `cervical` (total over C7/T1…C3/C4, fractions `[0.25, 0.25, 0.2, 0.15, 0.15]`), `nod` (head about the C2/C3 disc). Python `spine_chain(lumbar, cervical, nod) -> dict[str, 4x4]` returning matrices for `L5…L1, thorax, C7…C3, head` in the body frame, each = parent @ `move(angle, pivot, pivot)` (`move`/`rot` as in the file; flexion about the same axis as hip flexion, bending the torso toward the legs). Pivot of each joint = midpoint of the two adjacent vertebral body centres (vertebra bounding-box centre from `bones`; sacrum top for L5/S1; T12/L1 for the thorax uses the T12 centre; head pivots at the C2/C3 midpoint).
- Arms: `upper`, `lower`, `radius`, `hand` become `thorax_matrix @ …`. Assert that `plant` wrists are not combined with non-zero spine angles.

- [ ] **Step 1:** Write the temp exercise (supine, anchor `hip`, `lumbar` 0→40, `cervical` 0→25) and run `CLEARANCE_ONLY=<path> ` once to see it print; expect it to fail or show no spine bend (keys ignored).
- [ ] **Step 2:** Implement `spine_chain` and use it in `free_pose` (all new matrices go into `sides[side]`; others still via `with_spine`). `angles_by_side` adds `'Lombar'` and `'Pescoço'` values for `readout`.
- [ ] **Step 3:** Check numerically from a log line (print thorax rotation angle at the end pose = `lumbar` within 0.5°, and each lumbar vertebra's relative angle matches its fraction) and that clearance for the temp file is plausible. Confirm bird dog and bridge manifests unchanged (angles zero): run `CLEARANCE_ONLY=src/exercises/birddog.json,src/exercises/bridge.json` and compare with the Task 1 values.
- [ ] **Step 4:** Commit `feat: spine curve and head nod in the free pose`.

### Task 3: Soft tissue that follows the spine

**Files:**
- Modify: `tools/convert/exercise.py` (`weights_for` ~L445, muscle loop ~L530, trunk-piece export ~L689-721), `src/exercises/types.ts` (`PieceKind`), `src/exercises/player.ts:106`, `tests/exercise-asset.test.ts`

**Interfaces:**
- Consumes: `spine_chain`, level heights computed once from the vertebra meshes.
- Produces: `PieceKind` adds `'spine'` (deforming, morph targets like other deforming kinds) and `'thorax'` (rigid, ridden by the `thorax` segment like `trunk` is today). `spine_weights(points) -> dict[segment, ndarray]`: for each vertex, the weights of the segments ordered bottom→top at the heights of each vertebra centre (the thorax counts as full weight from its T12 bottom to T1 top, the pelvis below L5), smooth-blended between neighbours, then the existing 25-pass neighbour smoothing and normalisation in `weights_for`. `trunkArm` and `tricepsLong` use `thorax` instead of `trunk` as their upper segment; `hipFemur`, `rectus`, `hamstring` keep `trunk`.

- [ ] **Step 1: Failing test.** In `exercise-asset.test.ts`, the `deforming` filter and the zero-targets expectation currently treat only `kind === 'trunk'` as rigid; change to `kind === 'trunk' || kind === 'thorax'`. Add a test that `report` for `spine` pieces has `maxPenetrationMm ≤ 3` (already covered by the existing test). Run: PASS trivially, so the real failing check is Step 2.
- [ ] **Step 2:** With the Task 2 temp exercise add `rectus abdominis`, `erector` pieces as `spine` and a `thorax` pectoral; run `build-exercise.sh` with `RENDERS`; expect failure at `unknown kind spine`.
- [ ] **Step 3:** Implement `spine_weights` and the new kinds; for `thorax` rigid pieces write the exported node with segment `thorax`; update `player.ts` (`piece.kind === 'trunk' || 'thorax'` → `place(node, [right, left], look, piece.kind)` using the matching segment). Muscles of `spine` kind are two-sided like other deforming muscles (left copy on two-sided movements, mirrored otherwise).
- [ ] **Step 4:** Look at the renders at start, middle and end: no tears at L1/thorax or C7, rectus abdominis curves smoothly, erectors follow. Fix the weights, not the check, if it fails.
- [ ] **Step 5:** Re-export all 13 and confirm reports are unchanged (old kinds only gained the `thorax` swap, identical at zero angle). `npm test`: PASS. Commit `feat: spine and thorax muscle kinds`.

### Task 4: Head clears the floor in the bridge and bird dog

**Files:**
- Modify: `src/exercises/bridge.json`, `src/exercises/birddog.json` (add `spine`/`nod` angles and any pieces that need the `spine`/`thorax` kind, e.g. the erectors and neck muscles already listed), `tests/exercise-asset.test.ts:9`, `TODO.md`

- [ ] **Step 1: Failing test.** Remove the `KNOWN_BELOW_FLOOR_MM` constant and its use: expect `clearance.floorMm ≤ 10` for all. Run `npm test -- exercise-asset`; expect FAIL for `ponte` (≈ 85 mm).
- [ ] **Step 2:** Add `cervical`/`nod` values to the bridge (head stays on the mat while the trunk rises; neutral neck) and bird dog (head looks at the floor but stays ≥ 0 mm above it). Re-export both with `RENDERS`, view them.
- [ ] **Step 3:** `npm test`: PASS. Delete the matching lines from TODO.md "Pendências". Commit `fix: head follows the spine in the bridge and the bird dog`.

### Task 5: Abdominal curto (short crunch)

**Files:** Create `src/exercises/crunch.json` (`"id": "abdominal-curto"`, `"asset": "crunch"`); generated `public/exercises/crunch.{glb,json}`.

**Interfaces:** Shape and fields as in `birddog.json` (phases with cues, `mistakes`, `groups`, `camera`, `solids`, `props` none). Motion `free`, supine (`body.pitch` = lying back, see `bridge.json` for the lying anchor), knees bent with feet planted, `hip` ≈ 70/`knee` ≈ 100 on both legs, `spine.lumbar` 0→35, `cervical` 0→15, arms across the chest. Groups: principal = `Rectus abdominis muscle` (`spine`), apoio = external/internal oblique, `Transversus abdominis muscle` (`spine`), flexores = `Psoas major` (`hipFemur`, only if the hips flex). Cues: lift only the shoulder blades, chin off the chest, lower back stays on the floor.

- [ ] **Step 1: Failing test.** `exercise-registry.test.ts`/`exercise-asset.test.ts` already iterate `EXERCISES`; run `npm test`; expect FAIL (no asset for `crunch`).
- [ ] **Step 2:** Write the JSON; export with `RENDERS=…`; view side and top renders at start/middle/end.
- [ ] **Step 3:** Add a test in `exercise-asset.test.ts`: for `abdominal-curto` the thorax frame at the last depth is rotated about the lateral axis by `lumbar` ±1° relative to the pelvis, and each lumbar vertebra frame lies between pelvis and thorax. `npm test`: PASS.
- [ ] **Step 4:** Commit `feat: add the short crunch`.

### Task 6: Abdominal completo (full sit-up)

**Files:** Create `src/exercises/situp.json` (`"id": "abdominal-completo"`, `"asset": "situp"`).

**Interfaces:** As Task 5. Hips flex toward ≈ 80° (`hip`), `lumbar` 0→60 plus the pelvis tilting forward (`body.pitch` or hip angle), feet planted (`plant`) with no spine-plant mix (Task 2's assertion forbids `plant` wrists, feet `plant` is fine). Muscles: rectus abdominis, obliques, `Psoas major` and `Iliacus` (`hipFemur`) as hip flexors, `Rectus femoris`.

- [ ] **Step 1:** Run `npm test`; expect FAIL (asset missing). **Step 2:** Write JSON, export with `RENDERS`, check feet stay planted and the head/neck stay in line (cervical small). **Step 3:** Floor clearance ≤ 10 mm and tests pass. **Step 4:** Commit `feat: add the full sit-up`.

### Task 7: Super-homem (superman)

**Files:** Create `src/exercises/superman.json` (`"id": "super-homem"`, `"asset": "superman"`).

**Interfaces:** Prone body (`body.pitch` = face down), anchor on the floor under the hips so the hips stay on the mat, arms overhead at ~170° shoulder flexion, legs straight, `spine.lumbar` 0→−25 (extension), `cervical` 0→−15. Principal = erectors (`spine`), `Gluteus maximus` (`hipFemur`), apoio = hamstrings, trapezius lower part. Floor check must allow the chest/thigh lift but the pelvis/pubis must stay ≥ 0 mm.

- [ ] **Step 1:** `npm test` fails (missing asset). **Step 2:** JSON + export + renders (side and top, both limbs symmetrical). **Step 3:** `npm test` PASS. **Step 4:** Commit `feat: add the superman`.

### Task 8: Docs and wrap-up

- [ ] Update `TODO.md`: published list (+3, remove group 1 from "Faltam", now 6), remove the bridge/bird dog head items, note the thorax is one rigid block (no thoracic flexion) and that the new exercises are `reviewed: false`. Run `npm test` and `npm run build`; open the app on the three new hashes and the bridge. Commit `docs: update TODO after the spine split`.
