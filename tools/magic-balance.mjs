// Offline fixtures. Keep the real target selection, costs, cooldowns, flights,
// area pulses and PvP protection, but freeze movement and passive recovery.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Game } from '../server/game.js'
import { maxima } from '../client/progression.js'
import { techniques, techniqueRange, thresholds } from '../client/combat.js'
import { slots, armament, prepare, gear } from '../client/equipment.js'
import { spells } from '../client/world.js'
import { regeneration } from '../client/vitals.js'
import { zonesOfMagic } from '../client/elements.js'

function mage(g, name, rank, tier) {
  const p = g.create(name, name)
  const s = g.login(name, () => {})
  p.weapon = 'magic'
  for (const key in p.stats) p.stats[key] = Math.max(25, rank)
  for (const key of ['magic', 'evaluate', 'inscription', 'tactics', 'armoring', 'parry', 'resist'])
    p.skills[key] = rank
  if (tier !== null) {
    p.bag[slots.magic[tier]] = 1
    prepare(p, gear[slots.magic[tier]])
  }
  // At rank 100 only change the staff, keeping the defender's protection fixed.
  const protection = rank === 100 ? 4 : tier
  if (protection !== null)
    for (const key of Object.keys(slots).filter((k) => !gear[slots[k][0]].damage)) {
      const id = slots[key][protection]
      p.bag[id] = 1
      prepare(p, gear[id])
    }
  p.book = Object.keys(spells).filter((key) => spells[key].level <= rank)
  for (const key of p.book) for (const item in spells[key].cost) p.bag[item] = 50
  Object.assign(p, maxima(p), { x: 138, z: -306 })
  return s
}

function trial(rank, tier, key, targets, repeat = false) {
  const g = new Game({ spawns: [] })
  g.attackRoll = () => 0.5 // successful hit, centre of the PvP damage spread
  const s = mage(g, 'Lina', rank, tier)
  const { p } = s
  const duel = targets === 'duel'
  const victims = duel
    ? [mage(g, 'Enno', rank, tier).p]
    : [0, -1, 1, 2].slice(0, targets).map((dz, i) => ({
        type: 'wolf',
        id: 'wolf' + i,
        hp: 10000,
        max: 10000,
        z: p.z + dz,
      }))
  for (const m of victims) m.x = p.x + 4
  if (!duel) g.mobs = victims
  const health = () => victims.reduce((sum, m) => sum + m.hp, 0)
  const before = health()
  const start = g.now
  const mana = p.mp
  const id = victims[0].id
  const standard = key === 'basic'
  const staff = standard || typeof key === 'number'
  const move = techniques.magic[key]
  const spell = spells[key]
  const name = standard ? 'Grundangriff' : (move || spell).name
  const cmd = staff
    ? { op: 'act', key: 1, special: standard ? undefined : key, id }
    : { op: 'cast', spell: key, id }
  g.handle(s, cmd)
  assert.ok(p.mp < mana, name)
  const lock = s.next - start
  const cdKey = staff ? 'maneuver' + key : key
  const cooldown = standard ? lock : p.cooldowns[cdKey] - start
  const delay = Math.max(lock, cooldown) / 1000
  if (repeat) {
    // Use this attack whenever ready, filling the gaps with the standard shot.
    // Count impacts in [0,20s), including real action locks and mana recovery.
    const mp = regeneration(p).mp
    const cost = mana - p.mp
    for (let elapsed = 50; elapsed < 20000; elapsed += 50) {
      g.now = start + elapsed
      g.projectiles.tick()
      g.fields.tick()
      p.mp = Math.min(mana, p.mp + mp * 0.05)
      if (s.next > g.now) continue
      if (p.mp >= cost && !(p.cooldowns?.[cdKey] > g.now)) g.handle(s, cmd)
      else if (p.mp >= 5) g.handle(s, { op: 'act', key: 1, id })
    }
    assert.ok(victims.every((m) => m.hp > 0))
    return before - health()
  }
  for (let step = 0; step < 220 && (g.projectiles.pending.length || g.fields.active.length); step++) {
    g.now += 50
    g.projectiles.tick()
    g.fields.tick()
  }
  assert.equal(g.fields.active.length + g.projectiles.pending.length, 0)
  const damage = before - health()
  assert.ok(damage > 0 && victims.every((m) => m.hp > 0), name)
  return {
    name,
    damage,
    delay,
    lock: lock / 1000,
    mana: mana - p.mp,
    range: staff ? techniqueRange('magic', move) : spell.range,
    wand: armament(p).name,
  }
}

