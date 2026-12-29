import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { ranking } from '../server/survival.js'
import { variation } from '../server/quests.js'
import { petStats } from '../client/companions.js'
import { mistOpacity, dayMs, chartFor, blockIndex } from '../client/exploration.js'
import { catalog, skillMode, rank, train, pointsFor } from '../client/progression.js'
import { patrons, readyForReward } from '../client/quests.js'
import { questPins } from '../client/markers.js'
import { opportunities } from '../client/skillMenu.js'
import { shortcut } from '../client/bindings.js'
import { matchVoiceCommand } from '../client/voiceCommands.js'
import { cooldownDial } from '../client/combat.js'
import { dist } from '../client/world.js'
function world(n = 2, db = { spawns: [] }) {
  const g = new Game(db)
  const sessions = Array.from({ length: n }, (_, i) => {
    const name = ['Ada', 'Bela', 'Cara', 'Dora', 'Erik'][i]
    const p = g.create(name, name)
    Object.assign(p, { x: -56 + i, z: 152 })
    const messages = []
    const s = g.login(name, (m) => messages.push(m))
    return Object.assign(s, { messages })
  })
  const [a, b, c, d] = sessions
  function send(s, op, data = {}) {
    g.now += 1500
    g.handle(s, { op, ...data })
  }
  function team() {
    send(a, 'team', { action: 'invite', id: b.p.id })
    send(b, 'team', { action: 'accept', id: b.invite.id })
    assert.ok(a.p.team)
  }
  const duel = (s, action, options = {}) =>
    send(s, 'duel', { id: s.lobby?.id || s.match?.id, action, ...options })
  function start(mode = 'solo', count = 2) {
    duel(a, 'create', { mode })
    for (const [i, t] of sessions.slice(1, count).entries())
      duel(a, 'invite', { target: t.p.id, side: i % 2 === 0 ? 1 : 0 })
    for (const t of sessions.slice(1, count)) duel(t, 'accept')
    duel(a, 'start')
    assert.ok(a.match)
    return a.match
  }
  return { g, a, b, c, d, team, send, duel, start }
}
test('Exposure is not a connection. A crash allows sixty seconds to rejoin the team', () => {
  const { g, a, b, team } = world()
  team()
  g.leave(a, false, true)
  assert.equal(g.snapshot(b).online, 1)
  assert.equal(ranking(g).find((q) => q.name === a.p.name).online, false)
  assert.equal(g.snapshot(b).party.members[0].online, false)
  assert.ok(g.players.includes(a.p))
  g.hurt(a.p, 5, b.p)
  assert.equal(a.p.hp, 100)
  g.hurt(a.p, 5)
  assert.ok(a.p.hp < 100)
  const until = a.p.teamUntil
  g.now = until - 1
  const back = g.login('Ada', () => {})
  assert.equal(back.p.team, b.p.team)
  g.leave(back, false, true)
  g.tick(0.01, back.p.teamUntil)
  assert.equal(a.p.team, undefined)
  assert.deepEqual(g.teams.members(b.p), [b.p])
  assert.ok(!g.canPvP(a.p, b.p))
  g.now += 10000
  assert.ok(g.canPvP(a.p, b.p))
})
test('Switch, sleep and explicit logout free the team seat immediately, even after a restart', () => {
  for (const rest of [true, false]) {
    const { g, a, b, team } = world()
    team()
    g.leave(b, rest)
    assert.equal(b.p.team, undefined)
    assert.equal(g.teams.members(a.p).length, 1)
    g.leave(a, false, true)
    const copy = new Game(structuredClone(g.db))
    copy.tick(0.01, a.p.teamUntil)
    assert.equal(copy.db.players.Ada.team, undefined)
  }
})
test('A proposal cannot start in combat, without consent, outside invitation range, or with a changed roster', () => {
  const { g, a, b, c, duel } = world(3)
  g.engage(a.p)
  duel(a, 'create', { mode: 'solo' })
  assert.equal(a.lobby, undefined)
  g.now += 13000
  duel(a, 'create', { mode: 'sides' })
  duel(a, 'invite', { target: b.p.id, side: 1 })
  duel(a, 'start')
  assert.ok(!a.match)
  duel(b, 'accept')
  duel(a, 'invite', { target: c.p.id, side: 0 })
  duel(c, 'accept')
  duel(a, 'start')
  assert.ok(!a.match)
  duel(b, 'accept')
  c.p.x += 30
  duel(a, 'start')
  assert.ok(!a.match)
  c.p.x -= 30
  g.engage(c.p)
  duel(a, 'start')
  assert.ok(!a.match)
})
test('Three-way sparring uses real attacks, excludes outsiders and never saves damage, practice or loot', () => {
  const { g, a, b, c, d, start, send } = world(4)
  const prior = structuredClone([a.p, b.p, c.p])
  const { arena, players, start: time } = start('solo', 3)
  const x = players.get(a).fighter.p,
    y = players.get(b).fighter.p,
    z = players.get(c).fighter.p
  assert.equal(g.snapshot(a).duel.count, 3)
  assert.ok(!g.snapshot(d).entities.some((v) => v.id === a.p.id))
  assert.ok(!g.snapshot(a).entities.some((v) => v.id === d.p.id))
  g.hurt(a.p, 400, d.p)
  assert.equal(a.p.hp, 100)
  assert.ok(!g.canPvP(d.p, a.p))
  g.tick(0.05, time)
  arena.attackRoll = () => 0
  Object.assign(y, { x: x.x + 1, z: x.z, hp: 1 })
  send(a, 'act', { key: 1, id: y.id })
  assert.equal(y.hp, 0)
  g.tick(0.05, g.now + 50)
  assert.ok(!b.match)
  assert.equal(g.snapshot(a).duel.count, 2)
  arena.hurt(z, 9000, x)
  g.tick(0.05, g.now + 50)
  assert.ok(!a.match && !c.match)
  assert.equal(g.db.loot.length, 0)
  for (const [i, p] of [a.p, b.p, c.p].entries()) {
    for (const k of ['hp', 'x', 'z', 'bag', 'skills', 'karma', 'death', 'practice'])
      assert.deepEqual(p[k], prior[i][k])
  }
  assert.equal(g.duels.active.size, 0)
})
test('Two coloured sides can practise with guildmates. Leaving and timeout restore the original teams', () => {
  const { g, a, b, c, d, start, team, duel } = world(4)
  team()
  a.p.guild = b.p.guild = 'one'
  const { arena, players, end } = start('sides', 4)
  const [x, y, z] = [a, b, c].map((s) => players.get(s).fighter.p)
  assert.equal(arena.canPvP(x, z), false)
  assert.equal(arena.canPvP(x, y), true)
  assert.ok(g.snapshot(a).party.members.some((v) => v.id === z.id))
  g.leave(b, false, true)
  assert.ok(!b.match && a.match)
  duel(c, 'leave')
  assert.ok(a.match && d.match)
  g.tick(0.05, end)
  assert.ok(!a.match && !d.match)
  assert.equal(a.p.guild, 'one')
  assert.equal(g.duels.active.size, 0)
})
test('A companion gains bounded permanent damage, preserves its own progress and can stay in the stable', () => {
  const { g, a, send } = world(1),
    p = a.p
  p.pets = ['fox', 'fox']
  p.bag.fish = 9
  const feed = () => send(a, 'skill', { skill: 'vet' })
  feed()
  feed()
  assert.equal(p.bag.fish, 8)
  assert.equal(petStats(p).xp, 6)
  send(a, 'pet', { index: 1 })
  assert.equal(petStats(p).xp, 0)
  p.skills.vet = 100
  for (let i = 0; i < 3; i++) {
    g.now += 61000
    feed()
  }
  assert.equal(petStats(p).bond, 1)
  send(a, 'stable')
  feed()
  assert.equal(p.bag.fish, 5)
  g.tick(0.05, g.now)
  assert.ok(!a.pet)
  send(a, 'pet', { index: 1 })
  assert.equal(petStats(p).xp, 6)
  const copy = new Game(structuredClone(g.db)).db.players.Ada
  assert.equal(petStats(copy, 1).bond, 1)
  copy.petProgress[0].xp = 1000
  assert.equal(petStats(copy).damage, 9)
})
test('Only a nearby flame permits cooking. Writing and travelling consume the correct ingredients', () => {
  const { g, a, b, send } = world(),
    p = a.p
  Object.assign(p.bag, { wood: 2, fish: 3, shard: 2, herb: 3, rune: 0 })
  const count = p.bag.bread
  send(a, 'craft', { item: 'bread' })
  assert.equal(p.bag.bread, count)
  b.p.fire = { x: p.x + 1, z: p.z, until: g.now + 8000 }
  assert.ok(opportunities(g.snapshot(a)).some((v) => v.item === 'bread'))
  send(a, 'craft', { item: 'bread' })
  assert.equal(p.bag.bread, count + 1)
  send(a, 'craft', { item: 'parchment' })
  assert.equal(p.bag.parchment, 1)
  assert.equal(p.practice.inscription, 7)
  p.skills.inscription = 25
  Object.assign(p.bag, { shard: 4, herb: 3, resin: 3 })
  send(a, 'craft', { item: 'rune' })
  assert.equal(p.bag.rune, 1)
  assert.equal(p.bag.shard, 1)
  p.visitedTowns = ['Lichtfurt', 'Goldhain']
  Object.assign(p, { x: 0, z: 0 })
  send(a, 'travel', { name: 'Goldhain' })
  assert.ok(!p.bag.rune && Math.hypot(p.x, p.z) > 10)
})
test('Singing, flute and lute have different reach and audible instrument identifiers', () => {
  const { g, a, b, send } = world(),
    p = a.p
  Object.assign(p.bag, { wood: 8, resin: 4, ore: 1 })
  b.p.x += 11
  b.p.sp = 0
  send(a, 'skill', { skill: 'music' })
  assert.equal(b.p.sp, 0)
  send(a, 'craft', { item: 'flute' })
  send(a, 'skill', { skill: 'music' })
  assert.ok(b.p.sp > 0)
  assert.equal(b.messages.at(-1).motion.instrument, 'flute')
  send(a, 'craft', { item: 'lute' })
  p.sp = 0
  send(a, 'skill', { skill: 'music' })
  assert.equal(p.sp, 15)
  assert.equal(b.messages.at(-1).motion.instrument, 'lute')
  assert.equal(p.practice.craft, 14)
})
function skirmish() {
  const { g, a, b, c } = world(3)
  const base = { x: 95, z: -227 }
  for (const s of [a, b, c]) Object.assign(s.p, base, { team: 'one' })
  const monster = (id, offset, elite, type = 'bear') => ({
    ...base, base, id, type, elite, z: base.z + offset, level: 2,
    hp: 1000, max: 1000, attackAt: g.now + 60000,
  })
  const skill = (s, key = 'tactics') => g.handle(s, { op: 'skill', skill: key })
  return { g, a, b, c, monster, skill }
}

