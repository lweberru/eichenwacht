import { finishFlights } from './flights.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { techniques, thresholdWear, contact, techniqueRange, weaponReach } from '../client/combat.js'
import { armament, slots } from '../client/equipment.js'
import { weapons, catalog } from '../client/progression.js'
import { markets, spells, dist, travelSpeed } from '../client/world.js'
import { river, swimming } from '../client/land.js'
import { shortcut } from '../client/shortcuts.js'

function encounter(mode = 'blade', db = { spawns: [] }) {
  const g = new Game(db),
    messages = []
  // Keep the 33 m range trials in daylight, independent of the host clock.
  g.now += 720000 - g.now % 1440000
  g.attackRoll = () => 0
  if (!g.db.players.Held) g.create('Held', 'Elin')
  const s = g.login('Held', (m) => messages.push(m)),
    p = s.p
  Object.assign(p, { x: 70, z: -100, a: 0 })
  function command(op, body = {}) {
    g.now += 20000
    const launch = g.now
    g.handle(s, { op, ...body })
    finishFlights(g)
    return launch
  }
  function equip(mode) {
    if (weapons[mode].item) p.bag[weapons[mode].item] = 1
    command('weapon', { item: mode })
    assert.equal(p.weapon, mode)
  }
  equip(mode)
  p.skills[mode] = 50
  function spawn(x, z, props = {}) {
    const mob = {
      x: p.x + x,
      z: p.z + z,
      id: 'mob' + g.mobs.length,
      type: 'wolf',
      hp: 1000,
      max: 1000,
      ...props,
    }
    g.mobs.push(mob)
    return mob
  }
  const hit = (m, special) => command('act', { key: 1, id: m?.id, special, heading: 0 })
  return { g, p, s, messages, command, equip, spawn, hit }
}

test('PvP bow and crossbow shots slow the shooter temporarily. Movement before firing reduces damage only in duels', () => {
  for (const mode of ['archery', 'crossbow']) {
    const shoot = (age, duel = true) => {
      const { g, s, p, spawn } = encounter(mode)
      const target = duel ? g.create('other', 'Lina') : spawn(0, 5)
      if (duel) {
        g.login('other', () => {})
        Object.assign(target, { x: p.x, z: p.z + 5 })
      }
      const initial = target.hp,
        speed = travelSpeed(p, false, true, g.now)
      s.movedAt = g.now - age
      g.handle(s, { op: 'act', key: 1, id: target.id })
      assert.equal(target.hp, initial)
      const pace = travelSpeed(p, false, true, g.now)
      if (duel) {
        assert.ok(pace > 0 && pace < speed)
        assert.equal(travelSpeed(p, false, true, p.aimUntil), speed)
      } else assert.equal(pace, speed)
      finishFlights(g)
      assert.ok(target.hp < initial)
      return initial - target.hp
    }
    assert.ok(shoot(250) > shoot(249))
    assert.equal(shoot(250, false), shoot(0, false))
  }
})