const attacks = [
  'basic',
  0,
  1,
  2,
  ...Object.keys(spells).filter((k) => spells[k].power || zonesOfMagic[k]),
]
const format = (n) => String(+n.toFixed(3)).replace('.', ',')
const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)))
console.log('# Zauberstab und Zauberbuch im Vergleich · ' + version + '\n')
console.log(
  'Der Spielserver testet jeden Angriff aus 4 m gegen einen Wolf, gegen vier dicht zusammenstehende Wölfe und im Duell. Die Wölfe erhalten je 10.000 Leben, damit alle Treffer zählen. Beide Figuren haben den angegebenen Rang in den relevanten Fertigkeiten und Grundwerten, bei Grundwerten mindestens 25. Auf Rang 100 wechseln wir nur den Stab. Rüstung und Schild bleiben legendär. Alle direkten Angriffe treffen. Im Duell gilt der mittlere Schadenswurf. Die Figuren stehen still und verzichten auf Tränke und aktive Heilzauber. Passives Heilen ist ausgesetzt. Der Windwirbel kann Wölfe wegschieben.\n',
)
console.log(
  'Die ersten drei Schadenswerte gelten für einen Einsatz, bei Feldern bis zum letzten Impuls. Pause und Wiederholung geben die Zeiten bis zum nächsten Angriff bzw. bis zum erneuten Einsatz derselben Fähigkeit an. Schaden/Mana gilt für das Einzelziel. Die letzten zwei Spalten zeigen den Gesamtschaden in 20 Sekunden gegen einen bzw. vier Wölfe. Die Figur beginnt mit vollem Mana, nutzt die Fähigkeit bei jeder Gelegenheit und füllt die Pausen mit dem Grundangriff. Manaerholung und Flugzeit zählen. Nur Treffer vor Ablauf der 20 Sekunden zählen.',
)
for (const [rank, tier] of [
  [0, null],
  [10, 0],
  [25, 1],
  [50, 2],
  [75, 3],
  [100, 4],
  [100, null],
]) {
  const rows = []
  let wand
  for (const key of attacks) {
    if (key !== 'basic' && (typeof key === 'number' ? thresholds[key] : spells[key].level) > rank)
      continue
    const one = trial(rank, tier, key, 1)
    const group = trial(rank, tier, key, 4)
    const duel = trial(rank, tier, key, 'duel')
    wand = one.wand
    rows.push([
      one.name,
      one.damage,
      group.damage,
      duel.damage,
      one.mana,
      one.range,
      one.lock,
      one.delay,
      Math.round((one.damage / one.mana) * 10) / 10,
      trial(rank, tier, key, 1, true),
      trial(rank, tier, key, 4, true),
    ])
  }
  console.log('\n## Rang ' + rank + ' · ' + wand + '\n')
  console.log(
    '| Angriff | 1 Wolf | 4 Wölfe gesamt | Duell | Mana | m | Pause in s | Wiederholung in s | Schaden/Mana | 20 s × 1 | 20 s × 4 |',
  )
  console.log('|---|' + '---:|'.repeat(10))
  for (const [name, ...values] of rows)
    console.log('| ' + name + ' | ' + values.map(format).join(' | ') + ' |')
}