test('Taunt holds the nearest six through hits, spells and healing, with shorter elite focus and independent cooldown', () => {
  const { g, a, b, c, monster, skill } = skirmish()
  const mobs = Array.from({ length: 7 }, (_, i) =>
    monster('m' + i, 1 + i * 0.8, [undefined, 'champion', 'boss'][i], i === 3 ? 'colossus' : 'bear'))
  g.mobs = [...mobs].reverse()
  b.p.weapon = 'magic'
  assert.equal(opportunities(g.snapshot(a))[0].item, 'tactics')
  assert.equal(shortcut(a.p, 'skill.tactics', g.now).title, 'Verspotten')
  assert.equal(matchVoiceCommand('Verspotten')?.skill, 'tactics')
  skill(a)
  const start = g.now
  assert.equal(a.p.sp, 85)
  assert.ok(a.messages.some((m) => m.fx === 'taunt' && m.activity === 'tactics'))
  assert.equal(a.p.cooldowns['skill.tactics'], start + 24000)
  assert.equal(a.p.practice.tactics, 4)
  assert.equal(g.snapshot(a).entities.filter((o) => o.tauntedByMe).length, 6)
  assert.equal(g.snapshot(b).entities.filter((o) => o.tauntedUntil).length, 6)
  assert.equal(mobs[6].retaliation, undefined)
  for (const m of mobs.slice(0, 6)) {
    g.hit(b.p, m, 30, true)
    assert.equal(m.target, a.p.id)
  }
  g.hurt(a.p, 34, mobs[0])
  g.handle(b, { op: 'cast', spell: 'heal', id: a.p.id })
  assert.ok(a.p.hp > 66)
  g.tick(0.05, start + 3800)
  for (const m of mobs.slice(0, 6)) assert.equal(m.target, a.p.id)
  g.now = start + 4100
  for (const m of mobs.slice(0, 6)) g.hit(b.p, m, 1, true)
  assert.deepEqual(mobs.slice(0, 4).map((m) => m.target), [a.p.id, b.p.id, b.p.id, b.p.id])
  g.now = start + 6100
  g.hit(b.p, mobs[0], 1)
  assert.equal(mobs[0].target, b.p.id)
  g.mobs = [mobs[0]]
  skill(c)
  assert.equal(c.p.sp, 100)
  assert.equal(mobs[0].target, b.p.id)
  g.now = start + 12000
  skill(c)
  assert.equal(mobs[0].target, c.p.id)
  g.now = start + 23999
  skill(a)
  assert.equal(a.p.cooldowns['skill.tactics'], start + 24000)
  g.now = start + 24200
  skill(a)
  assert.equal(mobs[0].target, a.p.id)
  let dial
  cooldownDial({ classList: { toggle() {} }, style: { setProperty: (_, v) => (dial = v) } },
    a.p, 'skill.tactics', g.now + 12000)
  assert.equal(dial, '0.5turn')
})

