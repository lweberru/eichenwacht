import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { changedWeapon } from '../server/martial.js'
import { arts } from '../client/martial.js'
import { armament } from '../client/equipment.js'
import { arrowTravel } from '../client/combat.js'
import { weapons, maxima } from '../client/progression.js'

function setup({ hunter = false, gap = hunter ? 8 : 2, player = false } = {}) {
  const g = new Game({ spawns: [] }, { martial: true, trialKit: true })
  g.now += 720000 - g.now % 1440000
  g.attackRoll = g.statusRoll = () => 0
  const login = (name, distance) => {
    const p = g.create(name, name)
    const s = g.login(name, () => true)
    Object.assign(p, { x: 60, z: 60 + distance, arts: Object.keys(arts), artSupplies: {} })
    return s
  }
  const s = login('Alva', 0), { p } = s
  if (hunter) g.handle(s, { op: 'weapon', item: 'archery' })
  const add = (distance = gap) => {
    const base = { x: 60, z: 60 + distance }
    const m = { id: 'm' + g.mobs.length, type: 'bear', a: 0, ...base, base, hp: 1000, max: 1000,
      windupUntil: g.now + 60000, attackAt: g.now + 60000 }
    g.mobs.push(m)
    return m
  }
  const m = player ? login('Bero', gap).p : add()
  const tick = ms => g.tick(Math.min(0.05, ms / 1000), g.now + ms)
  const cast = (art, target = m) => g.handle(s, { op: 'art', art, id: target.id,
    point: arts[art].target === 'ground' ? { x: target.x, z: target.z } : undefined })
  const ready = () => { if (s.next > g.now) tick(s.next - g.now) }
  const combo = id => g.war.comboView(p).find(c => c.id === id)
  const normal = armament(p).damage * (hunter ? 950 : 750) / weapons[p.weapon].delay
  return { g, p, s, m, tick, cast, ready, combo, add, login, normal }
}

test('N07 → N03 after displacement costs 9 SP at 2 m. N03 → N10 only extends ordinary stuns', () => {
  for (const player of [false, true]) {
    const { g, p, m, s, cast, combo, tick, ready } = setup({ player })
    cast('N07')
    tick(250)
    assert.deepEqual(combo('N03'), { id: 'N03', to: m.id, until: g.now + 3000, sp: 9, min: 2 })
    ready()
    m.z = 61.99
    p.sp = 9
    cast('N03')
    assert.ok(!s.art)
    m.z = player ? 63.99 : 62
    p.sp = 8
    cast('N03')
    assert.ok(!s.art)
    p.sp = 9
    cast('N03')
    assert.ok(s.art)
    assert.ok(!combo('N03'))
    tick(100)
    assert.ok(p.sp >= 0 && p.sp < 1)
    tick(300)
    assert.equal(!!combo('N10'), !player)
    ready()
    p.sp = 25
    cast('N10')
    tick(250)
    assert.equal(m.stunnedUntil - g.now, player ? 1200 : 2800)
  }
  const { g, m, cast, tick, combo } = setup()
  m.willUntil = g.now + 2000
  cast('N07')
  tick(250)
  assert.ok(!combo('N03'))
})

test('N01 → N20 and N23 are private, bound to an object and independently spent at start', () => {
  const { g, p, s, m, cast, combo, tick, ready, login, add } = setup()
  const other = login('Bero', 3)
  cast('N01')
  tick(250)
  assert.deepEqual(g.snapshot(s).artCombos, ['N20', 'N23'].map(id => ({ id, to: m.id, until: g.now + 6000 })))
  assert.deepEqual(g.snapshot(other).artCombos, [])
  ready()
  const wrong = add()
  cast('N23', wrong)
  assert.ok(combo('N23'))
  assert.ok(!s.art.combo.N01)
  g.cancelArt(s)
  ready()
  p.hp = 60
  p.lastHit = g.now
  m.hp = 12
  cast('N20')
  assert.ok(!combo('N20'))
  assert.ok(combo('N23'))
  tick(650)
  assert.equal(p.hp, 66)
  assert.ok(!combo('N23'))
})

test('N01 → N23 changes the execute threshold only on the same enemy, including PvP', () => {
  for (const player of [false, true]) {
    const { g, m, cast, tick, ready } = setup({ player })
    cast('N01')
    tick(250)
    ready()
    m.hp = player ? 26 : 290
    cast('N23')
    tick(650)
    assert.ok(g.war.list.some(e => e.id === 'N23' && e.contact?.execute))
  }
})

