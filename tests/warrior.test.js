import { teacherFor } from '../client/academy.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { arts } from '../client/martial.js'
import { armament, gear, prepare } from '../client/equipment.js'
import { weapons, maxima } from '../client/progression.js'
import { travelSpeed } from '../client/world.js'
import { thresholdWear } from '../client/combat.js'

const ids = Object.keys(arts).filter(id => id.startsWith('N'))
function setup({ learn = true, distance = 2, shield = false, elite, player = false } = {}) {
  const g = new Game({ spawns: [] }, { martial: true, trialKit: true })
  g.now += 720000 - g.now % 1440000
  g.attackRoll = () => 0
  g.damageRoll = () => 0.5
  g.critRoll = () => 1
  const p = g.create('a', 'Alva')
  // These combat fixtures intentionally exercise ordinary inventory deductions.
  p.artSupplies = {}
  const { x, z } = teacherFor('melee')
  Object.assign(p, { x, z })
  const s = g.login('a', () => true)
  const send = (op, data) => g.handle(s, { op, ...data })
  if (learn) for (const art of ids) send('learnArt', { art })
  if (shield) assert.ok(prepare(p, gear.shield))
  Object.assign(p, { x: 60, z: 60 })
  const other = (name = 'Bero', z = 62) => {
    const q = g.create(name, name)
    const session = g.login(name, () => true)
    Object.assign(q, { x: 60, z })
    return session
  }
  const add = (gap = distance) => {
    const pos = { x: 60, z: 60 + gap }
    const m = { id: 'bear' + g.mobs.length, type: 'bear', a: 0, ...pos, base: pos, hp: 1000, max: 1000,
      elite, windupUntil: g.now + 60000, attackAt: g.now + 60000 }
    g.mobs.push(m)
    return m
  }
  const m = player ? other('Bero', 60 + distance).p : add()
  const cast = (art, target = m) => send('art', { id: target?.id, art })
  const tick = ms => g.tick(Math.min(ms / 1000, 0.05), g.now + ms)
  const normal = armament(p).damage * 750 / weapons.blade.delay
  return { g, p, s, m, send, cast, tick, add, other, normal }
}

test('Two starters, thirteen lessons, ten distinct manuals and no double spending', () => {
  const { g, p, send } = setup({ learn: false })
  assert.equal(ids.length, 25)
  assert.deepEqual(p.arts, ['N01', 'N02', 'F01', 'F02'])
  Object.assign(p, { x: teacherFor('melee').x, z: teacherFor('melee').z })
  const keys = ids.map(id => Object.keys(arts[id].learn)[0])
  assert.equal(keys.filter(k => k === 'gold').length, 13)
  assert.equal(new Set(keys.filter(k => k?.startsWith('manual'))).size, 10)
  p.skills.blade = 64
  send('learnArt', { art: 'N25' })
  assert.equal(p.bag.manualN25, 1)
  p.skills.blade = 65
  for (const art of [...ids, ...ids]) send('learnArt', { art })
  assert.deepEqual(p.arts.filter(id => id.startsWith('N')), ids)
  assert.equal(p.bag.gold, 648)
  assert.equal(p.bag.manualN25, undefined)
  const restored = new Game(JSON.parse(JSON.stringify(g.db)), { martial: true })
  assert.deepEqual(restored.login('a', () => true).p.arts.filter(id => id.startsWith('N')), ids)
})

for (const id of ids) test(id + ' · cost, deadline, repeated input and missing resources', () => {
  const a = arts[id]
  const { g, p, s, m, other, cast, tick } = setup({ distance: id === 'N03' || id === 'N17' ? 8 : 2 })
  let target = m
  if (a.target === 'ally') {
    target = other('Dora', 66).p
    target.team = p.team = 'team'
  }
  if (id === 'N04') p.sp = 30
  if (id === 'N09') p.slow = g.now + 3000
  const first = Object.keys(a.cost)[0]
  delete p.bag[first]
  cast(id, target)
  assert.equal(s.art, undefined)
  assert.equal(p.cooldowns?.[id], undefined)
  p.bag[first] = 10
  const before = { ...p.bag }
  const start = g.now
  cast(id, target)
  cast(id, target)
  assert.equal(s.next - start, a.windup + (a.travel || 0) + (a.hits ? a.interval * (a.hits - 1) : 0) + a.recovery)
  if (a.windup) tick(a.windup)
  if (a.travel) tick(a.travel)
  for (let i = 1; i < a.hits; i++) tick(a.interval)
  assert.equal(s.art, undefined)
  assert.equal(p.cooldowns[id], start + a.windup + a.cooldown * 1000)
  for (const [k, n] of Object.entries(a.cost)) assert.equal(p.bag[k], before[k] - n)
  assert.equal(p.wear?.starter || 0, 0)
  if (a.factor) assert.ok(m.hp < m.max)
  assert.ok((p.practice?.tactics || 0) <= 1.15)
})