test('Taunt needs a valid hostile target, stamina and melee. Hidden or distant callers lose forced focus', () => {
  const { g, a, b, monster, skill } = skirmish()
  const m = monster('near', 2)
  const calm = monster('peace', 1)
  calm.peace = g.now + 20000
  g.mobs = [monster('far', 9), monster('pet', 2, undefined, 'hare'), calm]
  skill(a)
  assert.equal(a.p.sp, 100)
  g.mobs.push(m)
  g.now += 500
  a.p.weapon = 'magic'
  skill(a)
  assert.equal(a.p.sp, 100)
  g.now += 500
  a.p.weapon = 'blade'
  a.p.sp = 14
  skill(a)
  assert.ok(!m.target)
  g.now += 500
  a.p.sp = 100
  skill(a)
  assert.equal(m.target, a.p.id)
  assert.ok(g.mobs.slice(0, 3).every((o) => !o.target))
  assert.equal(g.teams.contributions.fights.size, 0)
  a.p.invisibleUntil = g.now + 5000
  g.tick(0.05, g.now + 50)
  assert.notEqual(m.target, a.p.id)
  assert.ok(!m.retaliation?.taunt)
  g.now += 13000
  skill(b)
  b.p.z -= 20
  g.tick(0.05, g.now + 50)
  assert.ok(!m.retaliation?.taunt)
})

