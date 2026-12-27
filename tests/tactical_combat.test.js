import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { windUp, isSmallMob, isPhasedBoss, interruptWindUp } from '../server/techniques.js'
import { zoneHits } from '../server/dungeons.js'
import { spells } from '../client/world.js'
import { spellDamage } from '../client/vitals.js'
import { armament, gear, slots, prepare } from '../client/equipment.js'
import { darknessCombat } from '../client/exploration.js'

test('Small mobs skip telegraphed big attacks while medium/large mobs use shape-specific telegraphs and pause during windup', () => {
  const g = new Game({ spawns: [] })
  const p = g.create('tok_tac1', 'Krieger')
  const s = g.login('tok_tac1', () => true)
  p.x = 60
  p.z = 60

  // Small mobs never trigger windUp unless promoted to elite.
  for (const small of ['slime', 'spider', 'bat', 'wolf', 'orc', 'crab']) {
    const m = { id: 'm_' + small, type: small, x: 60, z: 62, base: { x: 60, z: 62 }, hp: 80, max: 80, a: 0, attacks: 1 }
    assert.equal(isSmallMob(m), true)
    assert.equal(windUp(g, m, p, 10), false)
  }

  // Real dungeon bosses colossus & astralLord are recognized as phased bosses.
  assert.equal(isPhasedBoss({ type: 'colossus' }), true)
  assert.equal(isPhasedBoss({ type: 'astralLord' }), true)

  // Medium charge mob (bear) creates a line telegraph and exposes windup in snapshot.
  const bear = { id: 'm_bear', type: 'bear', x: 60, z: 63, base: { x: 60, z: 63 }, hp: 132, max: 132, a: 0, attacks: 1 }
  g.mobs.push(bear)
  assert.equal(windUp(g, bear, p, 16), true)
  assert.equal(g.hazards.zones[0].shape, 'line')
  assert.ok(bear.windupUntil > g.now)
  const snap = g.snapshot(s)
  const snapBear = snap.entities.find((e) => e.id === 'm_bear')
  assert.ok(snapBear.windup && snapBear.windup.kind === 'charge')

  // Cone mob (orcChief) creates a frontal cone telegraph.
  const chief = { id: 'm_chief', type: 'orcChief', x: 64, z: 60, base: { x: 64, z: 60 }, hp: 108, max: 108, a: 0, attacks: 1 }
  g.mobs.push(chief)
  assert.equal(windUp(g, chief, p, 13), true)
  const coneZone = g.hazards.zones.find((z) => z.source === 'm_chief')
  assert.equal(coneZone.shape, 'cone')
})

test('Cone and line zoneHits reward sidestepping, charge lunges forward, and clean dodge opens counter window', () => {
  // Cone facing +Z (a = 0)
  const cone = { x: 0, z: 0, a: 0, r: 5, arc: 1.6, shape: 'cone' }
  assert.equal(zoneHits(cone, { x: 0, z: 3 }), true)
  assert.equal(zoneHits(cone, { x: 3, z: 0 }), false)
  assert.equal(zoneHits(cone, { x: 0, z: -3 }), false)

  // Charge line facing +Z (a = 0)
  const line = { x: 0, z: 0, a: 0, length: 6, width: 2.1, shape: 'line' }
  assert.equal(zoneHits(line, { x: 0.5, z: 4 }), true)
  assert.equal(zoneHits(line, { x: 2.2, z: 4 }), false)
  assert.equal(zoneHits(line, { x: 0, z: -2 }), false)

  // Dodging a charging bear opens a 3s counter window (+25% / +35% damage).
  const g = new Game({ spawns: [] })
  const p = g.create('tok_dodge', 'Taktiker')
  const s = g.login('tok_dodge', () => true)
  p.x = 60
  p.z = 66
  const bear = { id: 'bear_dodge', type: 'bear', x: 60, z: 60, base: { x: 60, z: 60 }, hp: 500, max: 500, a: 0, attacks: 1 }
  g.mobs.push(bear)
  assert.equal(windUp(g, bear, p, 16), true)
  // Sidestep out of the charge lane!
  p.x = 64
  g.now = g.hazards.zones[0].until
  g.hazards.tick()
  // Bear charged forward along +Z and missed -> exposed counter window opened!
  assert.ok(bear.z > 61.5, 'expected bear to lunge forward along charge line')
  assert.ok(bear.exposedUntil > g.now, 'expected counter window after clean dodge')
  const snap = g.snapshot(s)
  assert.ok(snap.entities.find((e) => e.id === 'bear_dodge').exposed > g.now)

  // Interrupting a winding-up regular mob cancels its hazard and exposes it, while bosses resist interrupt.
  const troll = { id: 'troll_int', type: 'troll', x: 64, z: 64, base: { x: 64, z: 64 }, hp: 500, max: 500, a: 0, attacks: 1 }
  g.mobs.push(troll)
  assert.equal(windUp(g, troll, p, 18), true)
  assert.ok(g.hazards.zones.some((z) => z.source === 'troll_int'))
  assert.equal(interruptWindUp(g, troll, p), true)
  assert.equal(g.hazards.zones.some((z) => z.source === 'troll_int'), false)
  assert.ok(troll.exposedUntil > g.now)

  const boss = { id: 'boss_int', type: 'dragon', elite: 'boss', x: 70, z: 70, base: { x: 70, z: 70 }, hp: 1000, max: 1000, a: 0, attacks: 1 }
  g.mobs.push(boss)
  assert.equal(windUp(g, boss, p, 24), true)
  assert.equal(interruptWindUp(g, boss, p), false)
})

