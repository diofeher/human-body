import { readdirSync } from 'node:fs'
import { expect, test } from 'vitest'
import { EXERCISES } from '../src/exercises/registry'

test('every exercise file is registered once, under its own id', () => {
  const files = readdirSync('src/exercises').filter(f => f.endsWith('.json'))
  expect(Object.keys(EXERCISES)).toHaveLength(files.length)
  for (const [key, exercise] of Object.entries(EXERCISES)) expect(exercise.id).toBe(key)
})
