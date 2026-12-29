import { Game } from '../../server/game.js'
import { approvedModels } from '../../server/combatModels.js'
import { monsterNet, monsterController } from '../../server/monsterAI.js'
import { species } from '../../client/depths.js'
import { familyOf } from '../../server/monsterTraits.js'
import { readFileSync } from 'node:fs'
const root = process.argv[2]
const net = monsterNet(JSON.parse(readFileSync(root + '/monster-2.json')))
const g = new Game({ spawns: [] }, { martial: true })
const q = g.create('test', 'Scout')
g.login('test', () => {})
let action
const ai = (g.monsterAI = monsterController(g, (row) => (action = net(row)), approvedModels(root).gru))
ai.switch(true)
function test(type, id, style, seed = 0) {
  g.now = 1000000 + seed
  let area
  const base = familyOf(type) === 'water' ? { x: 123, z: -103 } : { x: -90, z: 185 }
  const m = { ...base, type, base, id: 'trial' + id, hp: 70, max: 100, level: 2, target: q.id }
  const d = Math.max(6, (species[type].range || 0) + 1.4)
  g.mobs = [m]
  let order
  for (let t = 0; t <= 72; t++) {
    const k = t / 6 - 12
    // Rest for four planning steps before the same two final strides.
    // This clears the GRU so only the tactical history differs.
    const earlier = style === 'retreat' ? Math.max(-5, k + 6) : style === 'zigzag' ? -Math.abs(k % 2) : 0
    q.x =
      base.x +
      d +
      (['short', 'retreat', 'zigzag'].includes(style) ? Math.max(-2, k) + (k < -6 ? earlier : 0) : 0)
    q.z = base.z
    g.now += 50
    const fire = (style === 'fire' && t >= 72) || (style === 'twice' && (t <= 12 || t >= 72))
    g.fields.active.length = 0
    if (t === 0 || t === 72) area = { ...base, start: g.now - 1, until: g.now + 3000, key: 'firewall', a: 0 }
    if (fire) g.fields.active.push({ owner: q, area })
    order = ai.order(m, q, Math.hypot(m.x - q.x, m.z - q.z), [q], () => true)
  }
  return {
    action,
    dest: order?.dest ? [order.dest.x - q.x, order.dest.z - q.z].map((n) => Number(n.toFixed(2))) : null,
  }
}
const rows = []
for (const type of Object.keys(species).filter((t) => species[t].dmg))
  for (let id = 0; id < 24; id++) {
    const row = { type }
    for (const s of ['short', 'retreat', 'zigzag', 'fire', 'twice']) row[s] = test(type, id, s)
    row.other = test(type, id, 'short', 777)
    rows.push(row)
  }
const changed = (a, b) => JSON.stringify(a) !== JSON.stringify(b)
function sum(r) {
  return [
    r.length,
    r.filter((x) => changed(x.short, x.retreat)).length,
    r.filter((x) => changed(x.short, x.zigzag)).length,
    r.filter((x) => x.fire.action === 'avoid').length,
    r.filter((x) => changed(x.fire, x.twice)).length,
    r.filter((x) => changed(x.short, x.other)).length,
  ]
}
console.log('Cases, retreat, feints, avoid, repeated field, variation')
console.log(ai.status(), sum(rows))
for (const family of new Set(rows.map((r) => familyOf(r.type))))
  console.log(family, sum(rows.filter((r) => familyOf(r.type) === family)))
if (ai.status().errors) throw Error('Modellfehler')