test('Mage spells clearly outscale staff basic attacks in PvE at high rank', () => {
  const g = new Game({ spawns: [] })
  const p = g.create('tok_mage', 'Magier')
  p.weapon = 'magic'
  p.stats = { str: 100, dex: 100, int: 100, agi: 100 }
  for (const k of ['magic', 'evaluate', 'inscription', 'tactics']) p.skills[k] = 100
  const staffId = slots.magic[4]
  p.bag[staffId] = 1
  prepare(p, gear[staffId])
  const basic = armament(p, g.now)
  const basicDps = (basic.damage * 1000) / basic.delay
  const boltDmg = spellDamage(p, spells.bolt, g.now, 4, false)
  const meteorDmg = spellDamage(p, spells.meteor, g.now, 4, false)
  const fireDmg = spellDamage(p, spells.fire, g.now, 4, false)
  assert.ok(fireDmg > basic.damage * 1.8, `expected fire (${fireDmg}) >> basic (${basic.damage})`)
  assert.ok(boltDmg / 0.82 > basicDps * 2.2, `expected bolt burst DPS >> basic DPS (${basicDps.toFixed(1)})`)
  assert.ok(meteorDmg > basic.damage * 4.5, `expected meteor (${meteorDmg}) >> basic (${basic.damage})`)
})

test('Fighting in darkness (night or dungeon) without torch, Laternenlicht or campfire weakens attack and defence', () => {
  const g = new Game({ spawns: [] })
  g.darknessPenalty = true
  const p = g.create('tok_dark', 'Nachtläufer')
  const s = g.login('tok_dark', () => true)
  p.x = 60
  p.z = 60
  p.skills.blade = 30
  g.attackRoll = () => 0

  // Midnight (00:00 game hour -> darkness === 1)
  const nightTime = 24 * 60000 * 1000
  // Noon (12:00 game hour -> darkness === 0)
  const dayTime = nightTime + 12 * 60000

  assert.equal(darknessCombat(p, dayTime).dark, false)
  assert.equal(darknessCombat(p, nightTime).dark, true)
  assert.equal(darknessCombat(p, nightTime).attackMult, 0.82)
  assert.equal(darknessCombat(p, nightTime).defenseMult, 1.18)

  // Incoming damage is higher at night without light than with a torch/Laternenlicht.
  g.now = nightTime
  p.litUntil = 0
  const dmgDark = g.damage(p, 30)
  p.litUntil = nightTime + 180000
  const dmgLit = g.damage(p, 30)
  assert.ok(dmgDark > dmgLit, `expected higher incoming damage in darkness (${dmgDark} > ${dmgLit})`)

  // Outgoing weapon damage is lower at night without light than with light.
  const m1 = { id: 'm1', type: 'wolf', x: 60, z: 62, base: { x: 60, z: 62 }, hp: 500, max: 500, a: 0 }
  const m2 = { id: 'm2', type: 'wolf', x: 60, z: 62, base: { x: 60, z: 62 }, hp: 500, max: 500, a: 0 }
  g.mobs = [m1, m2]
  p.litUntil = 0
  g.now = nightTime
  g.handle(s, { op: 'act', key: 1, id: m1.id })
  const dealtDark = 500 - m1.hp

  p.litUntil = nightTime + 180000
  g.now = nightTime + 5000
  g.handle(s, { op: 'act', key: 1, id: m2.id })
  const dealtLit = 500 - m2.hp
  assert.ok(dealtDark < dealtLit, `expected lower attack damage in darkness (${dealtDark} < ${dealtLit})`)

  // Nearby campfire removes darkness penalty even without torch/Laternenlicht.
  p.litUntil = 0
  p.fire = { x: 62, z: 60, until: nightTime + 60000 }
  assert.equal(darknessCombat(p, nightTime, g.activeFires()).dark, false)

  // Inside a dungeon at noon without light is still dark!
  p.fire = null
  p.x = 500
  p.z = 24
  assert.equal(darknessCombat(p, dayTime).dark, true)
})

