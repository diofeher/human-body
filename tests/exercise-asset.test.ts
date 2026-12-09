import { readFileSync, statSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { EXERCISES } from '../src/exercises/registry'
import { muscleNode, RIGID_KINDS, type Exercise, type ExerciseManifest } from '../src/exercises/types'

const SEGMENTS = [
  'toes', 'foot', 'shank', 'patella', 'thigh', 'trunk', 'arm', 'ulna', 'radius', 'hand',
  'thorax', 'head', 'L1', 'L2', 'L3', 'L4', 'L5', 'C3', 'C4', 'C5', 'C6', 'C7',
] as const
const SPINE = SEGMENTS.slice(10)

// Measured when the floor check was added; each is a flaw to fix (see TODO.md), and none may get worse.
const KNOWN_BELOW_FLOOR_MM: Record<string, number> = { ponte: 90 }

describe.each(Object.values(EXERCISES))('$id', exercise => {
  const GLB = `public/exercises/${exercise.asset ?? exercise.motion.type}.glb`
  const MANIFEST = `public/exercises/${exercise.asset ?? exercise.motion.type}.json`
  const manifest = (): ExerciseManifest => JSON.parse(readFileSync(MANIFEST, 'utf8'))
  const gltf = () => {
    const buf = readFileSync(GLB)
    return JSON.parse(buf.subarray(20, 20 + buf.readUInt32LE(12)).toString('utf8'))
  }
  const twoSided = exercise.motion.type === 'lunge' || (exercise.motion.sides?.length ?? 1) > 1
  const pieces = exercise.groups.flatMap(group => group.pieces)
  const deforming = pieces.filter(p => !(p.kind in RIGID_KINDS))

  test('every listed muscle is in the asset, with one shape per stored depth', () => {
    const g = gltf()
    for (const piece of pieces) {
      const names = [muscleNode(piece.name)]
      if (twoSided && !(piece.kind in RIGID_KINDS)) names.push(`left-${muscleNode(piece.name)}`)
      for (const name of names) {
        const node = g.nodes.find((n: any) => n.name === name)
        expect(node, name).toBeDefined()
        const targets = g.meshes[node.mesh].primitives[0].targets?.length ?? 0
        expect(targets, name).toBe(piece.kind in RIGID_KINDS ? 0 : exercise.depths)
      }
    }
  })

  test('every bone segment has one matrix per stored depth', () => {
    const m = manifest()
    expect(m.depths).toBe(exercise.depths)
    expect(m.leftSegments !== undefined).toBe(twoSided)
    for (const frames of [m.segments, m.leftSegments ?? m.segments]) {
      for (const name of SEGMENTS) {
        expect(frames[name]).toHaveLength(exercise.depths)
        for (const matrix of frames[name]) expect(matrix).toHaveLength(16)
      }
    }
    for (const angle of m.angles) expect(angle.values).toHaveLength(exercise.depths)
  })

  test('a spine segment equals the pelvis when the exercise has no spine motion', () => {
    const { start, end } = exercise.motion as { start?: Record<string, unknown>; end?: Record<string, unknown> }
    if (start?.spine || end?.spine) return
    const m = manifest()
    for (const frames of [m.segments, m.leftSegments ?? m.segments])
      for (const name of SPINE)
        frames[name].forEach((matrix, i) => matrix.forEach((v, k) => expect(v).toBeCloseTo(frames.trunk[i][k], 6)))
  })

  test('muscles stay out of bone and do not jump', () => {
    const { report } = manifest()
    expect(report).toHaveLength(deforming.length * (twoSided ? 2 : 1))
    expect(report.filter(r => r.maxPenetrationMm > 3)).toEqual([])
    expect(report.filter(r => r.maxJumpMm > 2 * Math.max(r.maxJumpNoPushMm, 2.5))).toEqual([])
  })

  test('bones stay above the floor and out of props', () => {
    const { clearance } = manifest()
    expect(clearance.floorMm).toBeLessThanOrEqual(KNOWN_BELOW_FLOOR_MM[exercise.id] ?? 10)
    expect(clearance.propMm).toBeLessThanOrEqual(10)
  })

  test('the download stays within 4 MB', () => {
    expect(statSync(GLB).size + statSync(MANIFEST).size).toBeLessThanOrEqual(4e6)
  })
})
