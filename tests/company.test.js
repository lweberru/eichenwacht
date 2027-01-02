import { warmup } from '../client/recovery.js'
import { guideHome, guideMate, journeyLabel, route, follow } from '../client/visits.js'
import { partyPins } from '../client/partyMap.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { ranking, camp, ageSkills, sleep } from '../server/survival.js'
import { campChance, recovery } from '../client/survival.js'
import { objects, nearby, dist, clear, localObjects, revivalPoint, safe } from '../client/world.js'
import { zones } from '../client/provinces.js'
import { train, exercises } from '../client/progression.js'
import { depthAt, floors, species } from '../client/depths.js'
import { strength } from '../server/frontier.js'
import { narrator } from '../client/speech.js'
import { orientation } from '../client/camera.js'
import { complete } from '../client/labyrinth.js'

function setup() {
  const g = new Game()
  const [a, b, c] = ['Ada', 'Bela', 'Cara'].map((key, i) => {
    const p = g.create(key, key)
    Object.assign(p, { z: -25, x: i })
    return g.login(key, () => {})
  })
  function op(s, op, data = {}) {
    g.now += 2000
    g.handle(s, { op, ...data })
  }
  const team = (s, action, id) => op(s, 'team', { action, id })
  function invite() {
    team(a, 'create')
    team(a, 'invite', b.p.id)
    team(b, 'accept', b.invite.id)
    assert.equal(b.p.team, a.p.team)
  }
  return { g, a, b, c, team, invite, op }
}

