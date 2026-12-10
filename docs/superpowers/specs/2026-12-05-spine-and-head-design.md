# Spine that curves and head that turns — design

## Intent
Group 1 of TODO.md: let the spine bend so the short crunch, full sit-up and superman can be taught,
and so the head stops going through the floor in the bridge (up to 85 mm) and touching it in the
bird dog. The user chose a gradual curve (option B), not two stiff hinges.

## Goals
- A spine that curves smoothly through the lumbar and cervical regions; the head turns on C1/C2.
- Trunk muscles (rectus abdominis, erectors, obliques, neck) deform with it, no gaps or crossings.
- Three new exercises: abdominal curto, abdominal completo, super-homem (all `reviewed: false`).
- Remove the `KNOWN_BELOW_FLOOR_MM` exception for the bridge; fix the bird dog head.

## Non-goals / anti-goals
- No scapula or clavicle motion (TODO group 2). They stay rigid with the thorax.
- No change to the 13 published movements: they must look the same (verify by renders and the
  existing tests). A regression in any of them is a failure even if the new exercises work.
- No thoracic bending (see calls below).

## Approaches
Only one approach fits. A bend field applied to the whole upper body would distort bones, and two
stiff hinges (option A) were declined. So: bones stay rigid, one segment per bone group, and soft
tissue is skinned between segments (as `hipFemur` already does between pelvis and thigh).

## Design
**Segments** (replace the single `trunk`, which keeps meaning "pelvis" for the leg muscles):
- `trunk` = pelvis: sacrum, coccyx, hip bones. The body frame stays attached to it.
- `L1`…`L5`: one segment each.
- `thorax`: T1–T12, all ribs, costal cartilages, sternum, clavicle, scapula, and the arms' parent.
- `C3`…`C7`: one segment each; `head`: skull, mandible, atlas (C1), axis (C2), hyoid and larynx
  cartilages.

**Pose:** `free_pose` gets joint angles `lumbar` (total flexion, distributed over L1–L5 along an
arc, L4/L5 and L5/S1 taking the most), `cervical` (total, distributed over C3–C7) and `head`
(nod at C1/C2), plus `thorax` tilt in the body frame is simply the sum of the lumbar angles. Each
vertebra rotates about its own disc centre; frames chain from the pelvis upward. Arms and anchor
logic read the thorax frame instead of `trunk`.

**Soft tissue:** a new weight scheme `spine`: each vertex is blended between the two nearest
segments by height along the spine (smooth interpolation, then the existing 25-pass neighbour smoothing).
Current `trunk`-kind pieces are classified by height: entirely in the thorax → rigid `thorax`;
crossing the lumbar → `spine`; neck → `spine` over C3–C7 and head. `hipFemur`, `rectus`, `hamstring`
keep `trunk` (pelvis) as their top segment. Rectus abdominis and similar get `spine` weights.

**Export/app:** `Segment` type and `bone-<segment>` nodes gain the new names; the player already
moves any listed segment, so changes there are small. The `bone-midline` node is split per segment.

**Checks:** extend the floor and bone clearance to the new segments; rest-pose test that the new
build reproduces the old trunk exactly when all new angles are 0.

## Calls I made (change any)
- The thorax is one rigid block: ribs lock it in real life, and it avoids rib/sternum gaps. The
  curve is lumbar and cervical only. A sit-up still reads right because the lumbar curve plus the
  pelvis angle carry most of the visible bend.
- Each vertebra rotates about its own disc, not a shared centre.

## Left to the builder
Arc shape and per-level weights, how to split `bone-midline`, order of work: (1) segments with
all angles 0 reproduce current exports; (2) bridge/bird dog head fixes; (3) crunch, sit-up,
superman, each checked by renders.
