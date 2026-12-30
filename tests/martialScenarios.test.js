import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { arts } from '../client/martial.js'
import { maxima, weapons } from '../client/progression.js'
import { sight, species } from '../client/depths.js'
import { arrowTravel, impactTime } from '../client/combat.js'
import { dist, travelSpeed } from '../client/world.js'

function scenario() {
  const g = new Game({ spawns: [] }, { martial: true })
  g.events.data.enabled = false
  g.rules.weather = 'sun'
  g.now += 720000 - g.now % 1440000
  g.attackRoll = g.statusRoll = () => 0
  g.critRoll = () => 1
  g.damageRoll = () => 0.5
  function join(mode, x, z, ids) {
    const p = g.create(mode, mode)
    const s = g.login(mode, () => {})
    Object.assign(p, { x, z, artSupplies: {} })
    Object.assign(p.stats, { dex: 100, str: 100, int: 100 })
    Object.assign(p, maxima(p))
    p.skills[mode] = 65
    p.bag.bow = 1
    for (const id of ids) {
      if (!p.arts.includes(id)) p.arts.push(id)
      for (const k of Object.keys(arts[id].cost)) p.bag[k] = 12
    }
    g.handle(s, { op: 'weapon', item: mode })
    assert.equal(p.weapon, mode)
    return s
  }
  function advance(ms) {
    while (ms > 0) {
      const dt = Math.min(50, ms)
      g.tick(dt / 1000, g.now + dt)
      ms -= dt
    }
  }
  const ready = s => advance(s.next - g.now)
  return { g, join, advance, ready }
}

function duel(gap = 10) {
  const world = scenario(), { g, join } = world
  const blade = join('blade', 60, 60, ['N09', 'N03', 'N10', 'N05'])
  const mage = join('magic', 60, 60 + gap, [])
  const p = blade.p, q = mage.p
  q.book.push('ice', 'ward', 'vortex')
  Object.assign(q.bag, { shard: 5, frostSalt: 5, stormSalt: 3, dew: 5, herb: 5 })
  q.a = Math.PI
  const use = id => g.handle(blade, { op: 'art', art: id, id: q.id })
  const cast = spell => g.handle(mage, { op: 'cast', spell, id: spell === 'ward' ? q.id : p.id })
  assert.ok(g.canPvP(p, q))
  return { ...world, p, q, blade, mage, use, cast }
}

test('T02 · Frostlanze, Befreiung, Ansturm, Mondschutz, Schockschlag, Finte und Windwirbel', () => {
  const { g, p, q, blade, mage, use, cast, advance, ready } = duel()
  const initial = p.hp
  cast('ice')
  advance(impactTime('ice') - 1)
  assert.equal(p.hp, initial)
  advance(1)
  assert.ok(p.hp < initial && p.slow > g.now)
  use('N09')
  assert.ok(!p.slow && p.rootImmune > g.now)
  ready(blade)
  use('N03')
  assert.equal(blade.art?.id, 'N03')
  assert.ok(g.snapshot(mage).artActions.some(a => a.id === 'N03' && a.to === q.id))
  const unguarded = g.duelDamage(q, 100)
  ready(mage)
  assert.ok(g.now < blade.art.finish)
  cast('ward')
  assert.ok(q.ward > g.now)
  const guarded = g.duelDamage(q, 100)
  assert.ok(guarded < unguarded)
  ready(blade)
  assert.ok(dist(p, q) <= weapons.blade.range)
  assert.ok(q.hp < maxima(q).hp)
  use('N10')
  advance(arts.N10.windup)
  assert.equal(q.stunnedUntil - g.now, 1200)
  ready(mage)
  const before = q.bag.stormSalt
  cast('vortex')
  assert.equal(q.bag.stormSalt, before)
  ready(blade)
  use('N05')
  advance(arts.N05.windup)
  assert.ok(g.war.get('N05', q))
  assert.ok(g.duelDamage(q, 100) > guarded)
  advance(q.stunnedUntil - g.now - 1)
  cast('vortex')
  assert.equal(q.bag.stormSalt, before)
  advance(1)
  const gap = dist(p, q)
  cast('vortex')
  assert.equal(q.bag.stormSalt, before - 1)
  assert.ok(dist(p, q) > gap)
  assert.ok(dist(p, q) > weapons.blade.range)
})

test('T02 · Das Gelände deckt vor der Frostlanze. Der Ansturm respektiert PvP-Reichweite und Hindernisse', () => {
  const { g, p, q, blade, use, cast, advance } = duel(10.1)
  const balm = p.bag.powerBalm
  use('N03')
  assert.ok(!blade.art)
  q.z = 68
  use('N03')
  assert.ok(blade.art)
  g.db.homes.push({ x: 60, z: 64, r: 0.5 })
  advance(arts.N03.windup)
  assert.ok(!blade.art)
  assert.equal(p.bag.powerBalm, balm)
  assert.equal(p.z, 60)
  Object.assign(p, { x: -76, z: -80 })
  Object.assign(q, { x: -76, z: -65 })
  assert.ok(!sight(q, p) && g.canPvP(q, p))
  const dew = q.bag.dew
  cast('ice')
  assert.equal(q.bag.dew, dew)
  assert.equal(g.projectiles.pending.length, 0)
})