test('Peace spares taunted enemies. Discord gives only the effective bonus damage to the musician', () => {
  const { g, a, b, c, monster, skill } = skirmish()
  const m = monster('target', 2)
  const second = monster('second', 3)
  g.mobs = [m]
  skill(a)
  g.mobs.push(second)
  skill(b, 'peace')
  assert.ok(!m.peace && second.peace > g.now)
  skill(c, 'discord')
  assert.equal(m.extra, 4)
  g.hit(a.p, m, 10)
  assert.equal(m.hp, 986)
  assert.equal(m.target, a.p.id)
  const scores = g.teams.contributions.fights.get(m)
  assert.equal(scores.get(a.p.id).dealt, 10)
  assert.equal(scores.get(c.p.id).dealt, 4)
  assert.equal(scores.has(b.p.id), false)
  g.now += 2500
  skill(b, 'discord')
  assert.equal(m.weakBy, c.p.id)
  g.hit(b.p, m, 985)
  assert.equal(scores.get(b.p.id).dealt, 985)
  assert.equal(scores.get(c.p.id).dealt, 5)
  g.now += 15000
  g.hit(a.p, second, 11)
  assert.equal(second.hp, 989)
  assert.equal(g.teams.contributions.fights.get(second).has(c.p.id), false)
})

