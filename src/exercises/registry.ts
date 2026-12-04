import type { Exercise } from './types.ts'

// Every src/exercises/*.json is an exercise; its `id` is the URL hash. Nothing else lists them.
const files = import.meta.glob('./*.json', { eager: true, import: 'default' }) as Record<string, Exercise>

export const EXERCISES: Record<string, Exercise> = Object.fromEntries(
  Object.values(files).sort((a, b) => a.name.localeCompare(b.name, 'pt')).map(exercise => [exercise.id, exercise]),
)