test('All eight basic attacks work without arrows or herbs. Only the matching bar changes.', () => {
  assert.equal(Object.keys(weapons).length, 8)
  assert.equal(Object.values(techniques).flat().length, 24)
  for (const mode in weapons) {
    const { p, spawn, hit } = encounter(mode)
    delete p.bag.herb
    const bag = structuredClone(p.bag),
      target = spawn(0, 2)
    const damage = armament(p).damage
    hit(target)
    assert.equal(target.hp, 1000 - damage)
    assert.deepEqual(p.bag, bag)
    assert.ok(!p.wear)
    const stamina = { magic: 0, blade: 4.5, fencing: 3, wrestle: 3 }
    assert.equal(p.sp, 100 - (stamina[mode] ?? 5))
    assert.equal(p.mp, mode === 'magic' ? 120 : 125)
  }
})
test('Adlerauge reaches 33 metres. Outside its range or with an empty quiver no cost or timer is applied.', () => {
  const { p, spawn, hit, g, messages } = encounter('archery')
  const m = spawn(0, 33.01)
  p.bag.arrow = 1
  hit(m, 0)
  assert.equal(p.bag.arrow, 1)
  assert.equal(p.sp, 100)
  m.z -= 0.01
  const base = armament(p).damage
  g.attackRoll = () => 0.91
  hit(m, 0)
  assert.equal(m.hp, 1000 - Math.round(base * 3.95))
  assert.ok(!p.bag.arrow)
  const last = structuredClone([p.sp, p.cooldowns, m.hp])
  hit(m, 0)
  assert.deepEqual([p.sp, p.cooldowns, m.hp], last)
  assert.equal(messages.filter((o) => o.fx === 'arrow').length, 1)
})
test('Salve pays once and damages at most five targets in the forward fan, including its selected target', () => {
  const { p, spawn, hit, messages } = encounter('archery')
  const row = [-3, -2, -1, 0, 1, 2, 3].map((x) => spawn(x, 7))
  const behind = spawn(0, -2),
    wide = spawn(6, 5),
    far = spawn(0, 23.01)
  p.bag.arrow = 2
  const d = armament(p).damage
  hit(row[3], 2)
  const victims = row.filter((o) => o.hp < 1000)
  assert.equal(victims.length, 5)
  assert.ok(victims.includes(row[3]))
  for (const m of victims) assert.equal(m.hp, 1000 - Math.round(d * 2.05))
  assert.equal(p.bag.arrow, 1)
  for (const m of [behind, wide, far]) assert.equal(m.hp, 1000)
  assert.equal(messages.filter((m) => m.fx === 'arrow').length, 1)
  assert.equal(messages.find((m) => m.fx === 'arrow').motion.hits.length, 4)
})
test('Through shot, detonation, sweep and frost each use different geometry', () => {
  for (const [mode, slot, expected] of [
    ['crossbow', 0, [true, true, false, false]],
    ['crossbow', 2, [true, false, true, false]],
    ['blade', 2, [true, false, false, true]],
    ['magic', 1, [true, false, true, false]],
  ]) {
    const { p, spawn, hit, g } = encounter(mode)
    const mobs = [spawn(0, 3), spawn(0, 10), spawn(4, 4), spawn(0, -3)]
    p.bag.arrow = 1
    hit(mobs[0], slot)
    assert.deepEqual(
      mobs.map((m) => m.hp < 1000),
      expected,
      mode + ' ' + slot,
    )
    if (mode === 'magic')
      assert.deepEqual(
        mobs.map((m) => m.slow > g.now),
        expected,
      )
  }
})
test('Spherical attacks exclude players and protected bosses, respect the 6.5 m radius and cannot hit twice', () => {
  const { g, p, spawn, hit } = encounter('magic')
  const front = spawn(0, 1),
    back = spawn(0, -6.5),
    outside = spawn(0, -6.51)
  const boss = spawn(1, 1, { elite: 'boss', base: { x: p.x + 50, z: p.z } })
  g.create('guest', 'Nero')
  const q = g.login('guest', () => {}).p
  Object.assign(q, { x: p.x + 1, z: p.z })
  const d = Math.round(armament(p).damage * 2.85)
  hit(front, 2)
  assert.deepEqual(
    [front.hp, back.hp, outside.hp, boss.hp, q.hp],
    [1000 - d, 1000 - Math.floor(d * 0.75), 1000, 1000, 100],
  )
  assert.equal(p.bag.herb, 1)
  assert.equal(p.mp, 105)
})
test('Both shortcuts and the book require a staff. Standard bolts are still possible after using the last herb.', () => {
  const { p, command, spawn, equip, hit } = encounter()
  const target = spawn(0, 1)
  command('act', { key: 2, id: target.id })
  p.bag.emberSalt = 2
  command('cast', { spell: 'fire', id: target.id })
  assert.equal(p.mp, 125)
  assert.equal(p.bag.emberSalt, 2)
  assert.equal(target.hp, 1000)
  assert.equal(shortcut(p, 'magic').switchTo, 'magic')
  equip('magic')
  command('cast', { spell: 'fire', id: target.id })
  assert.equal(p.bag.emberSalt, 1)
  assert.ok(target.hp < 1000)
  p.bag.herb = 1
  hit(target, 0)
  assert.ok(!p.bag.herb)
  const mp = p.mp,
    life = target.hp
  hit(target, 0)
  assert.equal(p.mp, mp)
  assert.equal(target.hp, life)
  hit(target)
  assert.equal(p.mp, mp - 5)
  assert.ok(target.hp < life)
})
test('Blades keep their wear across switches and reloads. A smith at a stall charges for actual wear.', () => {
  const { g, p, spawn, equip, hit } = encounter()
  p.bag.sword = 2
  p.equipment.melee = 'sword'
  p.wear = { sword: thresholdWear - 1 }
  const m = spawn(0, 1)
  hit(m, 0)
  assert.equal(p.wear.sword, thresholdWear)
  equip('magic')
  equip('blade')
  const hp = m.hp
  hit(m, 0)
  assert.equal(m.hp, hp)
  hit(m)
  assert.ok(m.hp < hp)
  const saved = encounter('blade', structuredClone(g.db))
  const q = saved.p
  assert.equal(q.wear.sword, 60)
  saved.command('mend', { item: 'sword' })
  assert.equal(q.bag.gold, 10)
  const { x, z } = markets[0]
  Object.assign(q, { x, z })
  q.bag.gold = 9
  saved.command('mend', { item: 'sword' })
  assert.equal(q.wear.sword, 60)
  q.bag.gold = 10
  saved.command('mend', { item: 'sword' })
  assert.ok(!q.bag.gold)
  assert.ok(!q.wear.sword)
  saved.hit(saved.spawn(0, 1), 0)
  assert.equal(q.wear.sword, 1)
  q.bag.gold = 5
  saved.command('mend', { item: 'sword' })
  assert.equal(q.bag.gold, 4)
})
test('Specials outperform basic DPS at maximum speed in their intended single or area role', () => {
  for (const [mode, moves] of Object.entries(techniques)) {
    const { p, g, s, spawn, hit } = encounter(mode)
    for (const k in catalog) p.skills[k] = 100
    Object.assign(p.stats, { str: 100, dex: 100, int: 100 })
    if (slots[mode]) {
      p.bag[slots[mode][4]] = 1
      p.equipment[weapons[mode].group] = slots[mode][4]
    }
    p.bag.herb = p.bag.arrow = 4
    const base = armament(p)
    for (const [slot, t] of moves.entries()) {
      const m = spawn(0, 1, { hp: 5000, max: 5000 })
      // A staff burst trades single-target damage for splash and control.
      const other = t.splash ? spawn(0.5, 1, { hp: 5000, max: 5000 }) : null
      const launch = hit(m, slot)
      const spent = s.next - launch
      const splash = other ? 5000 - other.hp : 0
      if (other) assert.equal(splash, Math.floor((5000 - m.hp) * t.splash))
      assert.ok(t.ms >= 1000 && spent >= contact({ slot, ms: t.ms, weapon: mode }), t.name)
      assert.ok((5000 - m.hp + splash) / spent > base.damage / base.delay, t.name)
    }
  }
})

