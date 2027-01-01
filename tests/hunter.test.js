import { clearShot } from '../client/cover.js'
import { teacherFor } from '../client/academy.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { arts, martialItems } from '../client/martial.js'
import { armament } from '../client/equipment.js'
import { weapons, maxima } from '../client/progression.js'
import { travelSpeed, localObjects } from '../client/world.js'
import { arrowTravel, critChance } from '../client/combat.js'

const ids = Object.keys(arts).filter(id => id.startsWith('F'))
const point = z => ({ x: 60, z })
function setup({ mode = 'archery', learn = true, player = false, gap = 8 } = {}) {
  const g = new Game({ spawns: [] }, { martial: true, trialKit: true })
  g.now += 720000 - g.now % 1440000
  g.attackRoll = g.statusRoll = () => 0
  const p = g.create('a', 'Alva')
  // These combat fixtures intentionally exercise ordinary inventory deductions.
  p.artSupplies = {}
  const { x, z } = teacherFor('ranged')
  Object.assign(p, { x, z })
  const s = g.login('a', () => true)
  const send = (op, data) => g.handle(s, { op, ...data })
  if (learn) for (const art of ids) send('learnArt', { art })
  send('weapon', { item: mode })
  Object.assign(p, point(60), { a: 0 })
  const other = (name, z) => {
    const q = g.create(name, name)
    const session = g.login(name, () => true)
    Object.assign(q, point(z))
    return session
  }
  const add = (z = 60 + gap) => {
    const m = { id: 'bear' + g.mobs.length, type: 'bear', a: 0, ...point(z), base: point(z), hp: 1000, max: 1000,
      windupUntil: g.now + 60000, attackAt: g.now + 60000 }
    g.mobs.push(m)
    return m
  }
  const m = player ? other('Bero', 60 + gap).p : add()
  const cast = (art, target = m) => send('art', arts[art].target === 'ground'
    ? { art, point: { x: target.x, z: target.z } } : { art, id: target.id })
  const tick = ms => g.tick(Math.min(0.05, ms / 1000), g.now + ms)
  const normal = armament(p).damage * 950 / weapons[mode].delay
  return { g, p, s, m, send, cast, tick, add, other, normal }
}

test('Two starters per school, 13 lessons and ten unique hunter manuals, both books affordable', () => {
  const { p, send } = setup({ learn: false })
  assert.equal(ids.length, 25)
  assert.deepEqual(p.arts, ['N01', 'N02', 'F01', 'F02'])
  Object.assign(p, { x: teacherFor('ranged').x, z: teacherFor('ranged').z })
  const keys = ids.map(id => Object.keys(arts[id].learn)[0])
  assert.equal(keys.filter(k => k === 'gold').length, 13)
  assert.equal(new Set(keys.filter(k => martialItems[k])).size, 10)
  for (const art of Object.keys(arts)) {
    const { x, z } = teacherFor(arts[art].group)
    Object.assign(p, { x, z })
    send('learnArt', { art })
  }
  assert.equal(p.arts.length, 50)
  assert.equal(p.bag.gold, 10)
})

for (const id of ids) test(id + ' · release time, cost, cooldown and duplicate inputs', () => {
  const { g, p, s, m, cast, tick } = setup()
  const art = arts[id], at = g.now
  const first = Object.keys(art.cost)[0]
  const before = { ...p.bag }
  delete p.bag[first]
  cast(id)
  assert.ok(!s.art)
  p.bag[first] = before[first]
  cast(id)
  cast(id)
  if (art.windup) {
    assert.equal(s.art?.id, id)
    tick(art.windup - 1)
    assert.equal(p.bag[first], before[first])
    assert.equal(m.hp, m.max)
    tick(1)
  } else assert.equal(s.art, undefined)
  assert.equal(p.cooldowns[id], at + art.windup + art.cooldown * 1000)
  assert.equal(p.bag[first], before[first] - (art.hits ? 1 : art.cost[first]))
  for (let n = 1; n < art.hits; ++n) {
    tick(arrowTravel)
    tick(art.interval - arrowTravel)
  }
  tick(art.travel || arrowTravel)
  assert.ok(!s.art)
  for (const [k, n] of Object.entries(art.cost)) assert.equal(p.bag[k], before[k] - n)
  if (art.factor || ['F18', 'F21', 'F24'].includes(id)) assert.ok(m.hp < m.max)
  if (art.field || id === 'F21') assert.ok(g.hunterFields.active.some(f => f.id === id))
  cast(id)
  assert.ok(!s.art)
})