test('N01 · Six pulses, no critical bleed, no duplicate training, per-attacker refresh', () => {
  const { g, p, m, normal, cast, tick } = setup()
  g.critRoll = () => 0
  cast('N01')
  tick(250)
  const hp = m.hp
  assert.equal(1000 - hp, Math.round(normal * 1.2 * 1.6))
  tick(999)
  assert.equal(m.hp, hp)
  tick(5001)
  assert.equal(hp - m.hp, Math.round(normal * 0.9))
  assert.equal(p.practice.tactics, 1.15)
  assert.equal(g.war.get('N01', m), undefined)
  cast('N01')
  tick(1000)
  cast('N01')
  tick(250)
  assert.ok(g.war.get('N01', m))
  g.leave(g.online.get(p.id), true)
  assert.equal(g.war.get('N01', m), undefined)
})

test('N02, N18 and N25 · working shields, unarmed defence, movement and PvP limits', () => {
  for (const shield of [true, false]) {
    const { p, g, tick, cast, send, m } = setup({ shield })
    p.wear = { starter: thresholdWear }
    cast('N02')
    assert.equal(g.war.mitigation(p, 1, false), shield ? 0.65 : 0.7)
    tick(500)
    const speed = travelSpeed(p, false, false, g.now)
    cast('N18')
    assert.equal(g.war.mitigation(p, 1, false), 0.30)
    assert.equal(g.war.mitigation(p, 1, true), 0.55)
    assert.equal(travelSpeed(p, false, false, g.now), speed * 0.4)
    tick(500)
    send('act', { key: 1, id: m.id })
    assert.equal(m.hp, 1000)
    tick(5500)
    cast('N25')
    tick(600)
    assert.equal(g.war.power(p, false), 1.30)
    assert.equal(travelSpeed(p, false, false, g.now), speed * 1.20)
    assert.equal(p.cooldowns.master, p.cooldowns.N25)
    g.leave(g.online.get(p.id), true)
    assert.equal(p.avatarUntil, undefined)
  }
})

test('N04 · interrupt by moving, grant stamina only at completion', () => {
  const { g, p, cast, tick, send } = setup()
  p.sp = 30
  cast('N04')
  send('move', { dx: 1, dz: 0 })
  send('move', { dx: 0, dz: 0 })
  assert.equal(p.bag.powerBalm, 10)
  tick(400)
  cast('N04')
  tick(1999)
  const before = p.sp
  tick(1)
  assert.ok(Math.abs(p.sp - before - 0.3 * maxima(p).sp) < 0.1)
  assert.ok(p.cooldowns.N04 > g.now)
})

test('N05 and N11 · defence and healing penalties expire at six seconds', () => {
  const { g, cast, tick, m } = setup()
  cast('N05')
  tick(250)
  assert.equal(g.mobDamage(m, 100), 125)
  tick(500)
  cast('N11')
  tick(250)
  assert.equal(g.healing(m, 100), 60)
  tick(6000)
  assert.equal(g.mobDamage(m, 100), 100)
  assert.equal(g.healing(m, 100), 100)
})