test('Ice blossom freezes water at the impact point only after paying for a landed hit', () => {
  const { p, g, spawn, hit } = encounter('magic')
  Object.assign(p, { x: river(-9) - 3.5, z: -9 })
  const mob = spawn(3.5, 0)
  assert.ok(swimming(mob))
  g.attackRoll = () => 0.999
  hit(mob, 1)
  assert.equal(g.elements.ice.length, 0)
  assert.ok(!mob.slow)
  g.attackRoll = () => 0
  hit(mob, 1)
  assert.equal(g.elements.ice.length, 1)
  assert.ok(!swimming(mob, g.elements.ice))
  assert.equal(g.elements.ice[0].until, g.now + 60000)
  assert.ok(mob.slow > g.now)
  assert.ok(!p.bag.herb)
})

test('Execution, life steal and armor break have different uses and cannot earn benefits on a miss', () => {
  const { g, p, spawn, equip, hit } = encounter('axe')
  p.hp = 35
  const m = spawn(0, 1)
  hit(m, 1)
  assert.ok(p.hp > 35 && p.hp <= 53)
  m.hp = 300
  const base = armament(p).damage
  hit(m, 2)
  assert.equal(m.hp, 300 - Math.round(base * 2.8 * 1.5))
  equip('mace')
  m.hp = 1000
  g.attackRoll = () => 0.999
  hit(m, 0)
  assert.ok(!m.weak)
  g.attackRoll = () => 0
  hit(m, 0)
  assert.equal(m.weak, g.now + 6000)
  const before = m.hp
  const next = armament(p).damage
  g.now += 2000
  const s = g.online.get(p.id)
  g.handle(s, { op: 'act', key: 1, id: m.id })
  assert.equal(before - m.hp, next + 6)
})