test('F10 stops on target loss with no remaining arrows charged and full speed restored', () => {
  const { p, s, g, m, cast, tick } = setup()
  const speed = () => travelSpeed(p, false, false, g.now)
  const before = speed()
  cast('F10')
  assert.equal(speed(), before / 2)
  tick(500)
  tick(arrowTravel)
  m.hp = 0
  tick(500)
  assert.ok(!s.art)
  assert.equal(speed(), before)
  assert.equal(p.bag.arrow, 39)
  assert.equal(p.bag.huntingCord, 10)
})

test('F23 bases damage on confirmed hits, misses reset the chain', () => {
  for (const miss of [true, false]) {
    const { m, g, cast, normal, tick } = setup({ mode: 'crossbow' })
    cast('F23')
    for (let i = 0; i < 3; i++) {
      const hp = m.hp
      g.attackRoll = () => miss && i === 1 ? 1 : 0
      tick(i ? 700 - arrowTravel : 600)
      assert.equal(m.hp, hp)
      tick(arrowTravel)
      assert.equal(hp - m.hp, Math.round(normal * (miss ? (i === 1 ? 0 : 1.2) : 1.2 + 0.6 * i)))
    }
  }
})

test('F03 and F07 deliver finite periodic damage, failed ignition never burns', () => {
  for (const [id, roll] of [['F03', 0.75], ['F03', 0.74], ['F07', 1]]) {
    const { m, g, cast, normal, tick } = setup()
    g.statusRoll = () => roll
    cast(id)
    tick(550)
    tick(arrowTravel)
    assert.equal(m.max - m.hp, Math.round(normal * arts[id].factor))
    const hp = m.hp
    for (let i = 0; i <= arts[id].duration; i += 1000) tick(1000)
    assert.equal(hp - m.hp, roll === 0.75 ? 0 : Math.round(normal * arts[id].dot))
  }
})

test('F05 is personal and ends on loss of visibility. F11 cannot double a feint', () => {
  const { m, p, g, cast, tick, other } = setup()
  const q = other('Dora', 63).p
  cast('F05')
  tick(100)
  assert.equal(g.war.power(p, false, m), 1.15)
  assert.equal(g.war.power(q, false, m), 1)
  tick(500)
  cast('F11')
  tick(550)
  tick(arrowTravel)
  assert.equal(g.war.defense(m), 0.75)
  g.war.add('N05', q, m, 4000, { strength: 0.25 })
  assert.equal(g.war.defense(m), 0.75)
  m.z = 260
  tick(50)
  assert.equal(g.war.power(p, false, m), 1)
})

test('F08 roots in place. Will clears it, F04 shares diminishing returns', () => {
  const { m, g, cast, p, tick } = setup({ player: true })
  cast('F08')
  tick(200)
  tick(arrowTravel)
  assert.equal(m.rootUntil, g.now + 1500)
  const q = g.online.get(m.id)
  g.handle(q, { op: 'will' })
  assert.ok(!m.rootUntil)
  assert.equal(g.war.root(p, m, 'F04', 4000), false)
  tick(2100)
  assert.ok(g.war.root(p, m, 'F04', 4000))
  assert.equal(m.rootUntil, g.now + 900)
  tick(1000)
  assert.equal(g.war.root(p, m, 'F08', 3000), false)
})

test('F09 leaps backwards and clears slows, F13 pushes forwards', () => {
  const { p, m, g, cast, tick } = setup()
  p.slow = g.now + 5000
  cast('F09')
  tick(400)
  assert.equal(p.z, 55)
  assert.ok(!p.slow)
  tick(400)
  cast('F13')
  tick(550)
  tick(arrowTravel)
  assert.equal(m.z, 73)
})

test('F14 interrupts F12 before payment and blocks new skills for 2 s', () => {
  const { m, g, cast, p, tick } = setup({ player: true })
  const q = g.online.get(m.id)
  m.arts.push('F12')
  g.handle(q, { op: 'weapon', item: 'archery' })
  g.handle(q, { op: 'art', art: 'F12', id: p.id })
  assert.ok(q.art)
  cast('F14')
  assert.ok(q.art, 'Pfeil ist noch unterwegs')
  tick(arrowTravel)
  assert.ok(!q.art)
  assert.equal(m.bag.arrow, 40)
  assert.equal(m.silencedUntil, g.now + 2000)
})

test('F16 splashes five secondary targets at impact, never the main target twice', () => {
  const { m, add, cast, normal, tick } = setup()
  const others = Array.from({ length: 7 }, (_, i) => add(68 + i / 2))
  cast('F16')
  tick(550)
  tick(arrowTravel)
  assert.equal(m.max - m.hp, Math.round(normal * 2.3))
  assert.equal(others.filter(o => o.hp === o.max - Math.round(normal * 1.4)).length, 5)
})