test('Weapons and offensive spells roll a ±14% damage range and Critical Hits (5%-35%, x1.6 PvE / x1.35 PvP)', async () => {
  const { damageRange, critChance, rollDamage } = await import('../client/combat.js')
  assert.deepEqual(damageRange(100), { min: 86, max: 114 })
  const novice = { stats: { dex: 25, int: 25 }, skills: {}, weapon: 'mace', equipment: {} }
  const master = {
    stats: { dex: 100, int: 100 },
    skills: { anatomy: 100, evaluate: 100 },
    weapon: 'fencing',
    equipment: {},
  }
  assert.equal(critChance(novice, 'mace'), 0.05)
  assert.ok(critChance(master, 'fencing') >= 0.25 && critChance(master, 'fencing') <= 0.35)
  assert.ok(critChance(master, 'magic') > critChance(novice, 'magic'))

  const low = rollDamage(50, novice, 'blade', { varianceRoll: 0, critRoll: 1 })
  const high = rollDamage(50, novice, 'blade', { varianceRoll: 1, critRoll: 1 })
  const crit = rollDamage(50, novice, 'blade', { varianceRoll: 0.5, critRoll: 0 })
  assert.equal(low.damage, 43)
  assert.equal(high.damage, 57)
  assert.equal(low.crit, false)
  assert.equal(crit.crit, true)
  assert.equal(crit.damage, 80)

  // Live server combat emits crit flag on weapon strike and spell impact.
  const g = new Game({ spawns: [] })
  g.attackRoll = () => 0
  const events = []
  const p = g.create('tok_crit', 'Kritter')
  const s = g.login('tok_crit', (m) => events.push(m))
  p.x = 60
  p.z = 60
  p.weapon = 'blade'
  const mob = { id: 'mob_c1', type: 'wolf', x: 61.5, z: 60, hp: 500, max: 500, anchor: { x: 61.5, z: 60 } }
  g.mobs.push(mob)

  g.damageRoll = () => 0
  g.critRoll = () => 1
  g.handle(s, { op: 'act', key: 1, id: mob.id })
  const lowHit = 500 - mob.hp

  g.now += 3000
  mob.hp = 500
  g.damageRoll = () => 1
  g.critRoll = () => 1
  g.handle(s, { op: 'act', key: 1, id: mob.id })
  const highHit = 500 - mob.hp
  assert.ok(highHit > lowHit, `high roll (${highHit}) should exceed low roll (${lowHit})`)

  g.now += 3000
  mob.hp = 500
  events.length = 0
  g.damageRoll = () => 0.5
  g.critRoll = () => 0
  g.handle(s, { op: 'act', key: 1, id: mob.id })
  const critHit = 500 - mob.hp
  assert.ok(critHit > highHit, `crit (${critHit}) should exceed max normal roll (${highHit})`)
  assert.ok(events.some((e) => e.motion?.crit === true))

  // Spell crit
  p.weapon = 'magic'
  p.skills.magic = 20
  p.book = ['fire']
  p.bag.emberSalt = 5
  p.mp = 100
  g.now += 3000
  mob.hp = 500
  events.length = 0
  g.damageRoll = () => 0.5
  g.critRoll = () => 0
  g.handle(s, { op: 'cast', spell: 'fire', id: mob.id })
  for (let i = 0; i < 15; i++) g.tick(0.05, g.now + 50)
  assert.ok(events.some((e) => e.fx === 'impact' && e.motion?.crit === true))
})

test('Defeat messages and death screen distinguish Champions and World Bosses from regular creatures', async () => {
  const { fall } = await import('../server/defeat.js')
  const g = new Game({ spawns: [] })
  const logs = []
  g.broadcast = (m) => logs.push(m)
  const p1 = g.create('tok_d1', 'Lukas')
  fall(g, p1, { type: 'lich', elite: 'champion', title: 'Erzlich' })
  assert.equal(p1.death.by, 'Champion Erzlich')
  assert.match(logs.at(-1).log, /fiel im Kampf gegen Champion Erzlich\./)

  const p2 = g.create('tok_d2', 'Elena')
  fall(g, p2, { type: 'dragon', elite: 'boss', title: 'Glutkrone' })
  assert.equal(p2.death.by, 'Weltboss Glutkrone (Glutdrache)')
  assert.match(logs.at(-1).log, /fiel im Kampf gegen Weltboss Glutkrone \(Glutdrache\)\./)

  const p3 = g.create('tok_d3', 'Mira')
  fall(g, p3, { type: 'lich' })
  assert.equal(p3.death.by, 'Erzlich')
})
