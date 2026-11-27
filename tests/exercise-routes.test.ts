import { readdirSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

// main.ts keeps its own list so the exercise code is only loaded when a link is opened
test('every exercise has a route', () => {
  const list = readFileSync('src/main.ts', 'utf8').match(/const EXERCISE_HASHES = \[([^\]]*)\]/)![1]
  const routes = [...list.matchAll(/'#([^']+)'/g)].map(m => m[1])
  const ids = readdirSync('src/exercises').filter(f => f.endsWith('.json'))
    .map(f => JSON.parse(readFileSync(`src/exercises/${f}`, 'utf8')).id as string)
  expect(routes.sort()).toEqual(ids.sort())
})
