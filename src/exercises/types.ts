export type PieceKind =
  | 'hipFemur' | 'vasti' | 'rectus' | 'hamstring' | 'bicepsShort' | 'gastroc' | 'soleus'
  | 'trunkArm' | 'tricepsLong' | 'tricepsShort' | 'trunk' | 'thorax' | 'spine' | 'spineFemur'

export interface Phase { id: string; label: string; seconds: number; from: number; to: number; cues: string[] }
export interface MuscleGroup {
  id: string
  label: string
  role: 'principal' | 'apoio'
  note: string
  pieces: { name: string; kind: PieceKind }[]
}
export interface Exercise {
  id: string
  name: string
  reviewed: boolean
  depths: number
  /** pose settings read by the exporter */
  motion: { type: 'squat' | 'lunge' | 'pushup' | 'free'; sides?: string[] }
  /** name of the exported files, when it differs from the movement type */
  asset?: string
  /** bones the exporter keeps the muscles out of */
  solids: string[]
  /** target is in the GLB's Y-up space; the render fields are only for the exporter's check images */
  /** plain blocks such as a wall or a bench: size and centre in metres, in the GLB's Y-up space */
  props?: { box: number[]; at: number[] }[]
  camera: { target: number[]; direction: number[]; distance: number }
  phases: Phase[]
  mistakes: { title: string; text: string }[]
  groups: MuscleGroup[]
}

/** pieces that move as one block with a bone segment; the rest deform. `spine` deforms between the vertebrae */
export const RIGID_KINDS: Partial<Record<PieceKind, Segment>> = { trunk: 'trunk', thorax: 'thorax' }

export type SpineSegment = 'thorax' | 'head' | 'L1' | 'L2' | 'L3' | 'L4' | 'L5' | 'C3' | 'C4' | 'C5' | 'C6' | 'C7'
/** `trunk` is the pelvis */
export type Segment =
  | 'toes' | 'foot' | 'shank' | 'patella' | 'thigh' | 'trunk' | 'arm' | 'ulna' | 'radius' | 'hand' | SpineSegment
export type SegmentFrames = Record<Segment, number[][]>

/** written by tools/convert/exercise.py next to the GLB */
export interface ExerciseManifest {
  depths: number
  /** column-major 4x4 per stored depth, in the GLB's Y-up space */
  segments: SegmentFrames
  /** only for movements where the sides differ; frames for the mirrored left side */
  leftSegments?: SegmentFrames
  muscles: { node: string; group: string; name: string }[]
  /** joint angles shown on screen, one value per stored depth */
  angles: { label: string; values: number[] }[]
  /** deepest the bones go below the floor or into a prop */
  clearance: { floorMm: number; propMm: number }
  report: { name: string; maxPenetrationMm: number; maxJumpMm: number; maxJumpNoPushMm: number }[]
}

export const muscleNode = (pieceName: string) => `muscle-${pieceName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
