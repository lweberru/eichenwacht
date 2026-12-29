// Seven compressed evenings. Only public map geometry and a synthetic world.
import { Game } from '../../server/game.js'
import { worldExperience } from '../../server/worldExperience.js'
import { approach } from '../../server/navigation.js'
import { dist, random } from '../../client/world.js'
import { seeded } from './arena.mjs'

const events = 56
const day = 86400000
const report = seeded(random(19417), () => {
  const g = new Game({ spawns: [] }, { adventures: true })
  const e = (g.experience = worldExperience(g))
  const p = g.create('Survey', 'Test')
  const s = g.login('Survey', () => {})
  p.automated = true
  const places = new Set()
  const byDay = []
  const start = 1800000720000
  for (let i = 0; i < events; i++) {
    g.now = start + (i * day) / 8
    const index = Math.floor(i / 8)
    const stats = (byDay[index] ??= {
      evening: index + 1,
      repeated: 0,
      tests: 0,
      changed: 0,
      moreDistance: 0,
      blocked: 0,
      restored: 0,
    })
    Object.assign(p, { x: 0, z: 0 })
    const error = g.events.start('orcs')
    if (error) throw Error(error)
    g.events.finish('victory')
    const r = g.events.data.recovery[0]
    const path = r.cart.path
    const pos = Math.floor(path.length * 0.4)
    const spot = path[pos],
      from = path[pos - 22],
      to = path[pos + 36]
    const key = [spot.x, spot.z].map((v) => Math.round(v / 8)).join('/')
    if (places.has(key)) stats.repeated++
    places.add(key)
    // Paired counterfactuals. A single loss, then two arrivals on the same road.
    function walk(courage) {
      Object.assign(p, from)
      const agent = { s, profile: { traits: { courage } } }
      approach(g, agent, to)
      return agent.path || []
    }
    const before = [1, 3, 5].map(walk)
    e.switch('active')
    e.wagon(spot, false)
    const after = [1, 3, 5].map(walk)
    e.wagon(spot, true)
    e.wagon(spot, true)
    for (const [j, courage] of [1, 3, 5].entries()) {
      stats.tests++
      const nearest = (steps) => Math.min(...steps.map((q) => dist(q, spot)))
      if (!after[j].length && before[j].length) stats.blocked++
      if (JSON.stringify(before[j]) !== JSON.stringify(after[j])) stats.changed++
      if (after[j].length && nearest(after[j]) > nearest(before[j]) + 1) stats.moreDistance++
      if (JSON.stringify(before[j]) === JSON.stringify(walk(courage))) stats.restored++
    }
    g.events.data.recovery = []
    e.switch('observe')
  }
  return { events, distinct: places.size, byDay }
})
console.log(JSON.stringify(report))
if (report.byDay.some((d) => d.blocked || !d.moreDistance || d.restored !== d.tests)) process.exitCode = 1
