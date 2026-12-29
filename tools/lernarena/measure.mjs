// Time the policy only. The game loop, collision queries, I/O and network are excluded.
import { readFileSync } from 'node:fs'
import { arena } from './arena.mjs'
import { controller, size } from './net.mjs'
const path = new URL('../../.private/lernarena/netz-1000.json', import.meta.url)
const policy = controller(JSON.parse(readFileSync(path)).weights)
const samples = []
for (let i = 0; i < 10; i++) {
  const game = arena(Math.imul(700000 + i, 0x9e3779b1), 'pack', 'B', (sample) => {
    samples.push(sample)
    return policy(sample)
  })
  while (!game.done) game.step()
}
let check = 0
for (const n of [1, 12, 50]) {
  const times = []
  for (let i = 0; i < 12000; i++) {
    const start = performance.now()
    for (let j = 0; j < n; j++) {
      const { move, action } = policy(samples[(i + j) % samples.length])
      check += move + action
    }
    const elapsed = performance.now() - start
    if (i >= 2000) times.push(elapsed)
  }
  times.sort((a, b) => a - b)
  console.log(
    n,
    'Entscheidungen in Folge, ms · Median, P95 und P99',
    ...[5000, 9500, 9900].map((i) => times[i].toFixed(5)),
  )
}
console.log(size, 'Parameter · Prüfsumme', check)