test('F19 conceals the owner and pet, F15 detection is viewer specific, damage reveals', () => {
  const { p, g, s, cast, tick, other } = setup()
  const scout = other('Dora', 69), watcher = other('Cara', 69)
  p.skills.stealth = 50
  p.pets = ['wolf']
  cast('F19')
  tick(100)
  assert.equal(p.cloakUntil, g.now + 20000)
  assert.equal(p.cooldowns.invisible, p.cooldowns.F19)
  assert.ok(!s.pet)
  const seen = who => g.snapshot(who).entities.find(o => o.id === p.id)
  assert.equal(seen(s).veiled, true)
  scout.p.scoutUntil = g.now + 15000
  assert.ok(seen(scout).detected)
  assert.ok(!seen(watcher))
  assert.ok(g.snapshot(scout).scout.some(o => o.z === 60))
  assert.equal(g.canPvP(watcher.p, p), false)
  assert.equal(g.canPvP(scout.p, p), true)
  g.hit(watcher.p, p, 10, false, false, true)
  assert.ok(!p.cloakUntil)
  assert.equal(p.hideBlockedUntil, g.now + 8000)
  assert.ok(seen(watcher))
})

test('F19 hides stationary F12 aim and only boosts the first direct shot', () => {
  for (const id of ['F06', 'F12']) {
    const { p, m, g, cast, tick, normal, send, s } = setup()
    cast('F19')
    tick(100)
    tick(500)
    cast(id)
    if (id === 'F12') {
      assert.ok(p.cloakUntil > g.now)
      assert.ok(g.snapshot(s).artActions.some(a => a.id === id && a.to === m.id))
      send('move', { dx: 1, dz: 0 })
      assert.ok(!s.art)
      assert.equal(p.bag.arrow, 40)
    } else {
      assert.ok(!p.cloakUntil)
      tick(250)
      tick(arrowTravel)
      assert.equal(m.max - m.hp, Math.round(normal * 1.25 * 1.25))
      tick(400 - arrowTravel)
      tick(arrowTravel)
      assert.equal(m.max - m.hp, Math.round(normal * 1.25 * 1.25) + Math.round(normal * 1.25))
    }
  }
})

test('F20 and F25 increase crit chance, master lock is shared and boosts respect speed caps', () => {
  const { g, p, m, cast, tick, normal } = setup()
  const pace = travelSpeed(p, false, false, g.now)
  cast('F25')
  tick(600)
  assert.equal(p.cooldowns.master, g.now + 120000)
  assert.equal(p.falconUntil, g.now + 10000)
  tick(600)
  cast('F02')
  tick(100)
  assert.equal(travelSpeed(p, false, false, g.now), pace * 1.5)
  p.duelUntil = g.now + 5000
  assert.equal(travelSpeed(p, false, false, g.now), pace * 1.25)
  tick(500)
  g.critRoll = () => critChance(p, p.weapon) + 0.4
  cast('F20')
  tick(550)
  tick(arrowTravel)
  assert.equal(m.max - m.hp, Math.round(normal * 2.9 * 1.6))
})

test('F03 requires a real tree, spends ammunition and uses the existing wildfire penalty on impact', () => {
  const { g, p, send, tick, s } = setup()
  const shoot = point => send('art', { art: 'F03', point })
  shoot({ x: p.x, z: p.z + 24 })
  assert.ok(!s.art)
  const tree = localObjects(p, 18).find(o => o.type === 'tree' && Math.hypot(o.x - p.x, o.z - p.z) < 18 && clearShot(g, p, o, true))
  assert.ok(tree)
  const before = p.karma
  p.a = Math.atan2(tree.x - p.x, tree.z - p.z)
  shoot({ x: tree.x, z: tree.z })
  tick(550)
  assert.equal(p.bag.arrow, 40)
  assert.equal(p.karma, before)
  tick(arrowTravel)
  assert.ok(g.elements.blazes[tree.id])
  assert.equal(p.karma, before - 4)
})

test('F19 in the arena lasts 8–12 s. F15 detects stealth at 14, cloak at 10 and magic at 5 m', () => {
  const { g, p, m, s, cast, tick } = setup({ player: true })
  g.arena = true
  p.skills.stealth = 100
  cast('F19')
  tick(100)
  assert.equal(p.cloakUntil, g.now + 12000)
  const q = g.online.get(m.id)
  const see = z => {
    m.z = z
    return !!g.snapshot(q).entities.find(e => e.id === s.p.id)
  }
  assert.ok(see(62))
  assert.ok(!see(63))
  m.scoutUntil = g.now + 1000
  assert.ok(see(70))
  assert.ok(!see(71))
  delete p.cloakUntil
  p.hidden = g.now + 3000
  assert.ok(see(74))
  assert.ok(!see(75))
  p.invisibleUntil = g.now + 3000
  assert.ok(see(65))
  assert.ok(!see(66))
  delete m.scoutUntil
  assert.ok(!see(61))
})