test('N05 → N12 increases direct damage, while a miss or expired window gives no bonus', () => {
  for (const outcome of ['hit', 'miss', 'late']) {
    const { g, m, cast, combo, tick, ready, normal } = setup()
    if (outcome === 'miss') g.attackRoll = () => 1
    cast('N05')
    tick(250)
    if (outcome === 'late') tick(5000)
    ready()
    assert.equal(!!combo('N12'), outcome === 'hit')
    const before = m.hp
    g.attackRoll = () => 0
    cast('N12')
    tick(650)
    const damage = Math.round(normal * 4.8 * (outcome === 'hit' ? 1.15 : 1))
    assert.equal(before - m.hp, g.mobDamage(m, damage))
  }
})

test('N02 → N08 reduces only the redirected share, with a different factor against players', () => {
  for (const player of [false, true]) {
    const { p, g, m, cast, combo, login, ready } = setup({ player })
    const ally = login('Dora', 3).p
    p.team = ally.team = 'a'
    cast('N02')
    ready()
    assert.deepEqual(Object.keys(combo('N08')), ['id', 'until'])
    cast('N08', ally)
    assert.ok(!combo('N08'))
    assert.equal(g.war.share(ally, m, 100), 65)
    assert.equal(p.hp, 100 - Math.round(35 * (player ? 0.92 : 0.85)))
  }
})

test('F05 → F12 uses the correct lock, consumes on accepted start even when interrupted', () => {
  for (const player of [false, true]) {
    const { g, p, s, cast, combo, tick, ready } = setup({ hunter: true, player })
    cast('F05')
    tick(100)
    ready()
    assert.equal(combo('F12').windup, player ? 2500 : 2300)
    p.bag.masterTip = 0
    cast('F12')
    assert.ok(combo('F12'))
    p.bag.masterTip = 1
    cast('F12')
    assert.equal(s.art.release - g.now, player ? 2500 : 2300)
    assert.ok(!combo('F12'))
    g.cancelArt(s)
    assert.equal(p.bag.masterTip, 1)
    assert.ok(!combo('F12'))
    assert.equal(s.next - g.now, 2000)
  }
})

test('F19 → F12 grants PvE accuracy, respects flight validation, and adds 20 points in PvP', () => {
  for (const mode of ['hit', 'invalid', 'player', 'miss']) {
    const player = mode === 'player' || mode === 'miss'
    const { g, p, m, cast, combo, tick, ready } = setup({ hunter: true, player })
    cast('F19')
    tick(100)
    ready()
    assert.deepEqual(combo('F12'), { id: 'F12', until: p.cloakUntil })
    g.attackRoll = () => mode === 'player' ? 0.93 : 0.999
    cast('F12')
    assert.ok(p.cloakUntil > g.now && !combo('F12'))
    tick(2800)
    assert.ok(!p.cloakUntil)
    if (mode === 'invalid') m.z += 20
    const before = m.hp
    tick(arrowTravel)
    assert.equal(m.hp < before, mode === 'hit' || mode === 'player', mode)
  }
})

test('F08 → F03 only after a real pin, 100% against monsters and 90% in PvP', () => {
  for (const state of ['monster', 'immune', 'player', 'fail']) {
    const player = state === 'player' || state === 'fail'
    const { g, m, cast, combo, tick, ready } = setup({ hunter: true, player })
    if (state === 'immune') m.rootImmune = g.now + 5000
    g.statusRoll = () => state === 'player' ? 0.89 : 0.95
    cast('F08')
    tick(200)
    assert.ok(!combo('F03'))
    tick(arrowTravel)
    ready()
    assert.equal(!!combo('F03'), state !== 'immune')
    cast('F03')
    tick(550)
    tick(arrowTravel)
    assert.equal(!!g.war.get('F03', m), state === 'monster' || state === 'player')
  }
})

test('F07 → F10 extends the shooter’s own poison per hit and preserves potency and PvP budget', () => {
  for (const player of [false, true]) {
    const { g, m, cast, tick, ready, combo } = setup({ hunter: true, player })
    // Give the PvP victim enough HP for five actual impacts before the
    // cumulative damage cap stops the volley.
    if (player) {
      m.stats.str = 80
      m.hp = maxima(m).hp
    }
    cast('F07')
    tick(550)
    tick(arrowTravel)
    const poison = g.war.get('F07', m)
    const original = poison.until
    ready()
    cast('F10')
    assert.ok(!combo('F10'))
    for (let i = 1; i <= 5; i++) {
      tick(i === 1 ? 500 : 500 - arrowTravel)
      tick(arrowTravel)
      assert.equal(poison.until - original, (player ? 300 : 600) * i)
    }
    const before = m.hp
    const previous = poison.pulses
    while (g.now < poison.until) tick(Math.min(1000, poison.until - g.now))
    if (player) assert.ok(poison.spent <= Math.floor(maxima(m).hp * 0.12))
    else assert.equal(before - m.hp, Math.round(poison.total * 15 / 12) - Math.round(previous * poison.total / 12))
  }
})