test('T03 · Gegen drei Orks und ihren Häuptling kontrolliert zurückziehen und Verfolgung lösen', t => {
  t.mock.method(Math, 'random', () => 0.5)
  const { g, join, advance, ready } = scenario()
  const ids = ['F04', 'F19', 'F12', 'F24', 'F09', 'F02', 'F08', 'F13']
  const s = join('archery', -81, 185, ids), p = s.p
  p.stats.str = 25
  p.hp = maxima(p).hp
  p.skills.archery = arts.F24.rank
  const pack = ['orcChief', 'orc', 'orc', 'orc'].map((type, i) => {
    const base = { x: -90 + i, z: 185 + [0, -1, 1, 0][i] }
    return { type, id: 'orc-' + i, ...base, base, hp: species[type].hp, max: species[type].hp,
      rangeId: 'pack', seconds: 120, level: 2, a: Math.PI / 2 }
  })
  g.mobs = pack
  const [chief] = pack
  const initial = { ...p.bag }
  function use(id, target) {
    if (target) p.a = Math.atan2(target.x - p.x, target.z - p.z)
    const a = arts[id]
    ready(s)
    const data = a.target === 'ground' ? { point: { x: target.x, z: target.z } } : { id: target?.id }
    g.handle(s, { op: 'art', art: id, ...data })
    assert.equal(s.art?.id, id, id + ' start')
    if (id === 'F12') {
      assert.ok(s.art.combo.F19 && p.cloakUntil > g.now)
      assert.ok(g.snapshot(s).artActions.some(action => action.id === id && action.to === chief.id))
    }
    advance(a.windup - 1)
    const stamina = p.sp
    g.tick(0, g.now + 1)
    if (id === 'F12') assert.ok(!p.cloakUntil)
    assert.equal(p.sp, stamina - a.sp, id + ' stamina')
    assert.ok(p.cooldowns[id] > g.now)
    if (a.travel) advance(a.travel)
    if (a.target === 'enemy') advance(arrowTravel)
  }
  use('F04')
  assert.ok(g.hunterFields.active.some(f => f.id === 'F04' && f.armed))
  use('F19')
  assert.ok(p.cloakUntil > g.now)
  use('F12', chief)
  assert.ok(chief.hp < chief.max)
  const pursuers = () => pack.filter(m => m.hp > 0 && m.target === p.id)
  advance(500)
  assert.ok(pursuers().length)
  for (let i = 0; i < 80 && !pack.some(m => m.rootUntil > g.now); i++) advance(50)
  assert.ok(pack.some(m => m.rootUntil > g.now))
  const before = p.x
  use('F09')
  assert.ok(p.x - before > 4)
  const speed = travelSpeed(p, false, false, g.now)
  use('F02')
  assert.ok(travelSpeed(p, false, false, g.now) > speed)
  const pinned = pursuers().find(m => !(m.rootUntil > g.now))
  assert.ok(pinned)
  use('F08', pinned)
  assert.ok(pinned.rootUntil > g.now)
  const pushed = pursuers().find(m => m !== pinned)
  assert.ok(pushed)
  const pos = pushed.x
  use('F13', pushed)
  assert.ok(pushed.x < pos - 1)
  const source = pursuers().find(m => m.hp === m.max)
  assert.ok(source)
  const hp = source.hp
  // Place the edge across the pack, so a directly hit pursuer survives the fire.
  use('F24', { x: source.x, z: source.z + arts.F24.radius - 0.5 })
  assert.ok(source.hp < hp)
  for (const k of ['arrow', 'fireTip', 'masterTip', 'shadowDust', 'huntingCord']) {
    const spent = ids.reduce((n, id) => n + (arts[id].cost[k] || 0), 0)
    assert.equal((initial[k] || 0) - (p.bag[k] || 0), spent, k)
  }
  const chasing = pursuers().filter(m => m.chase)
  assert.ok(chasing.length)
  for (let i = 0; i < 11; i++) {
    g.handle(s, { op: 'move', dx: 1, dz: 0, run: true })
    advance(1000)
  }
  assert.ok(!p.death && dist(p, chief.base) > 85)
  g.handle(s, { op: 'move', dx: 0, dz: 0 })
  advance(30000)
  const survivors = pack.filter(m => m.hp > 0)
  assert.ok(survivors.every(m => !m.target))
  const returning = chasing.filter(m => m.hp > 0)
  assert.ok(returning.length && returning.every(m => dist(m, m.base) < 6))
  // A field-only straggler should also finish walking home offscreen.
  assert.ok(survivors.every(m => dist(m, m.base) < 6))
  // Approach again, staying well outside aggro range.
  for (let i = 0; i < 24 && dist(p, chief.base) > 40; i++) {
    g.handle(s, { op: 'move', dx: -1, dz: 0 })
    advance(1000)
  }
  g.handle(s, { op: 'move', dx: 0, dz: 0 })
  assert.ok(dist(p, chief.base) <= 40)
  advance(30000)
  assert.ok(survivors.every(m => !m.target && dist(m, m.base) < 6))
})