test('N06 and N16 · separate contacts, movement, target budget, single training', () => {
  const { g, s, p, m, cast, tick, add, send, normal } = setup()
  cast('N06')
  tick(250)
  assert.equal(m.hp, 1000 - Math.round(normal * 1.25))
  m.z = 72
  tick(400)
  assert.equal(s.art, undefined)
  assert.equal(p.practice.tactics, 1.15)
  tick(400)
  for (let i = 0; i < 7; i++) add(1 + i * 0.15)
  cast('N16')
  send('move', { dx: 0, dz: 1 })
  tick(500)
  assert.ok(p.z > 60)
  send('move', { dx: 0, dz: 0 })
  g.mobs[1].z = 72
  tick(2500)
  assert.equal(g.mobs.filter(o => o.hp < o.max).length, 7)
  assert.equal(g.mobs[7].hp, 1000)
  assert.equal(g.mobs[2].hp, 1000 - 6 * Math.round(normal * 0.6))
  assert.equal(p.practice.tactics, 2.3)
})

test('N07 and N17 · wall stops, scaled displacement, PvP diminishing returns across casters', () => {
  for (const [elite, expected] of [[undefined, 4], ['champion', 2], ['boss', 0]]) {
    const { m, cast, tick, normal } = setup({ elite, shield: true })
    cast('N07')
    tick(250)
    assert.equal(m.hp, 1000 - Math.round(normal * 1.1 * 1.25))
    assert.equal(m.z, 62 + expected)
  }
  const { g, p, m, cast, tick, other } = setup({ distance: 5, player: true })
  cast('N17')
  tick(650)
  assert.equal(m.z, 61.65)
  const second = other('Dora', 60)
  g.handle(second, { op: 'art', art: 'N07', id: m.id }) // not learned
  assert.equal(second.art, undefined)
  second.p.arts.push('N07')
  g.handle(second, { op: 'art', art: 'N07', id: m.id })
  tick(250)
  assert.equal(m.z, 62.9)
  assert.equal(m.forceImmune - g.now, 8000)
  p.z = 61
  tick(500)
  cast('N07')
  tick(250)
  assert.equal(m.z, 62.9)
  const wall = setup({ distance: 8 })
  wall.g.db.homes.push({ x: 60, z: 64, r: 0.6 })
  wall.cast('N17')
  wall.tick(650)
  assert.equal(wall.m.z, 68) // no hook through a building
  const push = setup({ shield: true })
  push.g.db.homes.push({ x: 60, z: 64, r: 0.6 })
  push.cast('N07')
  push.tick(250)
  assert.ok(push.m.z > 62 && push.m.z < 63.1)
})

test('N08 · real team only, one transfer even with mutual guards, range checked for every hit', () => {
  const { g, p, m, other, cast } = setup({ shield: true })
  const ally = other()
  cast('N08', ally.p)
  assert.equal(p.bag.leatherWrap, 10)
  p.team = ally.p.team = 'a'
  cast('N08', ally.p)
  ally.p.arts.push('N08')
  g.handle(ally, { op: 'art', art: 'N08', id: p.id })
  g.hurt(ally.p, 50, m)
  assert.equal(ally.p.hp, 70)
  assert.equal(p.hp, 80)
  ally.p.z = 69
  g.hurt(ally.p, 20, m)
  assert.equal(ally.p.hp, 50)
  assert.equal(p.hp, 80)
})

test('N09, N10, N22 · escape, willpower, lockout, immunity and boss exceptions', () => {
  const { p, g, cast, tick, send, m } = setup({ player: true })
  p.slow = p.rootUntil = g.now + 8000
  cast('N09')
  assert.equal(p.slow, undefined)
  assert.equal(p.rootUntil, undefined)
  assert.equal(p.rootImmune, g.now + 3000)
  tick(450)
  cast('N10')
  assert.equal(m.stunnedUntil, g.now + 1600)
  const q = g.online.get(m.id)
  g.handle(q, { op: 'act', key: 1, id: p.id })
  assert.equal(p.hp, 100)
  g.handle(q, { op: 'will' })
  assert.equal(m.stunnedUntil, undefined)
  assert.equal(m.cooldowns.will, g.now + 90000)
  assert.equal(m.willUntil, g.now + 2000)
  assert.equal(g.war.stun('N22', p, m, 2000), false)
  tick(3000)
  assert.equal(g.war.stun('N22', p, m, 2000), false)
  tick(6600)
  assert.ok(g.war.stun('N22', p, m, 2000))
  assert.equal(m.stunnedUntil, g.now + 1200)
  send('will')
  assert.equal(p.cooldowns.will, g.now + 90000)
  for (const elite of ['champion', 'boss']) {
    const f = setup({ elite })
    f.cast('N22')
    assert.ok(f.m.hp < 1000)
    assert.equal(f.m.stunnedUntil, elite === 'boss' ? undefined : f.g.now + 1000)
  }
})

