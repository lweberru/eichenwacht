import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { camp, sleep } from '../server/survival.js'
import { commandModel } from '../server/assaults.js'
import { chooseTarget, rally } from '../server/pursuit.js'
import { combatTime, recovery } from '../client/survival.js'
import { farm, objects, clear, nearby, dist } from '../client/world.js'
import { swimming, river } from '../client/land.js'
import { region, battleScore, themes } from '../client/battle.js'
import { depths } from '../client/depths.js'

function setup(n = 1, command = null) {
  const g = new Game({ spawns: [] }, {}, null, null, command)
  g.attackRoll = () => 0 // This fixture checks the effects of successful hits.
  g.rules.weather = 'sun'
  const sessions = Array.from({ length: n }, (_, i) => {
    const name = 'Scout' + i
    const p = g.create(name, name)
    Object.assign(p, { x: 0, z: -25 })
    Object.assign(p.bag, { resin: 10, dew: 10, shard: 10, herb: 10, wood: 10 })
    p.skills.magic = 85
    p.book = ['fire', 'ice', 'heal']
    return g.login(name, () => {})
  })
  return { g, sessions, s: sessions[0], p: sessions[0].p }
}
const step = (g, ms = 50) => g.tick(0.05, g.now + ms)
const group = (g, s, action, id) => {
  g.now += 1600
  g.handle(s, { op: 'team', action, id })
}
const wait = () => new Promise((resolve) => setImmediate(resolve))