test('Music and taunt cannot cross identical coordinates in a different dungeon instance', () => {
  const { g, a, b, monster, skill } = skirmish()
  const spot = { x: 500, z: 0 }
  Object.assign(a.p, spot, { instance: 'first' })
  Object.assign(b.p, spot, { instance: 'other', sp: 1 })
  const m = { ...monster('enemy', 1), ...spot, instance: 'other' }
  g.mobs = [m]
  for (const key of ['tactics', 'discord', 'peace', 'music']) {
    skill(a, key)
    g.now += 3000
  }
  assert.ok(!m.target && !m.weak && !m.peace)
  assert.equal(b.p.sp, 1)
})

test('Theft requires a present stranger, accepts only three common resources and protects victims', () => {
  const { g, a, b, c, send, team } = world(3)
  Object.assign(b.p.bag, { ore: 3, wood: 8, sword4: 1, core: 3, shard: 2 })
  const take = (s, item) => send(s, 'steal', { item, id: b.p.id })
  for (const item of ['sword4', 'core', 'rune', 'shard', 'constructor', {}, ['gold']]) take(a, item)
  assert.equal(a.p.bounty, 0)
  assert.ok(opportunities(g.snapshot(a)).some((v) => v.op === 'theft'))
  take(a, 'ore')
  assert.equal(b.p.bag.ore, 2)
  take(c, 'wood')
  assert.equal(b.p.bag.wood, 8)
  g.now += 120000
  a.p.skills.steal = 100
  take(a, 'wood')
  assert.equal(b.p.bag.wood, 6)
  team()
  g.now += 120000
  take(a, 'wood')
  assert.equal(b.p.bag.wood, 6)
  g.leave(b)
  take(c, 'wood')
  assert.equal(b.p.bag.wood, 6)
})
test('Tracking follows a real creature only for its owner and terminates on death', () => {
  const { g, a, b, send } = world()
  g.mobs = [{ id: 'fox', type: 'fox', hp: 5, x: a.p.x + 12, z: a.p.z }]
  send(a, 'skill', { skill: 'track' })
  assert.equal(g.snapshot(a).trail.name, 'Rotfuchs')
  assert.equal(g.snapshot(b).trail, undefined)
  g.mobs[0].x += 6
  assert.equal(g.snapshot(a).trail.x, g.mobs[0].x)
  g.mobs[0].hp = 0
  assert.equal(g.snapshot(a).trail, undefined)
})
test('Fog returns very gradually, exploration bits survive and revisiting refreshes only nearby blocks', () => {
  const { g, a } = world(1)
  const { p } = a,
    chart = chartFor(p)
  const first = g.snapshot(a).survey
  assert.equal(mistOpacity(14, 0), 0)
  assert.ok(mistOpacity(35, 0) > mistOpacity(35, 100))
  assert.equal(mistOpacity(730, 100), 0.65)
  const key = blockIndex(
    chart,
    Math.floor((p.x - chart.left) / chart.cell),
    Math.floor((p.z - chart.top) / chart.cell),
  )
  const origin = { x: p.x, z: p.z }
  g.now += 60 * dayMs
  p.x += 200
  const other = g.snapshot(a).survey
  assert.equal(other.dates[key], undefined)
  Object.assign(p, origin)
  const after = g.snapshot(a).survey
  assert.equal(after.dates[key], after.day)
  const before = Buffer.from(first.mask, 'base64'),
    cells = Buffer.from(after.mask, 'base64')
  assert.ok(before.every((v, i) => (cells[i] & v) === v))
})
test('Recurring orders alternate real hunting grounds and non-repeating visits. No credit for the wrong kill', () => {
  const { g, a } = world(1, {})
  const p = a.p,
    n = patrons[0]
  g.handleOnboarding(a, { action: 'dismiss' })
  let hunts = 0
  for (let i = 0; i < 12; i++) {
    const q = { visit: true, item: 'wood', npc: n.id, count: 4, done: 4, reward: {}, speech: '' }
    variation(g, p, n, q, i)
    if (q.visit) {
      assert.notEqual(q.site.title, p.lastSites?.at(-1))
      p.lastSites = [q.site.title]
    }
    if (!q.hunt) continue
    hunts++
    const h = q.hunt
    assert.ok(g.db.spawns.some((o) => o.type === h.type && dist(o, h) < 1))
    p.quests = [q]
    p.bag.wood = 4
    assert.ok(!readyForReward(q, p.bag))
    assert.ok(questPins(g.snapshot(a)).some((o) => o.key === 'hunt'))
    g.quests.victory(p, { ...h, type: 'fox' })
    g.quests.victory(p, { ...h, x: h.x + 100 })
    assert.equal(h.kills, 0)
    for (let j = 0; j < h.count; j++)
      g.hit(p, { x: h.x, z: h.z, type: h.type, hp: 1, id: 'quarry' + j, seconds: 10 }, 5)
    assert.ok(readyForReward(q, p.bag))
    assert.ok(questPins(g.snapshot(a)).some((o) => o.key === 'return'))
    p.lastHunt = h.type
    p.quests = []
  }
  assert.equal(hunts, 6)
})
test('All 47 skills have an activation mode, a training path, a linked stat and a practice counter', () => {
  const { a } = world(1)
  assert.equal(Object.keys(catalog).length, 47)
  for (const [key, [name, stat, desc]] of Object.entries(catalog)) {
    assert.ok(['Aktiv', 'Begleitend'].includes(skillMode(key)), name)
    assert.ok(desc.length > 24 && stat in a.p.stats, name)
    train(a.p, key)
    const points = pointsFor(key,0)
    assert.equal(rank(a.p, key), points >= 21 ? 1 : 0)
    assert.equal(a.p.practice[key], points >= 21 ? 0 : points)
  }
})
test('A cooldown fills clockwise, including the longer PvP self heal, and clears on expiry', () => {
  const p = { cooldowns: { heal: 10000 }, healDelay: 9 }
  let value, active
  const button = {
    style: { setProperty: (name, v) => (value = v) },
    classList: { toggle: (k, v) => (active = v) },
  }
  cooldownDial(button, p, 'heal', 5500)
  assert.equal(value, '0.5turn')
  assert.equal(active, true)
  cooldownDial(button, p, 'heal', 10000)
  assert.equal(active, false)
})
test('The market practice lock consumes one pick, pays nothing, and is unavailable in the wild', () => {
  const { g, a, send } = world(1),
    p = a.p
  p.bag.lockpick = 3
  const before = p.bag.gold
  send(a, 'skill', { skill: 'locks' })
  assert.equal(p.bag.lockpick, 3)
  Object.assign(p, { x: 6, z: -2 })
  assert.ok(opportunities(g.snapshot(a)).some((v) => v.item === 'locks'))
  send(a, 'skill', { skill: 'locks' })
  send(a, 'skill', { skill: 'locks' })
  assert.equal(p.bag.lockpick, 2)
  assert.equal(p.bag.gold, before)
  assert.equal(p.practice.locks, 6)
})