test('N12 · no critical, life cost ignores shields and cancels below threshold even after wind-up', () => {
  const { g, p, m, s, normal, cast, tick } = setup()
  p.hp = 25
  cast('N12')
  assert.equal(s.art, undefined)
  p.hp = 26
  cast('N12')
  p.hp = 24
  tick(650)
  assert.equal(p.bag.bloodEssence, 10)
  tick(650)
  p.hp = 100
  p.aegis = g.now + 6000
  p.lastHit = g.now
  g.critRoll = () => 0
  cast('N12')
  tick(650)
  assert.equal(p.hp, 88)
  assert.equal(1000 - m.hp, Math.round(normal * 4.8))
})

test('N13 and N24 · only nearby allies benefit. Banner stays where planted and disappears on logout', () => {
  const { g, s, p, cast, other, tick } = setup()
  const ally = other().p, stranger = other('Dora').p
  ally.team = p.team = 'a'
  cast('N13')
  tick(350)
  assert.equal(g.war.power(ally, false), 1.12)
  assert.equal(g.war.power(stranger, false), 1)
  tick(550)
  cast('N24')
  tick(1200)
  assert.ok(g.war.banner(ally))
  assert.equal(g.war.banner(stranger), false)
  p.z = 70
  assert.equal(g.war.banner(p), false)
  assert.equal(g.war.mitigation(ally, 1, false), 0.8)
  ally.sp = stranger.sp = 10
  tick(50)
  assert.ok(ally.sp > stranger.sp)
  assert.equal(g.snapshot(s).artActions.find(a => a.id === 'N24').z, 60)
  g.leave(s, true)
  assert.equal(g.war.banner(ally), false)
})

test('N14 · respects lower PvP dodge chance without moving the player', () => {
  const { g, p, cast, tick } = setup()
  cast('N14')
  g.attackRoll = () => 0.5
  assert.ok(g.war.dodge(p, true, false))
  assert.equal(g.war.dodge(p, true, true), false)
  g.attackRoll = () => 0.38
  assert.equal(g.war.dodge(p, false, false), false)
  assert.ok(g.war.dodge(p, true, true))
  assert.equal(p.z, 60)
  tick(5000)
  assert.equal(g.war.dodge(p, true, false), false)
})

test('N15 · valid team target, blocked path, successful landing and timed shield', () => {
  const { g, p, cast, tick, other } = setup({ shield: true })
  const q = other('Dora', 69).p
  q.team = p.team = 'a'
  g.db.homes.push({ x: 60, z: 64, r: 0.5 })
  cast('N15', q)
  assert.equal(p.bag.powerBalm, 10)
  g.db.homes.pop()
  cast('N15', q)
  tick(400)
  assert.equal(p.z, 67.35)
  assert.equal(g.war.mitigation(q, 1, false), 0.6)
  tick(4000)
  assert.equal(g.war.mitigation(q, 1, false), 1)
})

test('N19 · five ordinary monsters flee, elites are excluded', () => {
  const { g, add, cast, tick, m } = setup()
  for (let i = 0; i < 6; i++) add()
  const boss = add(1)
  boss.elite = 'boss'
  cast('N19')
  tick(350)
  assert.equal(g.mobs.filter(o => g.war.get('N19', o)).length, 5)
  assert.equal(g.war.get('N19', boss), undefined)
  assert.ok(m.z > 62)
})

test('N20 · heal only from actual damage, including overkill and PvP cap', () => {
  for (const player of [true, false]) {
    const { g, m, p, cast, tick } = setup({ player })
    p.hp = 40
    p.lastHit = g.now
    if (!player) m.hp = 5
    const before = m.hp
    cast('N20')
    tick(650)
    assert.equal(p.hp, 40 + Math.min((before - Math.max(0, m.hp)) * 0.4, player ? 10 : 18))
    assert.ok(p.hp > 40)
  }
})

