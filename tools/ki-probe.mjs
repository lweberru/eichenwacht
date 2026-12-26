// Isolated, no player data, model calls or live network.
import { Game } from '../server/game.js'
import { biases, profiles } from '../client/agents.js'
import assert from 'node:assert/strict'
const world = process.argv.includes('--welt')
const outage = process.argv.includes('--ausfall')
let failures = 0
const g = new Game(world ? {} : { spawns: [] }, { martial: true, runecraft: true })
g.events.data.enabled = world
if (outage) g.agents.planner = async () => { failures++; throw new Error('simulierter Ausfall') }
for (let i = 0; i < 12; i++) {
  const profile = Object.keys(profiles)[i % 5]
  assert.equal(g.agents.manage({ action: 'agentSave', name: 'Probe ' + i, profile,
    story: 'Reist durch Lichtfurt.', ethic: ['good','neutral','evil'][i % 3],
    play: 60, sleep: 60, weights: biases(profile) }), undefined)
  const { id } = g.agents.report().at(-1)
  g.agents.manage({ action: 'agentOn', id })
}
const bytes = () => Buffer.byteLength(JSON.stringify(g.db.agents))
function stocks() {
  const sums = { gold:0, ore:0, wood:0, fish:0, herb:0, potion:0, bread:0 }
  for (const {s} of g.agents.active.values()) for (const k in sums) {
    const n=s.p.bag[k] ?? 0
    assert.ok(Number.isInteger(n) && n>=0)
    sums[k]+=n
  }
  for (const {s} of g.agents.active.values())
    assert.ok(g.db.offers.filter(o=>o.owner===s.p.id).length<=2)
  return {...sums, offers:g.db.offers.length}
}
const start = bytes(), samples = [], seconds = world ? 600 : 120
if (world) console.log('Monster',g.mobs.length,'Start',JSON.stringify(stocks()))
for (let i = 0; i < seconds*20; i++) {
  const t = performance.now()
  if (world) g.tick(0.05, g.now + 50)
  else {
    g.now += 50
    g.agents.tick()
  }
  const elapsed = performance.now() - t
  if (world || i%6===0) samples.push(elapsed)
  if (i%20===19) await new Promise(resolve=>setImmediate(resolve))
  if (world && i%2400===2399) console.log((i+1)/20,'s',JSON.stringify(stocks()))
}
assert.equal(g.agents.active.size, 12)
if (outage) assert.ok(failures>=12)
samples.sort((a,b) => a - b)
console.log('12 aktive Profile,',seconds,'s simuliert,',world?'Spielwelt ohne Clients':'nur KI-Steuerung ohne Weltbewegung',
  'Planerausfälle',failures,'ms Median / P95 / Maximum',
  ...[samples[Math.floor(samples.length/2)], samples[Math.floor(samples.length*.95)], samples.at(-1)].map(n => n.toFixed(2)),
  'über 50 ms',samples.filter(ms=>ms>50).length,'von',samples.length,'Profilbytes vorher / nachher', start, bytes())