test('Sleight-of-hand tricks train stealing peacefully without PvP, gold, karma or bounty, enforce cooldown and block combat', () => {
  const { g, a, send } = world(1, { spawns: [], rules: { pvp: false } }),
    p = a.p
  // Works inside safe town even when PvP is disabled.
  Object.assign(p, { x: 0, z: 0 })
  const goldBefore = p.bag.gold
  const karmaBefore = p.karma
  const bountyBefore = p.bounty
  assert.ok(opportunities(g.snapshot(a)).some((v) => v.op === 'skill' && v.item === 'steal'))
  assert.equal(shortcut(p, 'skill.steal', g.now)?.skill, 'steal')
  assert.equal(matchVoiceCommand('Taschenspielertrick')?.skill, 'steal')
  assert.equal(matchVoiceCommand('Diebeskunst üben')?.skill, 'steal')

  send(a, 'skill', { skill: 'steal' })
  assert.equal(p.practice.steal, 2)
  assert.equal(p.bag.gold, goldBefore)
  assert.equal(p.karma, karmaBefore)
  assert.equal(p.bounty, bountyBefore)
  assert.ok(!opportunities(g.snapshot(a)).some((v) => v.op === 'skill' && v.item === 'steal'))

  // Blocked during the 4 s cooldown.
  g.now += 2000
  send(a, 'skill', { skill: 'steal' })
  assert.equal(p.practice.steal, 2)

  // Available again after 4 s.
  g.now += 2500
  send(a, 'skill', { skill: 'steal' })
  assert.equal(p.practice.steal, 4)

  // Blocked during active combat outside town.
  Object.assign(p, { x: 60, z: 60 })
  g.now += 5000
  p.lastHit = g.now
  send(a, 'skill', { skill: 'steal' })
  assert.equal(p.practice.steal, 4)
})