test('F19 ends on sprint, interaction, missed arrow, logout and normal opening attack', () => {
  for (const action of ['move', 'act', 'miss', 'leave', 'normal']) {
    const { p, g, tick, s, send, m, cast } = setup()
    cast('F19')
    tick(100)
    tick(500)
    if (action === 'leave') g.leave(s)
    else if (action === 'miss') {
      g.attackRoll = () => 1
      cast('F01')
      tick(200)
      tick(arrowTravel)
      assert.equal(m.hp, m.max)
    } else if (action === 'normal') {
      const expected = Math.round(armament(p).damage * 0.9 * 1.25) // bear resists air
      send('act', { key: 1, id: m.id })
      tick(1400)
      assert.equal(m.max - m.hp, expected)
    } else send(action, { dx: 1, dz: 0, run: true, key: 0 })
    assert.ok(!p.cloakUntil, action)
    assert.ok(p.cooldowns.F19 > g.now)
  }
})

test('F18 stops on weapon change. Invalid ground targets cannot spend inventory', () => {
  const { g, p, m, s, tick, cast, send } = setup()
  cast('F24', point(79))
  send('art', { art: 'F17', point: { x: null, z: 61 } })
  assert.ok(!s.art)
  cast('F18')
  tick(1250)
  assert.equal(m.hp, m.max)
  tick(arrowTravel)
  assert.ok(m.suppressedUntil > g.now)
  p.weapon = 'crossbow'
  tick(1300)
  assert.ok(!s.art)
  assert.equal(p.bag.arrow, 39)
  assert.ok(!m.suppressedUntil)
})

test('F10 and F23 respect a single PvP damage cap including critical hits', () => {
  for (const id of ['F10', 'F23']) {
    const { p, g, m, cast, tick } = setup({ player: true })
    g.critRoll = () => 0
    const hits = []
    const hit = g.hit.bind(g)
    g.hit = (a, b, d, ...flags) => {
      if (a === p && b === m) hits.push(d)
      hit(a, b, d, ...flags)
    }
    cast(id)
    for (let i = 0; i < 60; i++) tick(50)
    assert.ok(hits.length)
    assert.ok(hits.reduce((a, b) => a + b) <= Math.floor(maxima(m).hp * (arts[id].pvpCap || 0.35)))
  }
})

test('Duel invitation, separate hunter loadout and arena speed cap', () => {
  const { g, s, m } = setup({ player: true })
  const guest = g.online.get(m.id)
  const duel = (who, action, data = {}) => {
    g.now += 1500
    g.handle(who, { op: 'duel', id: who.lobby?.id, action, ...data })
  }
  duel(s, 'create', { mode: 'solo' })
  duel(s, 'invite', { target: m.id })
  duel(guest, 'accept')
  duel(s, 'start')
  const { arena, players, start } = s.match
  const fighter = players.get(s).fighter
  const before = travelSpeed(fighter.p, false, false, start)
  arena.now = start
  arena.handle(fighter, { op: 'art', art: 'F02' })
  arena.tick(0.05, start + 100)
  assert.equal(travelSpeed(fighter.p, false, false, arena.now), before * 1.22)
  assert.equal(fighter.p.bag.huntingCord, 9)
  assert.equal(s.p.bag.huntingCord, 10)
  assert.ok(!s.p.windUntil)
})

test('A stalled tick never fires multiple arrows together', () => {
  const { g, p, tick, cast } = setup()
  cast('F10')
  tick(1800)
  assert.equal(p.bag.arrow, 39)
  assert.equal(g.projectiles.pending.length, 1)
  tick(500)
  assert.equal(p.bag.arrow, 38)
})

test('F17 smoke makes a normally successful ranged attack miss, F25 speeds up normal attacks', () => {
  for (const smoke of [true, false]) {
    const { p, g, s, m, send, tick } = setup()
    const delay = armament(p, g.now).delay
    p.falconUntil = g.now + 10000
    if (smoke) p.smokeUntil = g.now + 6000
    g.attackRoll = () => 0.65
    send('act', { key: 1, id: m.id })
    assert.equal(s.next - g.now, Math.round(delay / 1.3))
    tick(1400)
    assert.equal(m.hp === m.max, smoke)
  }
})

test('F07 poison breaks an active cloak on its next pulse and a later login cannot replay it', () => {
  const { g, p, m, cast, tick } = setup({ player: true })
  cast('F07')
  tick(550)
  tick(arrowTravel)
  m.cloakUntil = g.now + 10000
  tick(1000)
  assert.ok(!m.cloakUntil)
  g.leave(g.online.get(p.id))
  const hp = m.hp
  tick(1000)
  assert.equal(m.hp, hp)
  const back = g.login('a', () => true)
  assert.ok(back.p.cooldowns.F07 > g.now)
  assert.equal(back.p.arts.filter(id => id.startsWith('F')).length, 25)
})
