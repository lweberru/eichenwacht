// Measure only the extra server-side planner in a synthetic battle.
import { Game } from '../../server/game.js'
import { installCombat } from '../../server/combatAI.js'
import { species } from '../../client/depths.js'
import { dist } from '../../client/world.js'
import assert from 'node:assert/strict'
const g = new Game({ spawns: [] }, { martial: true })
installCombat(g, process.argv[2])
const ai = g.monsterAI
assert.ok(ai)
ai.switch(true)
const types = Object.keys(species).filter((t) => species[t].dmg)
const party = Array.from({ length: 10 }, (_, i) => {
  const p = g.create('Scout' + i, 'Scout' + i)
  Object.assign(p, { x: -90 + i, z: 185 })
  return p
})
g.mobs = Array.from({ length: 100 }, (_, i) => {
  const q = party[i % 10],
    base = { x: q.x, z: q.z - 6 }
  return {
    ...base,
    base,
    id: 'a' + i,
    type: types[i % types.length],
    level: 2,
    hp: 170,
    max: 200,
    target: q.id,
  }
})
const samples = []
for (let tick = 0; tick < 1320; tick++) {
  g.now += 50
  for (const q of party) q.z = 185 + Math.sin(tick / 14)
  const start = performance.now()
  for (const [i, m] of g.mobs.entries()) {
    const q = party[i % 10]
    ai.order(m, q, dist(m, q), party, () => true)
  }
  if (tick >= 120) samples.push(performance.now() - start)
}
assert.equal(ai.status().errors, 0)
assert.equal(ai.status().calls, 22000)
samples.sort((a, b) => a - b)
console.log({
  monsters: 100,
  ticks: samples.length,
  msMean: samples.reduce((a, b) => a + b) / samples.length,
  p95: samples[Math.floor(0.95 * samples.length)],
  p99: samples[Math.floor(0.99 * samples.length)],
})