test('Action cues require a successful action, follow visibility and never enter the save', () => {
  const { g, a, b, send } = world()
  const see = (viewer) => g.snapshot(viewer).entities.find((v) => v.id === a.p.id)?.activity
  Object.assign(a.p.bag, { fish: 3, herb: 3 })
  send(a, 'craft', { item: 'bread' })
  assert.equal(see(a), undefined)
  b.p.fire = { x: a.p.x + 1, z: a.p.z, until: g.now + 10000 }
  send(a, 'craft', { item: 'bread' })
  assert.equal(see(a).kind, 'cooking')
  assert.deepEqual(see(b), see(a))
  assert.ok(!('activity' in a.p))
  a.p.invisibleUntil = g.now + 500
  assert.equal(see(b), undefined)
  assert.equal(see(a).kind, 'cooking')
  g.now += 1000
  assert.equal(see(b).kind, 'cooking')
  g.now += 1500
  assert.equal(see(b), undefined)
  send(a, 'skill', { skill: 'map' })
  assert.equal(see(b).kind, 'map')
  send(a, 'act', { key: 1 })
  assert.equal(see(b), undefined)
  g.now += 1000
  assert.equal(see(a), undefined)
})
test('Feeding turns an active companion, picks the height for this species and ends automatically', () => {
  const { g, a, b, send } = world()
  a.p.pets = ['wolf']
  a.p.bag.fish = 2
  g.tick(0.05, g.now + 50)
  send(a, 'skill', { skill: 'vet' })
  const since = g.now
  for (let i = 0; i < 10; i++) g.tick(0.05, g.now + 50)
  const pair = g.snapshot(b).entities
  assert.equal(pair.find((o) => o.id === a.p.id).activity.animal, 'wolf')
  const pet = pair.find((o) => o.pet)
  assert.equal(pet.feeding, since)
  assert.ok(Math.abs(Math.atan2(a.p.x - pet.x, a.p.z - pet.z) - pet.a) < 0.001)
  g.now += 2000
  assert.equal(g.snapshot(a).entities.find((o) => o.pet).feeding, undefined)
  assert.ok(a.p.petProgress[0].until > g.now)
})
test('Singing and instrument cues are exclusive, stealth stays crouched after its entry gesture', () => {
  const { g, a, b, send } = world()
  const actor = () => g.snapshot(b).entities.find((o) => o.id === a.p.id)
  for (const item of ['voice', 'lute', 'flute']) {
    if (item !== 'voice') a.p.bag[item] = 1
    send(a, 'instrument', { item })
    send(a, 'skill', { skill: 'music' })
    assert.equal(actor().activity.kind, item)
  }
  g.now += 3000
  send(a, 'skill', { skill: 'hide' })
  assert.equal(actor().activity.kind, 'hide')
  g.now += 2000
  assert.ok(actor().sneaking > g.now)
  assert.equal(actor().activity, undefined)
})
test('A failed ignition still strikes tinder, but does not permit baking', () => {
  const { g, a, send } = world(1)
  Object.assign(a.p, { x: 0, z: -25 })
  a.p.bag.wood = 4
  g.rules.weather = 'storm'
  g.campRoll = () => 0.999
  send(a, 'camp')
  assert.equal(a.activity.kind, 'firemaking')
  assert.equal(g.canCook(a.p), false)
  assert.equal(a.p.bag.wood, 2)
  g.now += 2000
  g.campRoll = () => 0
  send(a, 'camp')
  assert.equal(a.activity.start, g.now)
  assert.equal(g.canCook(a.p), true)
})