test('N21 · defy death exactly once. N23 · enhanced execution cannot crit', () => {
  const { p, g, cast, m } = setup()
  cast('N21')
  g.hurt(p, 200, m)
  assert.equal(p.hp, 15)
  g.hurt(p, 200, m)
  assert.ok(p.death)
  for (const hp of [250, 249]) {
    const f = setup()
    f.m.hp = hp
    f.g.critRoll = () => 0
    f.cast('N23')
    f.tick(650)
    assert.equal(hp - f.m.hp, Math.round(f.normal * (hp === 250 ? 3 * 1.6 : 5.5)))
  }
})

test('PvP caps cover every hit in an action. Invalid or interrupted attacks cannot replay', () => {
  for (const id of ['N06', 'N12', 'N16', 'N23']) {
    const { g, m, cast, tick } = setup({ player: true })
    g.arena = true
    g.critRoll = () => 0
    cast(id)
    tick(3000)
    assert.ok(m.hp < 100, id)
    assert.ok(100 - m.hp <= (id === 'N12' ? 30 : 35), id)
  }
})

test('A stun interrupts a prepared shot before immediate willpower can release the archer', () => {
  const { g, m, p, tick, cast } = setup({ player: true })
  const q = g.online.get(m.id)
  g.handle(q, { op: 'learnArt', art: 'F12' })
  g.handle(q, { op: 'weapon', item: 'archery' })
  g.handle(q, { op: 'art', art: 'F12', id: p.id })
  assert.equal(q.art.id, 'F12')
  cast('N10')
  g.handle(q, { op: 'will' })
  assert.equal(q.art, undefined)
  assert.equal(q.next, g.now + 2000)
  tick(3000)
  assert.equal(m.bag.masterTip, 10)
  assert.equal(p.hp, 100)
})

test('Unfocused area controls exclude bystanders. Focused players are slowed, never forced to flee', () => {
  const { g, m, p, tick, send, cast } = setup({ player: true })
  send('art', { art: 'N19' })
  assert.equal(g.online.get(p.id).art.id, 'N19')
  tick(350)
  assert.equal(m.slow, undefined)
  assert.ok(p.cooldowns.N19 > g.now)
  tick(36000)
  cast('N19')
  tick(350)
  assert.equal(m.slow, g.now + 2000)
  assert.equal(m.z, 62)
  g.handle(g.online.get(m.id), { op: 'will' })
  assert.equal(m.slow, undefined)
  assert.equal(g.war.get('N19', m), undefined)
})

test('Three bleeding attackers respect the shared PvP budget at each pulse', () => {
  const { p, g, other, m, tick } = setup({ player: true })
  for (const actor of [p, other('Dora').p, other('Fynn').p]) {
    const s = g.online.get(actor.id)
    g.handle(s, { op: 'art', art: 'N01', id: m.id })
  }
  tick(250)
  assert.equal(g.war.list.filter(e => e.id === 'N01' && e.total).length, 3)
  for (let i = 0; i < 6; i++) {
    const hp = m.hp
    tick(1000)
    assert.ok(hp - m.hp <= 5 && m.hp < hp)
  }
})

test('A shield bonus requires the equipped shield for the entire stance', () => {
  const { g, p, cast } = setup({ shield: true })
  cast('N02')
  assert.equal(g.war.mitigation(p, 1, false), 0.65)
  delete p.equipment.shield
  assert.equal(g.war.mitigation(p, 1, false), 0.7)
})

test('Verteidiger verlängern beide Betäubungen, schützen nur in Nahkampfhaltung und respektieren das Schutzlimit', () => {
  for (const [guard, extra] of [[24, 0], [25, 400], [50, 400], [75, 600]]) {
    for (const [id, base] of [['N10', 1600], ['N22', 1200]]) {
      const { g, p, m, cast } = setup({ player: true, shield: true })
      p.skills.blade = 75
      p.mastery = { plan: { guard } }
      assert.equal(g.war.mitigation(p, 1, true), guard >= 50 ? 0.92 : 1)
      assert.equal(g.war.mitigation(p, 0.55, true), 0.55)
      assert.equal(g.war.mitigation(p, 1, false), guard >= 50 ? 0.92 : 1)
      cast(id)
      assert.equal(m.stunnedUntil, g.now + base + extra)
      assert.equal(m.stunImmune, m.stunnedUntil + 8000)
      p.weapon = 'magic'
      assert.equal(g.war.mitigation(p, 1, false), 1)
    }
  }
})