test('Staff, bow and crossbow use their full reach, including specials and their actual costs', () => {
  for (const [mode, limits] of Object.entries({
    magic: [20, 26, 21, 6.5],
    archery: [22, 33, 24, 23],
    crossbow: [24, 28, 26, 25],
  })) {
    assert.equal(weaponReach[mode], Math.max(...limits))
    for (const [i, d] of limits.entries()) {
      const special = i === 0 ? undefined : i - 1
      const move = techniques[mode][special]
      assert.equal(techniqueRange(mode, move), d)
      const { p, spawn, hit } = encounter(mode)
      p.bag.herb = p.bag.arrow = 3
      const victim = spawn(0, d + 0.01)
      const before = structuredClone([p.sp, p.mp, p.bag, p.cooldowns])
      hit(victim, special)
      assert.deepEqual([p.sp, p.mp, p.bag, p.cooldowns], before)
      assert.equal(victim.hp, victim.max)
      victim.z = p.z + d
      hit(victim, special)
      assert.ok(victim.hp < victim.max, mode + ' ' + d + ' m')
      assert.equal(mode === 'magic' ? p.mp : p.sp, (mode === 'magic' ? 125 : 100) - (move?.sp || 5))
      assert.equal(p.bag.arrow, mode !== 'magic' && move ? 2 : 3)
      assert.equal(p.bag.herb, mode === 'magic' && move ? 2 : 3)
    }
  }
})

test('Alle Offensivzauber respektieren die exakte Reichweite. Nur Flächen mit ungültiger Gegnerauswahl weichen aus.', () => {
  const ranges = {
    fire: 18,
    ice: 20,
    bolt: 16,
    burst: 17,
    drain: 18,
    chain: 20,
    blizzard: 20,
    meteor: 21,
    arcspark:16, sting:16, ray:18, splinter:18, bloodmark:18, bloodreap:17,
    firewall: 18,
    frostfield: 19,
    vortex: 18,
    trap: 17,
    hail: 20,
    meteors: 21,
  }
  assert.deepEqual(
    Object.keys(spells)
      .filter((k) => spells[k].range)
      .sort(),
    Object.keys(ranges).sort(),
  )
  for (const [key, d] of Object.entries(ranges)) {
    const spell = spells[key]
    assert.equal(spell.range, d)
    for (const extra of [0.01, 0]) {
      const { g, p, spawn, command, messages } = encounter('magic')
      const m = spawn(0, d + extra)
      p.skills.magic = 100
      p.book = [key]
      Object.assign(p.bag, spell.cost)
      const before = structuredClone([p.mp, p.bag, p.cooldowns])
      const target = spell.power || key === 'bloodmark' ? { id: m.id } : { point: { x: m.x, z: m.z } }
      command('cast', { spell: key, ...target })
      if (extra) {
        assert.equal(g.fields.active.length, 0)
        assert.equal(m.hp, m.max)
        if (['burst', 'blizzard', 'meteor'].includes(key)) {
          assert.equal(p.mp, 125 - spell.mana, key)
          assert.equal(messages.find(o => o.areaAim)?.log, 'Außer Reichweite · Fläche vor dir')
          assert.equal(messages.find(o => o.fx === key)?.z, p.z + 3.8)
        } else assert.deepEqual([p.mp, p.bag, p.cooldowns], before, key)
        continue
      }
      assert.equal(p.mp, 125 - spell.mana, key)
      if (spell.power) assert.ok(m.hp < m.max, key)
      else if (key === 'bloodmark') assert.equal(p.bloodMark.target, m.id)
      else assert.equal(dist(p, g.fields.active[0].area), d, key)
    }
  }
})