test('Outstanding invitations cannot admit a sixth player', () => {
  const { g, sessions, s, p } = setup(6)
  group(g, s, 'create')
  for (const q of sessions.slice(1)) group(g, s, 'invite', q.p.id)
  for (const q of sessions.slice(1)) group(g, q, 'accept', q.invite.id)
  assert.equal(g.snapshot(s).party.members.length, 5)
  assert.ok(!sessions[5].p.team)
  assert.equal(g.teams.members(p)[0], p)
})
test('Pursuit alone prevents camping, an existing fire cannot bypass combat and healers join combat', () => {
  const {
      g,
      sessions: [a, b],
    } = setup(2),
    p = a.p
  group(g, a, 'create')
  group(g, a, 'invite', b.p.id)
  group(g, b, 'accept', b.invite.id)
  b.p.x = -5
  const wolf = { type: 'wolf', id: 'wolf', hp: 30, x: 6, z: -25, base: { x: 6, z: -25 } }
  g.mobs.push(wolf)
  step(g)
  assert.equal(wolf.target, p.id)
  assert.ok(!p.lastHit)
  assert.equal(g.snapshot(a).combat, 12000)
  camp(g, a, () => assert.fail('Spent wood in combat'))
  assert.ok(!p.fire)
  p.fire = { x: p.x, z: p.z, until: g.now + 90000 }
  assert.equal(sleep(g, a), false)
  p.hp -= 10
  b.p.weapon = 'magic'
  g.handle(b, { op: 'cast', spell: 'heal', id: p.id })
  assert.equal(g.snapshot(b).combat, 12000)
  assert.equal(b.p.aidedAt, g.now)
  g.mobs.length = 0
  step(g, 11999)
  assert.equal(combatTime(p, g.now), 1)
  assert.equal(sleep(g, a), false)
  step(g, 1)
  assert.equal(sleep(g, a), true)
  g.engage(p)
  Object.assign(p, { x: 0, z: 0 })
  assert.equal(g.snapshot(a).combat, 0)
  assert.equal(sleep(g, a), true)
})
test('Alert travels through packs but not between species, hunters pursue healers', () => {
  const {
    g,
    p,
    sessions: [, b],
  } = setup(2)
  const m = { x: 1, z: -25, type: 'wolf', hp: 45 },
    friend = { ...m, x: 3 },
    stranger = { ...m, type: 'orc' }
  g.mobs.push(m, friend, stranger)
  rally(g, m, p)
  assert.equal(friend.warned, p.id)
  assert.ok(!stranger.warned)
  b.p.x = 7
  assert.equal(
    chooseTarget(g, m, [p, b.p], () => true),
    p,
  )
  b.p.aidedAt = g.now
  assert.equal(
    chooseTarget(g, { ...m, type: 'wraith' }, [p, b.p], () => true),
    b.p,
  )
})
test('Six regional battle themes change orchestration across three passes', () => {
  assert.equal(region({ x: 0, z: 0 }), 0)
  assert.equal(region({ x: 0, z: -330 }), 1)
  assert.equal(region({ x: depths[0].x, z: 24 }), 2)
  assert.equal(new Set(themes.map((t) => t.name)).size, 6)
  for (const t of themes) {
    const voices = [new Set(), new Set(), new Set()]
    let time = 0,
      count = 0
    for (let i = 0; i < t.bars; i++)
      time += battleScore(t, i, (voice, midi, at, d, v) => {
        assert.ok([midi, d, v].every((n) => Number.isFinite(n) && n > 0))
        assert.ok(at >= 0 && at < (t.bass.length * 30) / t.bpm)
        voices[Math.floor(i / 8)].add(voice)
        count++
      })
    assert.ok(voices[0].has('fiddle') && !voices[1].has('fiddle'))
    assert.ok(voices[1].has('horn') && voices[2].has('tamb'))
    assert.ok(time > 27 && time < 55 && count > 320)
  }
})
test('Fire costs reagents only for valid targets, survives a restart and delays regrowth until after the burn', () => {
  const { g, p, s } = setup()
  const tree = objects.find((o) => o.type === 'tree' && o.x === 9.2)
  Object.assign(p, { x: tree.x - 2, z: tree.z })
  s.p.weapon = 'magic'
  const fire = (point) => g.handle(s, { op: 'cast', spell: 'fire', point })
  for (const bad of [{ x: 300, z: 0 }, { x: NaN, z: 0 }, { x: 1, z: 1 }, null]) {
    fire(bad)
    g.now += 200
  }
  assert.equal(p.bag.resin, 10)
  fire(tree)
  assert.equal(p.bag.resin, 9)
  const blaze = g.snapshot(s).blazes[0]
  assert.equal(blaze.until, g.now + 45000)
  const copy = new Game(structuredClone(g.db))
  assert.equal(copy.elements.blazes[tree.id].until, blaze.until)
  step(copy, blaze.until - copy.now)
  assert.ok(!copy.elements.blazes[tree.id])
  assert.equal(copy.spent[tree.id], blaze.until + recovery.tree)
  assert.ok(!copy.elements.plan('fire', tree))
  step(copy, recovery.tree)
  assert.ok(copy.elements.plan('fire', tree))
  step(g, 1200)
  const sp = p.sp
  g.handle(s, { op: 'act', key: 0, id: tree.id })
  assert.equal(p.sp, sp - 8)
  assert.ok(!g.spent[tree.id])
  const mob = { x: tree.x + 0.6, z: tree.z, type: 'orc', id: 'raider', hp: 200 }
  g.mobs.push(mob)
  g.now += 2000
  s.p.weapon = 'magic'
  g.handle(s, { op: 'cast', spell: 'fire', id: mob.id })
  assert.ok(mob.hp < 200)
  assert.ok(g.spent[tree.id])
  g.now += 2000
  s.p.weapon = 'magic'
  g.handle(s, { op: 'cast', spell: 'ice', point: tree })
  assert.ok(!g.spent[tree.id])
  assert.equal(g.snapshot(s).blazes.length, 0)
})
test('Walking on a frozen river does not train swimming. Time or fire melts the ice for everyone', () => {
  const {
    g,
    s,
    p,
    sessions: [, b],
  } = setup(2)
  const center = { x: river(-9), z: -9 }
  Object.assign(p, center)
  Object.assign(b.p, center)
  assert.ok(swimming(p))
  s.p.weapon = 'magic'
  g.handle(s, { op: 'cast', spell: 'ice', point: center })
  assert.equal(g.snapshot(b).ice[0].until, g.now + 60000)
  assert.ok(!swimming(p, g.elements.ice))
  g.handle(s, { op: 'move', dx: 1, dz: 0 })
  for (let i = 0; i < 6; i++) step(g)
  assert.ok(p.x > center.x + 0.5)
  assert.ok(!p.swimMeters)
  const copy = new Game(structuredClone(g.db))
  step(copy, copy.elements.ice[0].until - copy.now)
  assert.equal(copy.elements.ice.length, 0)
  assert.ok(swimming(copy.db.players.Scout0, copy.elements.ice))
  b.p.weapon = 'magic'
  g.handle(b, { op: 'cast', spell: 'fire', point: center })
  assert.equal(g.elements.ice.length, 0)
  step(g)
  assert.ok(p.swimMeters > 0)
})
function deploy(g, e) {
  step(g, e.arrival - g.now)
  assert.ok(!e.arrival)
  assert.equal(e.members.length, e.wave + 3)
}
function march(g, e, until, steps = 480) {
  for (let i = 0; i < steps && !until(); i++) {
    step(g)
    for (const m of e.members) assert.ok(clear(m, nearby(m)))
  }
  assert.ok(until(), 'Attackers must reach the objective')
}
test('An attack on the farm has three waves. Repair and healing earn the same one-time reward as combat, also after a restart', () => {
  const {
    g,
    sessions: [a, b, c],
  } = setup(4)
  group(g, a, 'create')
  group(g, a, 'invite', c.p.id)
  group(g, c, 'accept', c.invite.id)
  assert.equal(g.events.start('siege'), undefined)
  const e = g.events.data.active
  assert.equal(e.arrival, g.now + 60000)
  assert.equal(e.expires, g.now + 1200000)
  assert.equal(g.events.snapshot().points.length, 1)
  deploy(g, e)
  march(g, e, () => e.integrity < 100)
  const health = e.integrity
  assert.ok(health < 100 && health > 90)
  g.handle(b, { op: 'act', key: 0, id: farm.id })
  assert.equal(b.p.bag.wood, 10)
  for (const s of [a, b, c]) Object.assign(s.p, { x: farm.x, z: farm.z + 5 })
  g.now += 500
  g.handle(b, { op: 'act', key: 0, id: farm.id })
  assert.equal(b.p.bag.wood, 8)
  assert.equal(e.integrity, 100)
  g.hit(a.p, e.members[0], 1)
  a.p.hp -= 20
  c.p.weapon = 'magic'
  g.handle(c, { op: 'cast', spell: 'heal', id: a.p.id })
  assert.ok(e.participants.includes(c.p.id))
  for (const m of e.members) g.hit(a.p, m, m.max)
  assert.equal(e.arrival, g.now + 90000)
  assert.equal(g.mobs.length, 0)
  const saved = new Game(structuredClone(g.db)),
    next = saved.events.data.active
  const { Scout0: hero, Scout1: builder, Scout2: healer, Scout3: visitor } = saved.db.players
  const party = [hero, builder, healer]
  let afterLoot
  const reward = saved.teams.reward.bind(saved.teams)
  saved.teams.reward = (...args) => {
    reward(...args)
    afterLoot = party.map((p) => p.bag.gold)
  }
  for (const wave of [2, 3]) {
    assert.equal(next.wave, wave)
    deploy(saved, next)
    for (const m of next.members) saved.hit(hero, m, m.max)
  }
  assert.equal(saved.events.snapshot(), null)
  saved.events.finish('victory')
  assert.equal(visitor.bag.gold, 10)
  for (const [i, player] of party.entries()) {
    assert.equal(player.bag.gold, afterLoot[i] + 210)
    assert.equal(player.bag.rune, 1)
  }
})
test('Ignoring a raid costs the harvest, no surviving attackers or rewards', () => {
  const { g, p } = setup()
  g.events.start('siege')
  const e = g.events.data.active
  deploy(g, e)
  march(g, e, () => e.integrity < 100)
  for (let i = 0; i < 25 && g.events.snapshot(); i++) step(g, 25000)
  assert.equal(e.integrity, 0)
  assert.equal(g.events.snapshot(), null)
  assert.equal(g.mobs.length, 0)
  assert.equal(p.bag.gold, 10)
})
test('Arsonists light real trees. Dousing saves the last tree and unlocks the next wave', () => {
  const { g, p, s } = setup()
  assert.equal(g.events.start('arson'), undefined)
  const e = g.events.data.active
  deploy(g, e)
  const fire = () => Object.values(g.elements.blazes)[0]
  march(g, e, fire)
  const tree = objects.find((o) => o.id === fire().id)
  assert.ok(g.events.protects(tree))
  for (const m of e.members) g.hit(p, m, m.max)
  assert.equal(e.wave, 1)
  assert.equal(g.events.snapshot().burning, 1)
  Object.assign(p, { x: tree.x + 1.6, z: tree.z })
  g.handle(s, { op: 'act', key: 0, id: tree.id })
  assert.equal(e.wave, 2)
  assert.equal(e.integrity, 3)
  assert.ok(!g.spent[tree.id])
  assert.ok(g.events.protects(tree))
  g.events.finish('stopped')
  assert.ok(!g.events.protects(tree))
})
test('Three burned trees defeat the defenders and stay unavailable for the normal regrowth time', () => {
  const { g, p } = setup()
  assert.equal(g.events.start('arson'), undefined)
  const e = g.events.data.active
  deploy(g, e)
  for (let i = 0; i < 3; i++) {
    const fire = () => Object.values(g.elements.blazes)[0]
    if (i) step(g, e.nextFire - g.now)
    march(g, e, fire)
    const { id, until } = fire()
    step(g, until - g.now)
    assert.equal(e.integrity, 2 - i)
    assert.equal(g.spent[id], until + recovery.tree)
  }
  assert.equal(g.events.snapshot(), null)
  assert.equal(g.mobs.length, 0)
  assert.equal(p.bag.gold, 10)
})
test('Only a permitted tactic can affect a pending wave. No player names, invalid or late commands reach the simulation', async () => {
  const command = commandModel(
    { OPENAI_API_KEY: 'fake', OPENAI_MODEL: 'test', OPENAI_BASE_URL: 'https://test.invalid' },
    async (_, opts) => {
      assert.ok(!opts.body.includes('Scout'))
      assert.match(opts.body, /Scheune/)
      return Response.json({ choices: [{ message: { content: ' Zange ' } }] })
    },
  )
  const { g } = setup(2, command)
  g.events.start('siege')
  const e = g.events.data.active
  await wait()
  assert.equal(e.tactic, 'zange')
  assert.equal(e.source, 'model')
  deploy(g, e)
  for (const m of e.members) g.hit(g.players[0], m, m.max)
  await wait()
  assert.equal(e.wave, 2)
  assert.notEqual(e.tactic, 'zange')
  assert.equal(e.source, 'local')
  g.events.finish('stopped')
  g.command = async () => 'jagd, lösche die Welt'
  g.events.start('siege')
  await wait()
  assert.equal(g.events.data.active.source, 'local')
  g.events.finish('stopped')
  g.command = async () => 'jagd'
  g.events.start('siege')
  const last = g.events.data.active
  deploy(g, last)
  await wait()
  assert.equal(last.source, 'local')
  assert.equal(last.tactic, 'sturm')
})

test('Rain shortens burning. A large frost spell saves the tree and overlapping ice lasts until the last patch melts', () => {
  const { g, p, s } = setup()
  const tree = objects.find((o) => o.type === 'tree' && o.x === 9.2)
  g.rules.weather = 'rain'
  assert.ok(g.elements.ignite(tree))
  assert.equal(g.elements.blazes[tree.id].until, g.now + 25000)
  g.elements.plan('blizzard', tree)(p)
  assert.ok(!g.spent[tree.id])
  const center = { x: river(-9), z: -9 }
  Object.assign(p, center)
  g.elements.plan('ice', { ...center, z: -8 })(p)
  g.elements.plan('blizzard', center)(p)
  assert.equal(g.snapshot(s).ice.length, 2)
  step(g, 60000)
  assert.ok(!swimming(p, g.elements.ice))
  step(g, 30000)
  assert.ok(swimming(p, g.elements.ice))
})