test('A group protects members from friendly fire and theft, validates healing and splits automatic loot', () => {
  const { g, a, b, c, op, invite } = setup()
  invite()
  assert.deepEqual(Object.keys(g.snapshot(a).party.members[1]).sort(), [
    'away',
    'effects',
    'hp',
    'id',
    'max',
    'name',
    'online',
    'position',
  ])
  const id = b.p.id
  op(a, 'act', { key: 1, id })
  op(a, 'weapon', { item: 'magic' })
  op(a, 'cast', { spell: 'fire', id })
  op(a, 'steal', { id })
  g.hurt(b.p, 500, a.p)
  assert.equal(b.p.hp, 100)
  assert.equal(b.p.bag.gold, 10)
  assert.equal(a.p.mp, 125)
  c.p.hp = b.p.hp = 20
  op(a, 'cast', { spell: 'heal', id: c.p.id })
  b.p.x = a.p.x + 33
  op(a, 'cast', { spell: 'heal', id })
  assert.equal(a.p.mp, 125)
  b.p.x = 1
  op(a, 'cast', { spell: 'heal', id })
  assert.equal(b.p.hp, 48)
  assert.equal(a.p.mp, 113)
  assert.equal(a.p.bag.herb, 1)
  const m = g.mobs.find((o) => o.type === 'wolf')
  Object.assign(m, { x: 1, z: -25 })
  g.shareRoll = () => 0.75
  g.hit(a.p, m, Math.floor(m.hp / 3))
  g.hit(b.p, m, Math.floor(m.hp / 2))
  g.hit(a.p, m, 1000)
  assert.equal(c.p.bag.gold, 10)
  assert.equal(b.p.bag.gold, 14)
  assert.equal(a.p.bag.gold, 15)
  assert.equal(a.p.bag.ore, 1)
  assert.ok(!b.p.bag.ore)
  assert.equal(g.db.loot.length, 0)
})
test('Invites expire, cannot be forged, and only the persisted leader can remove others', () => {
  const { g, a, b, c, team, invite } = setup()
  invite()
  team(a, 'invite', c.p.id)
  const key = c.invite.id
  team(c, 'accept', 'forged')
  assert.ok(!c.p.team)
  g.now += 46000
  team(c, 'accept', key)
  assert.ok(!c.p.team)
  team(b, 'remove', a.p.id)
  assert.equal(a.p.team, b.p.team)
  team(a, 'transfer', b.p.id)
  const copy = new Game(structuredClone(g.db))
  const s = copy.login('Bela', () => {})
  assert.equal(copy.teams.members(s.p)[0].id, b.p.id)
  copy.handle(s, { op: 'team', action: 'remove', id: a.p.id })
  assert.ok(!copy.db.players.Ada.team)
})
test('Death survives a disconnect, leaves no duplication path and grants only the chosen outcome', () => {
  const { g, a, op } = setup()
  const p = a.p
  p.skills = { archery: 70, magic: 40, wood: 2, ore: 1 }
  Object.assign(p.bag, { bow4: 1 })
  p.weapon = 'archery'
  g.die(p)
  const id = p.death.id
  op(a, 'move', { dx: 1, dz: 0 })
  op(a, 'revive', { id: 'forged', choice: 'keep' })
  assert.equal(a.dx, 0)
  assert.equal(g.db.loot.length, 0)
  assert.equal(p.hp, 0)
  g.leave(a)
  const copy = new Game(structuredClone(g.db))
  const s = copy.login('Ada', () => {})
  const q = s.p
  assert.equal(q.death.id, id)
  q.bag.gold = 17
  copy.handle(s, { op: 'revive', choice: 'keep', id })
  assert.deepEqual(q.skills, { archery: 70, magic: 40, wood: 2, ore: 1 })
  assert.equal(q.bag.gold, 27)
  assert.equal(q.weapon, 'blade')
  assert.equal(q.bag.bow4, 1)
  assert.equal(q.hp, 100)
  assert.equal(copy.db.loot.length, 0)
  q.z = -29
  copy.die(q)
  copy.handle(s, { op: 'revive', choice: 'keep', id })
  assert.ok(q.death)
  const msg = { op: 'revive', choice: 'drop', id: q.death.id }
  copy.handle(s, msg)
  copy.handle(s, msg)
  assert.equal(copy.db.loot.length, 1)
  const [bag] = copy.db.loot
  assert.equal(bag.z, -29)
  assert.equal(bag.bag.gold, 27)
  assert.equal(bag.until, copy.now + 600000)
  assert.equal(q.skills.magic, 40)
  assert.deepEqual(q.bag, {})
})
test('Every protected settlement, ward and port offers a dry, walkable resurrection site', () => {
  for (const zone of zones) {
    const point = revivalPoint(zone)
    assert.equal(dist(point, zone), 0)
    assert.ok(point.name.includes(zone.quarter || zone.name))
    assert.ok(safe(point) && clear(point, nearby(point)), point.name)
  }
  assert.equal(revivalPoint({ x: -522, z: -130 }).name, 'Weidenbrück')
  assert.equal(revivalPoint({ x: 224, z: 170 }).name, 'Dornhafen · Salzhöfe')
})
test('A pending death after a restart uses the original death site and ignores client coordinates', () => {
  const { g, a } = setup()
  Object.assign(a.p, { x: 200, z: -195 })
  assert.ok(!safe(a.p))
  g.die(a.p)
  const id = a.p.death.id
  const point = revivalPoint(a.p.death)
  assert.equal(point.name, 'Hafen Eisbucht')
  Object.assign(a.p, { x: 0, z: 0 })
  const copy = new Game(structuredClone(g.db))
  const messages = []
  const s = copy.login('Ada', (m) => messages.push(m))
  copy.handle(s, { op: 'revive', choice: 'keep', id, x: -492, z: -44 })
  assert.equal(dist(s.p, point), 0)
  assert.ok(messages.some((m) => m.reset && m.log.includes(point.name)))
  assert.equal(copy.db.loot.length, 0)
})
test('Both death choices return to the same protected dungeon entrance and leave drops at the fall', () => {
  const { g, a, op } = setup()
  for (const d of floors) {
    const death = { x: d.x, z: 7 }
    for (const choice of ['keep', 'drop']) {
      Object.assign(a.p, death)
      a.p.bag.gold = 13
      g.die(a.p)
      op(a, 'revive', { choice, id: a.p.death.id })
      assert.equal(depthAt(a.p), d)
      assert.ok(safe(a.p) && clear(a.p, nearby(a.p)))
      assert.equal(a.p.z, 24)
      if (choice === 'keep') assert.equal(a.p.bag.gold, 13)
      else assert.equal(dist(g.db.loot.at(-1), death), 0)
    }
  }
  assert.equal(g.db.loot.length, floors.length)
})
test('All nine dungeon floors have connected walkable routes to every spawn, trap, chest, seal and stair', () => {
  assert.equal(floors.length, 9)
  const g = new Game()
  for (const d of floors) {
    const queue = [{ x: d.x, z: 24 }]
    const seen = new Set()
    const key = (p) => p.x + ',' + p.z
    for (const p of queue) {
      for (const [x, z] of [
        [-1, 0],
        [1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const q = { x: p.x + x, z: p.z + z }
        if (seen.has(key(q)) || !clear(q, nearby(q))) continue
        seen.add(key(q))
        queue.push(q)
      }
    }
    for (const o of localObjects(d, 80)) {
      if (o.gate) {
        assert.ok(!queue.some((p) => dist(p, o) < 2.45), d.hall + ' locked ' + o.id)
        continue
      }
      assert.ok(
        queue.some((p) => dist(p, o) < (o.type === 'abutment' ? o.r + 1.4 : 2.1)),
        d.hall + ' ' + o.title,
      )
    }
    for (const [x, z] of [...d.traps, ...d.chests, ...d.treasure])
      assert.ok(seen.has(key({ x: d.x + x, z })), d.hall + ' ' + x + ',' + z)
    const mobs = g.mobs.filter((m) => depthAt(m) === d)
    for (const m of mobs) assert.ok(seen.has(key(m)), d.hall + ' ' + m.id)
    assert.equal(mobs.length, d.packs.length)
  }
  const power = [...floors]
    .sort((a, b) => a.grade - b.grade)
    .map((d) => strength({ ...d, type: 'spider' }))
  assert.ok(power.every((v, i) => !i || v.max >= power[i - 1].max))
  assert.ok(power.at(-1).max > power[0].max)
  assert.equal(power[0].max, species.spider.hp)
})
test('Sigils unlock the stairs for allies on that floor, the vault also requires a dead warden', () => {
  const { g, a, b, invite, op } = setup()
  invite()
  const p = a.p
  const use = (o) => {
    Object.assign(p, { x: o.x, z: o.z + 1.6 })
    op(a, 'act', { key: 0, id: o.id })
  }
  for (const d of floors) {
    const local = localObjects(d, 80)
    const end = local.find((o) => o.down || o.vault)
    b.p.x = d.x
    b.p.z = 24
    p.bag.lockpick = 1
    use(end)
    assert.equal(depthAt(p), d)
    assert.equal(p.bag.lockpick, 1)
    for (const seal of local.filter((o) => o.type === 'seal')) use(seal)
    assert.ok(complete(p, d) && complete(b.p, d))
    use(end)
    if (d.stair) {
      assert.equal(depthAt(p).x, d.next)
      use(localObjects(p, 6).find((o) => o.type === 'portal'))
      assert.equal(depthAt(p), d)
      assert.ok(clear(p, nearby(p)))
    } else {
      assert.equal(p.bag.lockpick, 1)
      const n = p.bag.core || 0
      for (const m of g.mobs)
        if ((m.type === 'warden' || species[m.type]?.dungeonBoss) && depthAt(m) === d) m.hp = 0
      use(end)
      assert.equal(p.bag.core, n + 1)
      assert.ok(!p.bag.lockpick)
    }
  }
})
test('Dungeon warning is avoidable and applies damage only after the indicated delay', () => {
  const { g, a } = setup()
  const d = floors.find((d) => d.grade === 5)
  const [x, z] = d.traps[0]
  Object.assign(a.p, { x: d.x + x, z })
  g.hazards.tick()
  const hazard = g.snapshot(a).warnings[0]
  assert.ok(hazard.until > g.now)
  assert.equal(a.p.hp, 100)
  a.p.x = d.x
  a.p.z = 24
  g.now = hazard.until
  g.hazards.tick()
  assert.equal(a.p.hp, 100)
  const boss = g.mobs.find((m) => m.type === 'warden' && depthAt(m) === d)
  Object.assign(a.p, { x: boss.x, z: boss.z })
  g.hazards.challenge(boss, a.p)
  g.now += 2000
  g.hazards.tick()
  assert.ok(a.p.hp < 100 && a.p.slow > g.now)
})
test('Ranking includes offline characters and scores only usable active equipment and distinct spells', () => {
  const { g, a, b } = setup()
  b.p.z = 0
  g.leave(b)
  assert.deepEqual(
    ranking(g).map((q) => q.place),
    [1, 1, 1],
  )
  const total = () => ranking(g).find((q) => q.name === 'Ada').total
  const before = total()
  a.p.bag.bow4 = 2
  a.p.weapon = 'archery'
  a.p.equipment.ranged = 'bow4'
  assert.equal(total(), before)
  a.p.skills.archery = 70
  assert.equal(total(), before + 70 + 75)
  a.p.book.push('ice', 'ice')
  assert.equal(total(), before + 70 + 75 + 12)
  assert.equal(ranking(g)[0].name, 'Ada')
  const other = ranking(g)[1]
  assert.equal(other.online, false)
  assert.deepEqual(Object.keys(other).sort(), [
    'ability',
    'gear',
    'karma',
    'magic',
    'name',
    'online',
    'place',
    'total',
  ])
})
test('Waking time marks only untrained skills as rusty and keeps every earned rank', () => {
  const { g, a } = setup()
  const p = a.p
  train(p, 'wood')
  assert.equal(p.practice.wood, 6)
  p.practice.wood = 0
  p.skills.wood = 80
  p.skills.ore = 80
  ageSkills(g, p, 2399 * 60)
  train(p, 'wood')
  ageSkills(g, p, 60)
  assert.equal(p.skills.ore, 80)
  assert.equal(p.skills.wood, 80)
  for (let i = 6; i < exercises(80); i += 6) train(p, 'wood')
  assert.equal(p.skills.wood, 81)
  const db = structuredClone(g.db)
  const copy = new Game(db)
  assert.equal(warmup(copy.db.players.Ada, 'ore').ready, true)
  assert.equal(warmup(copy.db.players.Ada, 'wood'), undefined)
  assert.ok(exercises(90) > exercises(50) && exercises(50) > exercises(10))
})
test('Rest needs a live nearby fire outside town, bad weather impedes ignition and losing the connection leaves one attackable figure', () => {
  const { g, a, b } = setup()
  const p = a.p
  assert.equal(sleep(g, a), false)
  assert.ok(campChance(p, 'sun') > campChance(p, 'rain'))
  p.bag.wood = 4
  const pay = (p, cost) => {
    p.bag.wood -= cost.wood
    return true
  }
  g.rules.weather = 'storm'
  camp(g, a, pay, () => 0.5)
  assert.equal(p.skills.firemaking, 1)
  assert.equal(p.practice.firemaking, 0)
  assert.ok(!p.fire)
  g.rules.weather = 'sun'
  camp(g, a, pay, () => 0.5)
  assert.ok(p.fire)
  assert.equal(p.bag.wood, 0)
  p.x += 6
  assert.equal(sleep(g, a), false)
  p.x -= 6
  g.hurt(p, 5, b.p)
  assert.equal(sleep(g, a), false)
  g.leave(a)
  const away = g.online.get(p.id)
  assert.ok(away.away)
  g.hurt(p, 5, b.p)
  assert.equal(p.hp, 90)
  const copy = new Game(structuredClone(g.db))
  assert.ok(copy.online.get(p.id).away)
  const s = copy.login('Ada', () => {})
  assert.equal(
    copy.login('Ada', () => {}),
    null,
  )
  copy.now += 13000
  assert.ok(sleep(copy, s))
  copy.leave(s, true)
  assert.ok(!new Game(structuredClone(copy.db)).online.has(p.id))
  g.die(p)
  assert.equal(g.online.has(p.id), false)
  assert.ok(g.login('Ada', () => {}).p.death)
})
test('Resource recovery and direction of a falling tree persist for all players across a restart', () => {
  const { g, a, op } = setup()
  for (const [type, key] of [
    ['tree', 4],
    ['rock', 5],
    ['herb', 0],
  ]) {
    const node = objects.find((o) => o.type === type)
    Object.assign(a.p, { x: node.x + 1.5, z: node.z })
    for (let n = 0; n < (key ? 5 : 2); n++) op(a, 'act', { key, id: node.id })
    assert.equal(g.spent[node.id], g.now + recovery[type])
    if (type === 'tree') assert.equal(g.timber[node.id].angle, -Math.PI / 2)
  }
  const copy = new Game(structuredClone(g.db))
  assert.deepEqual(copy.spent, g.spent)
  assert.deepEqual(copy.timber, g.timber)
  assert.ok(recovery.rock > recovery.tree && recovery.tree > recovery.herb && recovery.herb >= 300000)
})
test('Saved opt-outs persist independently, local German voices take priority and mute silences speech', () => {
  const lines = []
  const voice = narrator({
    localStorage: { getItem: () => JSON.stringify({ npc: false, own: false }) },
    SpeechSynthesisUtterance: class {
      constructor(text) {
        this.text = text
      }
    },
    speechSynthesis: {
      speak: (l) => lines.push(l),
      cancel: () => {},
      getVoices: () => [
        { lang: 'de-DE', localService: false },
        { lang: 'de-DE', localService: true },
      ],
    },
  })
  voice.speak('npc', 'Nein')
  voice.options.own = true
  voice.speak('own', 'Guten Morgen')
  voice.speak('npc', 'Aus')
  voice.options.npc = true
  voice.speak('npc', 'Sei gegrüßt', 'alrik')
  voice.mute(true)
  voice.speak('own', 'Stumm')
  assert.deepEqual(
    lines.map((l) => l.text),
    ['Guten Morgen', 'Sei gegrüßt'],
  )
  assert.ok(lines.every((l) => l.voice.localService))
})
test('Ground picking and steering remain inverse to screen axes for every camera quadrant', () => {
  for (let angle = -180; angle <= 180; angle += 15)
    for (const tilt of [30, 45, 80]) {
      const axis = orientation(angle, tilt)
      const { dx, dz } = axis.ground(1, 2)
      assert.ok(Math.abs(axis.horizontal(dx, dz) - 1) < 1e-8)
      assert.ok(Math.abs(axis.depth(dx, dz) - 2) < 1e-8)
    }
})

test('Team positions stay private, track active players beyond sight and vanish with stealth or a leave', () => {
  const { g, a, b, c, invite, team } = setup()
  invite()
  const snap = () => g.snapshot(a).party
  const locate = () => snap().members.find((m) => m.id === b.p.id)?.position
  Object.assign(b.p, { x: 220, z: 80 })
  assert.ok(!g.snapshot(a).entities.some((e) => e.id === b.p.id))
  assert.deepEqual([locate().x, locate().z], [220, 80])
  assert.ok(!g.snapshot(c).party)
  const saved = g.db.atlases[a.p.id][0]
  guideMate(b.p.id)
  assert.match(journeyLabel(a.p, g.now, snap()), /Bela · SO/)
  b.p.x = -150
  assert.match(journeyLabel(a.p, g.now, snap()), /Bela · SW/)
  for (const k of ['invisibleUntil', 'hidden', 'death', 'jail']) {
    b.p[k] = g.now + 1000
    assert.equal(locate(), undefined)
    delete b.p[k]
  }
  b.away = true
  assert.equal(locate(), undefined)
  assert.equal(journeyLabel(a.p, g.now, snap()), '')
  assert.equal(route, undefined)
  b.away = false
  assert.equal(g.db.atlases[a.p.id][0], saved)
  team(b, 'leave')
  assert.equal(locate(), undefined)
  assert.ok(!g.snapshot(b).party)
})

test('Team navigation shows the appropriate gate or stairs, never coordinates in an unrelated interior', () => {
  const { g, a, b, invite } = setup()
  invite()
  const locate = () => g.snapshot(a).party.members[1].position
  Object.assign(b.p, { x: 900, z: 5 })
  assert.equal(locate().x, 0)
  assert.equal(locate().z, 30)
  assert.match(locate().via, /Aschengruft · Ebene 2/)
  Object.assign(a.p, { x: 500, z: 5 })
  assert.equal(locate().via, 'Zur Treppe')
  Object.assign(a.p, { x: 900, z: 9 })
  assert.equal(locate().x, 900)
  assert.equal(locate().via, undefined)
  Object.assign(b.p, { x: 100, z: -100 })
  assert.equal(locate().via, 'Zum Ausgang')
  Object.assign(a.p, { x: 5, z: 9 })
  g.db.homes.push({ id: 'cabin', x: -70, z: -52, guests: [] })
  Object.assign(b.p, { x: 2201, z: -1, room: { x: 2200, id: 'cabin', size: 0 } })
  assert.deepEqual(locate(), { x: -70, z: -52, via: 'Hauseingang' })
  Object.assign(a.p, { x: 2200, z: 0, room: { x: 2200, id: 'cabin', size: 0 } })
  assert.equal(locate().x, 2201)
  delete b.p.room
  Object.assign(b.p, { x: -70, z: -52 })
  assert.equal(locate().via, 'Ins Freie')
})
test('Home guidance uses the owner only, survives a dungeon visit and restores the quest when reached', () => {
  follow()
  const p = { id: 'a', x: 0, z: 0 },
    home = { id: 'h', owner: 'a', x: -70, z: -52 }
  guideHome({ id: 'b' }, home)
  assert.equal(route, undefined)
  guideHome(p, home)
  assert.equal(journeyLabel(p, 1), 'Mein Haus · NW · 87 m')
  assert.match(journeyLabel({ ...p, x: 500, z: 10 }, 1), /Zum Ausgang/)
  assert.match(journeyLabel({ ...p, x: -70, z: -47.7 }, 1), /erreicht/)
  assert.equal(route, undefined)
})
test('Four distant or overlapping teammate pins stay legible within both charts', () => {
  const player = { id: 0, x: 0, z: 0 }
  for (const full of [true, false]) {
    const width = full ? 900 : 380
    const project = (n) => width / 2 + n
    for (const x of [0, 20, 900, -900]) {
      const group = Array.from({ length: 5 }, (_, id) => ({ id, position: { x, z: x } }))
      const pins = partyPins(group, project, project, width, player, full)
      assert.equal(pins.length, 4)
      for (const p of pins) {
        assert.ok(p.x > p.r && p.y > p.r && p.x < width - p.r && p.y < width - p.r)
        assert.ok(pins.every((q) => q === p || Math.hypot(p.x - q.x, p.y - q.y) > 2 * p.r))
      }
    }
  }
})

test('Ranking pages keep world ties across pages and locate the actual row even for shared ranks', () => {
  const { g, a, op } = setup()
  const responses = []
  a.send = packet => responses.push(packet)
  for (let i=0; i<49; i++) {
    const p = g.create('guest'+i, 'Adalbert '+String(i).padStart(2,'0'))
    p.skills.archery = 5
    p.automated = i%2 === 0
  }
  g.db.players.guest48.name = 'Äneas Weiß'
  op(a,'ranking',{ page:2, serial:4 })
  const second = responses.at(-1)
  assert.equal(second.ranking.length,20)
  assert.equal(second.standings.total,52)
  assert.equal(second.standings.online,3)
  assert.equal(second.standings.pages,3)
  assert.equal(second.standings.serial,4)
  assert.ok(second.ranking.every(row => row.place === 1))
  assert.equal(second.standings.place,50)
  op(a,'ranking',{ query:'  ANEAS WEISS ', type:'ai', page:999 })
  assert.deepEqual(responses.at(-1).ranking.map(q=>q.name),['Äneas Weiß'])
  assert.equal(responses.at(-1).standings.page,1)
  op(a,'ranking',{ type:'human', online:true })
  assert.deepEqual(responses.at(-1).ranking.map(q=>q.place),[50,50,50])
  op(a,'ranking',{ type:'ai', online:true })
  assert.equal(responses.at(-1).standings.matches,0)
  assert.deepEqual(responses.at(-1).ranking,[])
  op(a,'ranking',{ mine:true, query:'abc', type:'ai' })
  assert.equal(responses.at(-1).standings.page,3)
  assert.equal(responses.at(-1).ranking.length,12)
  assert.ok(responses.at(-1).ranking.some(q=>q.name === 'Ada'))
  op(a,'ranking',{ page:-1, type:'oops', query:{}, serial:[] })
  assert.equal(responses.at(-1).standings.page,1)
  assert.equal(responses.at(-1).standings.serial,0)
  assert.equal(responses.at(-1).ranking.length,20)
})

import { heroProfile } from '../server/heroProfiles.js'
test('Profile · Freigaben gehören der eigenen Figur, Ausnahmen und Entzug gelten auch im Team', () => {
  const {g,a,b,c,invite,team} = setup()
  const accounts = g.db.accounts = {}
  for (const [s,key] of [[a,'Ada'],[b,'Bela'],[c,'Cara']]) accounts[s.p.id] = {id:s.p.id,chars:[key]}
  let saved = 0
  const read = (s,q,change) => heroProfile(g, accounts[s.p.id], s, {id:q.p.id,change,admin:true,access:2},()=>saved++)
  a.p.mastery = {plan:{frost:42}}
  invite()
  for (const key of ['mastery','model','equipped','private','settings']) assert.ok(!(key in read(b,a)))
  assert.equal(g.snapshot(b).party.members.find(x=>x.id===a.p.id).specialties,undefined)
  assert.equal(read(a,a,{scope:'team',value:1}).settings.team,1)
  assert.deepEqual(read(b,a).mastery.plan,{frost:42})
  assert.equal(read(b,a).equipped,undefined)
  assert.equal(read(c,a).access,0)
  assert.equal(read(a,b,{scope:'person',id:b.p.id,value:0}).grant,0)
  assert.equal(read(b,a).access,0)
  assert.equal(read(a,b,{scope:'person',id:b.p.id,value:null}).grant,null)
  assert.equal(read(b,a).access,1)
  team(b,'leave')
  assert.equal(read(b,a).access,0)
  a.p.guild=b.p.guild='guild'
  read(a,a,{scope:'guild',value:2})
  assert.ok(Array.isArray(read(b,a).equipped))
  assert.equal(read(b,a).private,undefined)
  delete b.p.guild
  delete a.p.guild
  assert.equal(read(b,a).access,0)
  assert.equal(read(b,a,{scope:'everyone',value:3}).error,'invalid')
  assert.equal(saved,4)
  assert.equal(g.snapshot(a).me.sharing,undefined)
  const copy = new Game(JSON.parse(JSON.stringify(g.db)))
  assert.equal(copy.db.players.Ada.sharing.team,1)
  accounts[b.p.id].admin=true
  assert.deepEqual(read(b,a).private.bag,a.p.bag)
  assert.equal(heroProfile(g,{...accounts[b.p.id]},b,{id:a.p.id}).error,'missing')
})