test('A wolf can answer a distant hit without detecting passers-by or tracking invisible archers', () => {
  const { g, p, spawn, hit } = encounter('archery')
  g.create('guest', 'Nero')
  const passer = g.login('guest', () => {}).p
  Object.assign(passer, { x: p.x, z: p.z + 12 })
  const m = spawn(0, 33, { type: 'wolf', level: 2, a: 0, base: { x: p.x, z: p.z + 33 } })
  const step = () => g.tick(0.05, g.now + 50)
  g.events.data.enabled = false
  m.goal = { ...m.base }
  m.roamUntil = g.now + 60000
  step()
  assert.ok(!m.target)
  p.bag.arrow = 1
  hit(m, 0)
  step()
  assert.equal(m.target, p.id)
  assert.ok(dist(p, m) < 33)
  p.invisibleUntil = g.now + 10000
  step()
  assert.ok(!m.target)
})

test('A ridge still blocks aimed fire at the longer distances', () => {
  const { p, spawn, hit } = encounter('crossbow')
  Object.assign(p, { x: 100, z: -60 })
  const m = spawn(0, 19)
  hit(m)
  assert.equal(m.hp, m.max)
  assert.equal(p.sp, 100)
})

test('Long shots still respect team and town protection and need an explicit PvP target', () => {
  const { g, p, hit } = encounter('archery')
  g.rules.pvp = true
  g.create('guest', 'Nero')
  const q = g.login('guest', () => {}).p
  // The east edge of the ruin at (-2, -48) blocks x=0. Keep the 33 m range.
  const x = 1.5
  p.bag.arrow = 3
  Object.assign(p, { x, z: -25 })
  Object.assign(q, { x, z: 8 })
  hit(q, 0)
  assert.equal(q.hp, 100)
  Object.assign(q, { x, z: -58 })
  p.team = q.team = 'together'
  hit(q, 0)
  assert.equal(q.hp, 100)
  assert.equal(p.bag.arrow, 3)
  delete p.team
  delete q.team
  Object.assign(p, { x, z: -58 })
  Object.assign(q, { x, z: -25 })
  hit(undefined, 0)
  assert.equal(q.hp, 100)
  hit(q, 0)
  assert.ok(q.hp < 100)
  assert.equal(p.bag.arrow, 1)
})

test('A lethal arrow only kills, rewards and displays damage when it arrives in the simulation', () => {
  const { g, s, p, spawn, messages } = encounter('archery')
  Object.assign(p, { x: 95, z: -227 })
  const base = { x: 95, z: -215 }
  const m = spawn(0, 12, { hp: 1, base, goal: base, roamUntil: g.now + 20000, seconds: 30 })
  const gold = p.bag.gold
  const launch = g.now
  g.handle(s, { op: 'act', key: 1, id: m.id })
  const shot = messages.find((o) => o.fx === 'arrow')
  assert.ok(shot.flight > 290)
  assert.equal(shot.value, undefined)
  assert.equal(p.sp, 95)
  g.tick(0.05, launch + shot.flight - 1)
  assert.equal(m.hp, 1)
  assert.ok(!m.target)
  assert.equal(p.bag.gold, gold)
  assert.ok(!messages.some((o) => o.fx === 'impact' || o.log?.includes('besiegt')))
  g.tick(0.001, launch + shot.flight)
  assert.ok(m.hp <= 0)
  assert.ok(p.bag.gold > gold)
  assert.equal(m.returnAt, g.now + 30000)
  g.tick(0.05, g.now + 50)
  assert.equal(messages.filter((o) => o.fx === 'impact').length, 1)
  assert.equal(messages.filter((o) => o.log?.includes('besiegt')).length, 1)
})

test('A shot fired between simulation ticks gets its entire flight time', () => {
  const { g, s, spawn, messages } = encounter('archery')
  const target = spawn(0, 7)
  const sent = g.now + 45
  g.projectiles.clock = () => sent
  g.handle(s, { op: 'act', key: 1, id: target.id })
  const shot = messages.find((o) => o.fx === 'arrow')
  g.now = sent + shot.flight - 1
  g.projectiles.tick()
  assert.equal(target.hp, 1000)
  g.now++
  g.projectiles.tick()
  assert.ok(target.hp < 1000)
})

