// Isolated, no player data, model calls or live network.
import { Game } from '../server/game.js'
import { biases, profiles } from '../client/agents.js'
import assert from 'node:assert/strict'
const g = new Game({ spawns: [] }, { martial: true, runecraft: true })
g.events.data.enabled = false
for (let i = 0; i < 12; i++) {
  const profile = Object.keys(profiles)[i % 5]
  assert.equal(g.agents.manage({ action: 'agentSave', name: 'Probe ' + i, profile,
    story: 'Reist durch Lichtfurt.', ethic: ['good','neutral','evil'][i % 3],
    play: 60, sleep: 60, weights: biases(profile) }), undefined)
  const { id } = g.agents.report().at(-1)
  g.agents.manage({ action: 'agentOn', id })
}
const bytes = () => Buffer.byteLength(JSON.stringify(g.db.agents))
const start = bytes(), samples = []
for (let i = 0; i < 2400; i++) {
  g.now += 50
  const t = performance.now()
  g.agents.tick()
  const elapsed = performance.now() - t
  if (i % 6 === 0) samples.push(elapsed)
}
assert.equal(g.agents.active.size, 12)
samples.sort((a,b) => a - b)
console.log('12 aktive Profile, 120 s simuliert, nur KI-Steuerung ohne Weltbewegung. ms je Entscheidungsrunde, Median / P95 / Maximum',
  ...[samples[200], samples[380], samples.at(-1)].map(n => n.toFixed(2)), 'Profilbytes vorher / nachher', start, bytes())