test('Sleep is on the first skills page at an own fire, in towns and inns and only with a usable guest bed', () => {
  const game = new Game({ spawns: [] })
  const p = game.create('a', 'Alva')
  const s = game.login('a', () => {})
  const now = game.now
  Object.assign(p, { x: 0, z: -25, lastHit: 0, lastAttack: 0, engagedUntil: 0 })
  Object.assign(p.bag, { meat: 5, herb: 5, grain: 5, fish: 5, wood: 5 })
  const shown = (extra = {}) => opportunities({ ...game.snapshot(s), canCook: true, ...extra })
    .slice(0, 5).some(row => row.op === 'sleep')
  assert.equal(shown(), false)
  p.fire = { x: 3, z: -25, until: now + 5000 }
  assert.equal(shown(), true)
  assert.equal(shown({ duel: {} }), false)
  assert.equal(shown({ combat: 1 }), false)
  p.fire.x += 0.1
  assert.equal(shown(), false)
  p.fire.x = p.x
  p.fire.until = now
  assert.equal(shown(), false)
  Object.assign(p, { x: 0, z: 0 })
  assert.equal(shown(), true)
  const room = (room, home) => shown({ me: { ...p, room }, homes: [home] })
  assert.equal(room({ royal: true }), true)
  assert.equal(room({ venue: 'inn' }), true)
  const home = { id: 'guest', key: true, wear: 0, items: { stove: 1 }, free: 1 }
  assert.equal(room({ id: home.id }, home), true)
  for (const change of [{ key: false }, { wear: 4 }, { free: 0 }, { items: {} }, { id: 'other' }])
    assert.equal(room({ id: home.id }, { ...home, ...change }), false)
  for (const blocked of ['death', 'trip', 'jail'])
    assert.equal(shown({ me: { ...p, [blocked]: {} } }), false)
})

test('Lagerfeuer bleibt auf der ersten Seite mit Holzstand und Sperrgrund bis zum Entzünden', () => {
  const g = new Game({spawns: []})
  const p = g.create('camp', 'Saline')
  const s = g.login('camp', () => {})
  Object.assign(p, {x: 0, z: -25})
  const row = (extra = {}) => opportunities({...g.snapshot(s), ...extra}).slice(0, 5).find(v => v.op === 'camp')
  delete p.bag.wood
  assert.ok(row().disabled)
  assert.equal(row().wood, 0)
  p.bag.wood = 1
  assert.equal(row().wood, 1)
  p.mount = 'horse'
  assert.equal(row().issue,'Steige zuerst ab.')
  p.mount = null
  assert.ok(row().disabled)
  p.bag.wood = 3
  assert.equal(row({combat: 500}).issue, 'Im Kampf')
  assert.equal(row({cool: 250}).issue, 'Noch nicht bereit')
  assert.equal(row({duel: {}}), undefined)
  assert.equal(row().disabled, false)
  g.campRoll = () => 0
  g.handle(s,{op:'camp'})
  assert.equal(p.bag.wood,1)
  assert.equal(row(),undefined)
  assert.equal(opportunities(g.snapshot(s))[0].op,'sleep')
})

import { landscapeName } from '../client/land.js'
test('Nordfrost · nach dem Absteigen mit 717 Holz direkt ein Feuer entzünden', () => {
  const g = new Game({spawns: []}, {martial: true})
  const p = g.create('test', 'Saline')
  const s = g.login('test', () => {})
  Object.assign(p, {x: 0, z: -246, mount: 'frostmare', steeds: ['frostmare']})
  p.bag.wood = 717
  assert.equal(landscapeName(p),'Nordfrost')
  const first = op => opportunities(JSON.parse(JSON.stringify(g.snapshot(s)))).slice(0,5).find(v=>v.op===op)
  assert.equal(first('camp').issue, 'Steige zuerst ab.')
  g.handle(s,{op:'ride'})
  for(let i=0;i<26;i++)g.tick(.05,g.now+50)
  assert.equal(p.mount,null)
  assert.equal(first('camp').disabled,false)
  g.campRoll = () => 0
  g.handle(s,{op:first('camp').op})
  assert.equal(p.bag.wood,715)
  assert.ok(first('sleep'))
  Object.assign(p, {x:0,z:0})
  assert.equal(first('camp'),undefined)
  assert.equal(first('sleep').hint,'Hier ohne Feuer möglich')
})