test('Staff, crossbow, special shots and spells wait for their own animation and hit the moving target once', () => {
  for (const [mode, special, spell, expected] of [
    ['archery', 0, null, 1254],
    ['archery', 1, null, 866],
    ['crossbow', 1, null, 1079],
    ['magic', undefined, null, 390],
    ['magic', 1, null, 907],
    ['magic', undefined, 'fire', 410],
  ]) {
    const { g, s, p, spawn, messages } = encounter(mode)
    const m = spawn(0, 8)
    p.bag.arrow = 1
    if (spell) {
      p.book = [spell]
      Object.assign(p.bag, spells[spell].cost)
      g.handle(s, { op: 'cast', spell, id: m.id })
    } else g.handle(s, { op: 'act', key: 1, id: m.id, special })
    const shot = messages.find((o) => o.flight)
    assert.equal(shot?.flight, expected, mode + ' ' + special)
    assert.equal(shot.value, undefined)
    assert.ok(!p.bag.arrow || mode === 'magic')
    g.now += shot.flight - 1
    g.projectiles.tick()
    assert.equal(m.hp, 1000)
    assert.ok(!m.target && !m.slow && !m.weak)
    m.x++
    p.weapon = 'blade'
    // Exercise a hit on a moving target. A zero roll now wins the dodge check.
    g.attackRoll = () => 0.5
    g.now++
    g.projectiles.tick()
    assert.equal(m.target, p.id)
    assert.ok(m.hp < 1000)
    if (special === 1) assert.ok(m.slow > g.now || m.weak > g.now)
    const impacts = messages.filter((o) => o.fx === 'impact')
    assert.equal(impacts.length, 1)
    assert.equal(impacts[0].x, m.x)
    assert.equal(impacts[0].value, 1000 - m.hp)
  }
})
test('Through shot reaches the close enemy first, chain lightning starts a second flight on contact', () => {
  for (const chain of [false, true]) {
    const { g, p, s, spawn, messages } = encounter(chain ? 'magic' : 'crossbow')
    const near = spawn(0, 6),
      far = spawn(0, 11)
    if (chain) {
      p.book = ['chain']
      Object.assign(p.bag, spells.chain.cost)
      g.handle(s, { op: 'cast', spell: 'chain', id: near.id })
    } else {
      p.bag.arrow = 1
      g.handle(s, { op: 'act', key: 1, id: far.id, special: 0 })
    }
    const start = g.now
    const shot = messages.find((o) => o.flight)
    assert.equal(near.hp, 1000)
    assert.equal(far.hp, 1000)
    g.now += chain ? 160 : shot.flight - 1
    g.projectiles.tick()
    assert.ok(near.hp < 1000)
    assert.equal(far.hp, 1000)
    if (chain) {
      assert.equal(messages.find((o) => o.fx === 'jump').flight, 160)
      g.now = start + 319
      g.projectiles.tick()
      assert.equal(far.hp, 1000)
    }
    g.now++
    g.projectiles.tick()
    assert.ok(far.hp < 1000)
    assert.equal(messages.filter((o) => o.fx === 'impact').length, 2)
  }
})
test('A missile cannot hit a replacement, survive a logout or harm someone who joined the team', () => {
  for (const reason of ['replacement', 'logout', 'dead', 'friend', 'miss']) {
    const { g, p, s, spawn, messages } = encounter('archery')
    const team = reason === 'friend'
    const m = team ? g.create('target', 'Tara') : spawn(0, 8)
    if (team) {
      g.rules.pvp = true
      g.login('target', () => {})
      Object.assign(m, { x: p.x, z: p.z + 8 })
    }
    const hp = m.hp
    if (reason === 'miss') g.attackRoll = () => 1
    g.handle(s, { op: 'act', key: 1, id: m.id })
    assert.ok(
      messages.some((o) => o.flight),
      reason,
    )
    assert.ok(!messages.some((o) => o.fx === 'impact' || o.log === 'Verfehlt.'))
    if (team) p.team = m.team = 'allies'
    if (reason === 'replacement') g.mobs = [{ ...m }]
    if (reason === 'dead') p.hp = 0
    if (reason === 'logout') g.leave(s)
    finishFlights(g)
    assert.equal(m.hp, hp)
    if (reason === 'replacement') assert.equal(g.mobs[0].hp, hp)
    const impacts = messages.filter((o) => o.fx === 'impact')
    if (reason === 'miss') assert.equal(impacts[0].value, 0)
    else assert.equal(impacts.length, 0)
  }
})