test('F04 → F16 boosts the trapped enemy only. F17 → F02 clears slows without breaking a root', () => {
  const { g, p, m, cast, tick, ready, combo, add, normal } = setup({ hunter: true, gap: 1 })
  cast('F04')
  tick(700)
  assert.equal(combo('F16').to, m.id)
  const other = add(3)
  ready()
  cast('F16')
  tick(550)
  tick(arrowTravel)
  assert.equal(m.max - m.hp, Math.round(normal * 2.3 * 1.2))
  assert.equal(other.max - other.hp, Math.round(normal * 1.4))
  ready()
  cast('F17')
  tick(700)
  assert.deepEqual(combo('F02'), { id: 'F02', until: g.now + 5000 })
  ready()
  p.rootUntil = p.slow = p.caltropsUntil = g.now + 2000
  cast('F02')
  tick(100)
  assert.ok(!p.slow && !p.caltropsUntil && p.rootUntil > g.now)
})

test('Weapon changes, even away and back during flight, drop opportunities and stale openers', () => {
  const { g, s, p, cast, tick, combo, ready } = setup({ hunter: true })
  const change = () => {
    for (const mode of ['blade', 'archery']) {
      p.weapon = mode
      changedWeapon(g, s)
    }
  }
  cast('F05')
  tick(100)
  assert.ok(combo('F12'))
  change()
  assert.ok(!combo('F12'))
  ready()
  cast('F07')
  tick(550)
  change()
  tick(arrowTravel)
  assert.ok(!combo('F10'))
})

test('A missed follow-up is spent. A client cannot supply its own discount or minimum range', () => {
  const { g, p, s, m, cast, tick, combo, ready } = setup()
  g.handle(s, { op: 'art', art: 'N03', id: m.id, min: 2, sp: 9, combo: { N07: true } })
  assert.ok(!s.art)
  cast('N07')
  tick(250)
  ready()
  g.attackRoll = () => 1
  const before = m.hp
  cast('N03')
  tick(400)
  assert.equal(m.hp, before)
  assert.ok(!combo('N03') && !combo('N10'))
  assert.ok(p.cooldowns.N03 > g.now)
  assert.equal(arts.N03.min, 4)
  assert.equal(arts.N03.sp, 14)
})

test('F05 and F19 apply to the same F12 and both are consumed only when the buffered shot starts', () => {
  const { g, p, s, cast, tick, ready } = setup({ hunter: true })
  cast('F05')
  tick(100)
  ready()
  cast('F19')
  tick(100)
  tick(s.next - g.now - 100)
  cast('F12')
  assert.equal(s.pendingCast?.message.art, 'F12')
  assert.equal(g.war.comboView(p).length, 2)
  tick(100)
  assert.equal(s.art.release - g.now, 2300)
  assert.equal(s.art.combo.F19, true)
  assert.equal(s.art.combo.F05, true)
  assert.deepEqual(g.war.comboView(p), [])
  assert.equal(arts.F12.windup, 2800)
})

test('One F10 hit extends F07 by 600 ms even if the remaining volley is interrupted', () => {
  const { g, m, s, cast, tick, ready } = setup({ hunter: true })
  cast('F07')
  tick(550)
  tick(arrowTravel)
  const poison = g.war.get('F07', m)
  ready()
  cast('F10')
  tick(500)
  g.cancelArt(s)
  tick(arrowTravel)
  assert.equal(poison.until - poison.at, 12600)
  const before = m.hp
  const spent = Math.round(poison.total * poison.pulses / 12)
  tick(poison.until - g.now)
  assert.equal(before - m.hp, Math.round(poison.total * 12.6 / 12) - spent)
})

test('Leaving or dying clears both outgoing and incoming opportunities', () => {
  for (const logout of [false, true]) {
    const { g, p, m, cast, tick, combo } = setup({ player: true })
    cast('N01')
    tick(250)
    assert.ok(combo('N20'))
    if (logout) g.leave(g.online.get(m.id))
    else g.die(p, m)
    assert.deepEqual(g.war.comboView(p), [])
  }
})
