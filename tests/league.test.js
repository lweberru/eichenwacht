import test from 'node:test'
import assert from 'node:assert/strict'
import { leagueView } from '../client/leaguePanel.js'
import { setLanguage } from '../client/i18n.js'
import { gameMaster } from '../server/gm.js'
import { courtWaypoint } from '../server/courtPath.js'
import { swimming } from '../client/land.js'
import { altitude } from '../client/relief.js'
import { Game } from '../server/game.js'
import { maxima } from '../client/progression.js'
import { spells, move, nearby, clear } from '../client/world.js'
import { clearShot } from '../client/cover.js'
import { buildCourt } from '../client/arenaScene.js'
import { rooms, division, leagueLock, fits } from '../client/arenaRooms.js'
import { usesLeft, availableSupply } from '../client/martial.js'
import { season, rollover, day, updateRating, initial, windowFor, table } from '../server/leagueRatings.js'

function setup(n = 1) {
  const g = new Game({ spawns: [] }, { martial: true, runecraft: true })
  const sides = ['North', 'South'].map((side) =>
    Array.from({ length: n }, (_, i) => {
      const k = side + i
      g.create(k, k)
      const out = []
      const s = g.login(k, (m) => out.push(m))
      s.out = out
      Object.assign(s.p, { guild: 'same', weapon: 'magic', bag: { wood: 4 }, book: Object.keys(spells) })
      delete s.p.artSupplies
      s.p.skills.magic = 85
      if (n > 1) {
        s.p.team = side
        ;(g.db.teams[side] ??= []).push(s.p.id)
      }
      return s
    }),
  )
  const all = sides.flat()
  const send = (s, action, options = {}) =>
    g.handle(s, { op: 'league', action, n, id: s.ticket?.id, pair: s.ticket?.pair?.id, ...options })
  function register() {
    for (const team of sides) {
      send(team[0], 'join')
      for (const q of team.slice(1)) send(q, 'accept')
    }
    g.duels.tick(0.05)
  }
  function begin() {
    register()
    for (const q of all) send(q, 'accept')
    const match = all[0].match
    assert.ok(match)
    const fighters = all.map((q) => match.players.get(q).fighter)
    return { match, fighters, arena: match.arena }
  }
  return { g, all, sides, send, begin, register, l: g.duels.league }
}

test('Liga · Waffenwahl nur vor Öffnung des Gitters, selbst nach längerer Kampfunterbrechung', () => {
  const { g, all, begin } = setup()
  const s = all[0]
  s.p.bag.sword = 1
  s.p.skills.blade = 85
  const {
    match,
    arena,
    fighters: [a],
  } = begin()
  const equip = { op: 'equip', item: 'sword', activate: true }
  g.now = arena.now = match.start - 1000
  assert.equal(g.duels.snapshot(s).combat, 0)
  g.handle(s, equip)
  assert.equal(a.p.weapon, 'blade')
  g.handle(s, { op: 'weapon', item: 'magic' })
  assert.equal(a.p.weapon, 'magic')
  for (const delay of [0, 30000]) {
    g.now = arena.now = match.start + delay
    assert.ok(g.duels.snapshot(s).combat > 0)
    assert.ok(arena.snapshot(a).combat > 0)
    g.handle(s, { op: 'weapon', item: 'blade' })
    assert.equal(a.p.weapon, 'magic')
    g.handle(s, equip)
    assert.equal(a.p.weapon, 'magic')
  }
  assert.equal(s.p.leagueStart, undefined)
})

test('Four low-cost mirrored courts have solid cover and two retractable gates', () => {
  for (const room of rooms) {
    const mesh = buildCourt(room.id)
    assert.equal(mesh.children.length, 2)
    assert.ok(mesh.children.reduce((sum, c) => sum + c.geometry.attributes.position.count / 3, 0) < 60000)
    mesh.update(-1)
    assert.ok(mesh.children[1].visible)
    mesh.update(710)
    assert.ok(!mesh.children[1].visible)
    mesh.release()
    for (const o of room.blocks) {
      assert.ok(room.blocks.some((b) => b.x + o.x === 2 * room.x && b.z + o.z === 2 * room.z))
      if (o.boundary) continue
      const a = { x: o.x - (o.r ?? o.hx) - 1, z: o.z },
        b = { x: o.x + (o.r ?? o.hx) + 1, z: o.z }
      if (!o.rim) assert.equal(clearShot({}, a, b), !!o.water)
    }
    const p = { x: room.x - 36, z: room.z }
    move(p, -40, 0, nearby(p))
    assert.ok(fits(room, p))
  }
})
test('Consent, timeout and server pause preserve the waiting opponent', () => {
  const { g, all, register, send, l } = setup()
  register()
  const [a, b] = all
  send(a, 'accept')
  assert.equal(a.match, undefined)
  g.now += 21000
  g.duels.tick(0.05)
  assert.ok(a.ticket && !a.ticket.pair && !b.ticket)
  l.setEnabled(false)
  assert.equal(l.queue.size, 0)
  send(b, 'join')
  assert.ok(!b.ticket)
})
test('Duplicated account, changed party, test character and unconfirmed members never enter', () => {
  const solo = setup()
  solo.g.db.accounts = { a: { id: 'a', chars: ['North0', 'South0'] } }
  solo.register()
  assert.ok(!solo.all[0].ticket.pair)
  const { g, all, send } = setup(2)
  send(all[0], 'join')
  send(all[2], 'join')
  g.duels.tick(0.05)
  assert.ok(!all[0].ticket.pair)
  g.db.teams.North.pop()
  g.db.testProfiles = { [all[2].p.id]: {} }
  g.now += 1000
  g.duels.tick(0.05)
  assert.equal(g.duels.league.queue.size, 0)
})
test('League supplies never touch originals. Travel and world spells cost nothing and do nothing', () => {
  const { g, all, begin, l, send } = setup()
  const before = structuredClone(all[0].p)
  const {
    match,
    arena,
    fighters: [a, b],
  } = begin()
  assert.equal(g.snapshot(all[0]).me.freeCombat, true)
  const p = a.p
  assert.ok(arena.canPvP(a.p, b.p))
  assert.equal(p.bag.potion, 2)
  assert.equal(availableSupply(p, 'arrow'), Infinity)
  assert.equal(usesLeft(p, spells.fire.cost), '∞')
  assert.equal(availableSupply(p, 'potion'), 2)
  assert.equal(availableSupply(before, 'arrow'), 0)
  g.handle(all[0], { op: 'cast', spell: 'ward' })
  assert.equal(p.ward, undefined)
  assert.equal(match.end - match.start, 180000)
  arena.now = g.now = match.start
  for (const spell of ['portal', 'recall', 'disguise', 'light', 'chorus', 'aegis']) {
    assert.ok(leagueLock(p, spell))
    assert.ok(!leagueLock(before, spell))
    g.handle(all[0], { op: 'cast', spell })
    assert.equal(p.mp, maxima(p).mp)
  }
  p.hp -= 45
  g.handle(all[0], { op: 'cast', spell: 'heal', id: p.id })
  assert.equal(p.mp, maxima(p).mp)
  arena.tick(0, (g.now = a.art.release))
  assert.ok(p.mp < maxima(p).mp)
  assert.equal(p.bag.herb, undefined)
  g.now += 4000
  p.hp -= 25
  g.handle(all[0], { op: 'act', key: 8 })
  assert.equal(p.bag.potion, 1)
  arena.die(b.p)
  g.duels.tick(0.05)
  assert.deepEqual(all[0].p, before)
  assert.equal(g.db.league.wallet[before.id].marks, 25)
  assert.equal(g.db.league.history.length, 1)
  l.finish(match, 0)
  assert.equal(g.db.league.history.length, 1)
  assert.ok(!JSON.stringify(l.board(1)).includes(before.id))
  send(all[0], 'prize', { index: 0 })
  assert.equal(g.db.league.wallet[before.id].marks, 25)
})
test('Same-guild enemies receive no healing. Fallen allies stay out and spectator keeps own inventory', () => {
  const { g, all, begin } = setup(2)
  const {
    match,
    arena,
    fighters: [a, b, c, d],
  } = begin()
  g.now = arena.now = match.start
  for (const [i, s] of [a, b, c, d].entries()) {
    s.p.x = a.p.x
    s.p.z = arena.leagueRoom.z + i - 1.5
    s.p.hp = 30
  }
  g.handle(all[0], { op: 'cast', spell: 'spring' })
  arena.tick(0, (g.now = a.art.release))
  assert.ok(b.p.hp > 30)
  assert.equal(c.p.hp, 30)
  assert.equal(d.p.hp, 30)
  b.p.bag.gold = 999
  arena.die(a.p)
  g.duels.tick(0.05)
  const snap = g.snapshot(all[0])
  assert.equal(snap.duel.watching, b.p.name)
  assert.equal(snap.me.bag.gold, undefined)
  const before = c.p.hp
  g.handle(all[1], { op: 'cast', spell: 'chorus' })
  arena.tick(0, (g.now = b.art.release))
  assert.equal(a.p.hp, 0)
  assert.equal(c.p.hp, before)
  g.now = match.end
  g.duels.tick(0.05)
  assert.equal(table(g.db.league, g.teams.characters, 2, true)[0].wins, 1)
  assert.equal(table(g.db.league, g.teams.characters, 2).length, 4)
})
test('Rejoin within 30 seconds resumes same combat copy, timeout awards a single win', () => {
  const { g, all, begin } = setup()
  const { match, fighters } = begin()
  g.leave(all[0], false, true)
  g.now += 10000
  const back = g.login('North0', () => {})
  assert.equal(back.match, match)
  assert.equal(match.players.get(back).fighter, fighters[0])
  g.leave(back, false, true)
  g.now += 31000
  g.duels.tick(0.05)
  assert.equal(g.db.league.history.length, 1)
  assert.equal(g.duels.active.size, 0)
})
test('Four-player sides start at equal distance. Heal damping applies in second half. Season restores no marks twice', () => {
  const { g, begin, l, all, send } = setup(4)
  const { match, arena, fighters } = begin()
  assert.equal(match.end - match.start, 300000)
  for (const { p } of fighters) {
    assert.equal(Math.abs(p.x - arena.leagueRoom.x), 36)
    assert.ok(fits(arena.leagueRoom, p))
    assert.ok(Math.abs(p.z - arena.leagueRoom.z) < 3)
  }
  g.now = match.start + 225000
  g.duels.tick(0.05)
  assert.equal(arena.healing(fighters[0].p, 20), 15)
  g.now = match.end
  g.duels.tick(0.05)
  const db = season(g)
  assert.equal(db.history[0].winner, -1)
  assert.equal(db.played[4], 1)
  const wallet = (db.wallet[all[0].p.id] = { marks: 55, owned: [] })
  send(all[0], 'prize', { index: 0 })
  assert.equal(wallet.marks, 15)
  assert.equal(wallet.equipped, 0)
  g.now += 56 * day
  rollover(g, db)
  assert.equal(db.number, 2)
  assert.equal(wallet.marks, 15)
  assert.equal(l.board(4).rows.length, 0)
})
test('Glicko uncertainty and search windows', () => {
  assert.deepEqual([0, 30000, 60000, 120000].map(windowFor), [100, 175, 250, 350])
  const a = updateRating(initial(), initial(), 1),
    b = updateRating(initial(), initial(), 0)
  assert.ok(a.r > 1200 && b.r < 1200 && a.rd < 240)
  assert.equal(division(2400, 9, 1), 'Platzierung')
  assert.equal(division(2400, 12, 10), 'Großmeister')
})

test('All six field spells work inside the ring and never target the outer world', () => {
  const { g, begin, all } = setup()
  const {
    match,
    arena,
    fighters: [a],
  } = begin()
  const { p } = a
  p.skills.magic = 100
  arena.now = g.now = match.start
  for (const spell of ['firewall', 'frostfield', 'vortex', 'trap', 'hail', 'meteors']) {
    g.now += 3000
    p.mp = 200
    const point = { x: p.x + Math.sin(p.a) * 4, z: p.z }
    assert.equal(
      arena.fields.prepare(p, spell, 50, { x: p.x + 32 * Math.sign(p.x - arena.leagueRoom.x), z: p.z }),
      undefined,
    )
    g.handle(all[0], { op: 'cast', spell, point })
    if (a.art?.spell) arena.tick(0, (g.now = a.art.release))
    assert.ok(
      arena.fields.active.some((f) => f.area.key === spell),
      spell,
    )
    assert.ok(p.mp < 200)
  }
  assert.equal(g.fields.active.length, 0)
})
test('Arena automatically finds eligible KI opponents, honours human-only and accepts no duplicate duel', () => {
  for (const human of [true, false]) {
    const {
      g,
      send,
      all: [s, bot],
    } = setup()
    bot.p.automated = true
    send(s, 'join', { human })
    g.handle(s, { op: 'duel', action: 'create', mode: 'solo' })
    assert.equal(s.lobby, undefined)
    g.now += 11000
    g.duels.tick(0.05)
    g.now += 510
    g.duels.tick(0.05)
    assert.equal(!!s.ticket.pair, !human)
    if (!human) {
      send(s, 'accept')
      assert.equal(s.match, bot.match)
      assert.ok(s.match.players.get(bot).agent)
    }
  }
})
test('Separate square start rooms have a single opening each, no shortcuts around the corners', () => {
  for (const room of rooms)
    for (const sign of [-1, 1]) {
      const p = { x: room.x + sign * 36, z: room.z }
      assert.ok(fits(room, p))
      assert.ok(fits(room, { ...p, x: room.x + sign * 39, z: p.z + 3 }))
      assert.ok(!fits(room, { ...p, x: room.x + sign * 40.1 }))
      assert.ok(!fits(room, { ...p, z: p.z + 4.1 }))
      const target = { x: room.x + sign * 30, z: p.z + 20 }
      assert.ok(fits(room, target))
      assert.equal(clearShot({}, p, target), false)
      move(p, 0, 20, nearby(p))
      assert.ok(p.z < room.z + 4)
      move(p, -sign * 12, 0, nearby(p))
      assert.ok(Math.abs(p.x - room.x) < 32)
      move(p, 0, 20, nearby(p))
      assert.ok(p.z > room.z + 20)
    }
})

test('Frost stream leaves both bridges open, allows ranged fire and routes each melee fighter to a crossing', () => {
  const r = rooms[1]
  for (const z of [-28, -16, 0, 16, 28]) {
    const p = { x: r.x - 6, z: r.z + z },
      b = { ...p, x: r.x + 6 }
    assert.ok(clearShot({}, p, b))
    const waypoint = courtWaypoint(r, p, b)
    move(p, 6, 0, nearby(p))
    if (Math.abs(z) === 16) {
      assert.equal(waypoint, b)
      assert.equal(swimming(p), false)
    } else {
      assert.ok(swimming(p))
      assert.equal(clear(p, nearby(p)), false)
      assert.equal(clear(p, nearby(p), 0.32, true), true)
      assert.ok(Math.abs(waypoint.z - r.z) > 10 && Math.abs(waypoint.z - r.z) < 22)
    }
    move(p, 6, 0, nearby(p))
    assert.ok(p.x > r.x + 5 && !swimming(p))
  }
})

test('Frostfeste · keine Angriffe aus dem Bach, freie Schüsse von der Brücke', () => {
  const { g, begin, all } = setup()
  const {
    arena,
    match,
    fighters: [a, b],
  } = begin()
  const room = (arena.leagueRoom = rooms[1])
  arena.now = g.now = match.start
  for (const offset of [0, 16]) {
    Object.assign(a.p, { x: room.x, z: room.z + offset, a: Math.PI / 2 })
    Object.assign(b.p, { x: room.x + 6, z: a.p.z })
    arena.now = g.now += 2000
    assert.equal(swimming(a.p), offset === 0)
    const mp = a.p.mp
    arena.handle(a, { op: 'cast', spell: 'ice', id: b.p.id })
    if (!offset) assert.match(all[0].out.at(-1).log, /Schwimmen/)
    assert.equal(a.p.mp < mp, offset === 16)
  }
})

test('Sonnengrube · jede der vier Ecksäulen bietet Deckung und blockiert die Laufbahn', () => {
  const room = rooms[2]
  const pillars = room.blocks.filter((b) => b.pillar)
  assert.equal(pillars.length, 4)
  for (const p of pillars) {
    assert.equal(fits(room, p), false)
    assert.equal(clearShot({}, { x: p.x - 2, z: p.z }, { x: p.x + 2, z: p.z }), false)
  }
})

test('All four ramps guide movement down and back, the rim closes shortcuts and the outside path stays clear', () => {
  const r = rooms[2]
  assert.ok(clearShot({}, r, { ...r, x: r.x + 28 }))
  assert.equal(clearShot({}, { x: r.x + 23.5, z: r.z + 8 }, { x: r.x + 30, z: r.z + 8 }), false)
  for (const axis of ['x', 'z'])
    for (const sign of [-1, 1]) {
      const step = (p, d) => move(p, axis === 'x' ? d : 0, axis === 'z' ? d : 0, nearby(p))
      const point = (d, side) => ({ x: r.x + (axis === 'x' ? d : side), z: r.z + (axis === 'z' ? d : side) })
      const p = point(30 * sign, 0)
      assert.equal(altitude(p), 0)
      step(p, -4 * sign)
      assert.ok(Math.abs(altitude(p) + 0.8) < 0.001)
      step(p, -10 * sign)
      assert.equal(altitude(p), -1.6)
      step(p, 14 * sign)
      assert.equal(altitude(p), 0)
      const rim = point(30 * sign, 8)
      step(rim, -14 * sign)
      assert.ok(Math.abs(rim[axis] - r[axis]) > 24)
      const race = point(28 * sign, 30)
      step(race, -56 * sign)
      assert.ok(Math.abs(race[axis] - r[axis] + 28 * sign) < 0.01)
    }
})

test('The small fountain is round in both movement and projectile tests', () => {
  const r = rooms[0]
  assert.ok(fits(r, { x: r.x + 1.4, z: r.z + 1.4 }))
  assert.equal(fits(r, r), false)
  const p = { x: r.x - 3, z: r.z },
    b = { x: r.x + 3, z: r.z }
  assert.equal(clearShot({}, p, b), false)
  assert.ok(clearShot({}, { ...p, z: p.z + 1.7 }, { ...b, z: b.z + 1.7 }))
  assert.notEqual(courtWaypoint(r, p, b), b)
})
test('Only admins may walk an isolated arena, switch rooms, leave or disconnect without a league result', () => {
  const {
    g,
    all: [s, peer],
    l,
  } = setup()
  const cmd = (arg, admin = true) =>
    gameMaster(g, { admin, id: 'local' }, s, { op: 'chat', text: '/tp arena ' + arg }, () => {}).gm
  const origin = { x: s.p.x, z: s.p.z },
    bag = structuredClone(s.p.bag)
  const db = season(g),
    played = structuredClone(db.history)
  assert.ok(cmd('1', false).error)
  assert.ok(cmd('5').error)
  assert.ok(!s.match)
  for (const key of ['1', 'Frostfeste', '3 · Sonnengrube', 'Gebrochenes Siegel']) {
    assert.ok(cmd(key).teleported)
    const snap = g.snapshot(s)
    assert.equal(snap.duel.preview, true)
    assert.ok(snap.duel.start < g.now)
    assert.equal(g.duels.active.size, 1)
    assert.ok(!g.snapshot(peer).entities.some((q) => q.id === s.p.id))
    const x = snap.me.x
    g.handle(s, { op: 'move', dx: 1, dz: 0 })
    g.now += 50
    g.duels.tick(0.05)
    assert.ok(g.snapshot(s).me.x > x)
    assert.equal(s.p.x, origin.x)
    assert.equal(s.p.z, origin.z)
  }
  assert.ok(cmd('aus').teleported)
  assert.ok(!s.match)
  assert.ok(cmd('2').teleported)
  g.duels.disconnect(s, true)
  assert.ok(!l.absent.size)
  assert.ok(!g.duels.active.size)
  assert.ok(cmd('2').teleported)
  g.now += 900001
  g.duels.tick(0.05)
  assert.ok(!s.match)
  assert.deepEqual(db.history, played)
  assert.deepEqual(s.p.bag, bag)
})
test('An arena teleport cannot displace a queued or playing character', () => {
  const { g, all, register, send } = setup()
  const cmd = () => gameMaster(g, { admin: true }, all[0], { op: 'chat', text: '/tp arena 1' }, () => {}).gm
  register()
  assert.ok(cmd().error)
  for (const s of all) send(s, 'accept')
  assert.ok(cmd().error)
  assert.equal(all[0].match, all[1].match)
  assert.ok(all[0].match.league)
})

function solos() {
  const match = setup(2)
  for (const q of match.all) delete q.p.team
  match.g.db.teams = {}
  return match
}
test('Arena · vier Einzelanmeldungen ergeben zwei temporäre Duos, keine Weltteams', () => {
  const { g, all, send, l } = solos()
  for (const q of all) send(q, 'join', { randomPartner: true, human: true })
  assert.equal(l.board(1).waiting, 0)
  assert.equal(l.board(2).waiting, 4)
  l.tick()
  for (const q of all) {
    assert.equal(l.describe(q).n, 2)
    assert.ok(l.describe(q).partner)
    send(q, 'accept')
  }
  assert.deepEqual(
    all[0].match.league.teams.map((team) => team.length),
    [2, 2],
  )
  assert.equal(l.queue.size, 0)
  assert.ok(all.every((q) => !q.p.team))
  assert.deepEqual(g.db.teams, {})
})
test('Arena · Zufallsduo gegen festes Team, nach Absage sucht der Partner weiter', () => {
  const {
    g,
    all: [a, b, c, d],
    send,
    l,
  } = setup(2)
  send(c, 'join', { randomPartner: true })
  assert.ok(!c.ticket)
  delete c.p.team
  delete d.p.team
  delete g.db.teams.South
  send(a, 'join')
  send(b, 'accept')
  send(c, 'join', { randomPartner: true })
  send(d, 'join', { randomPartner: true })
  l.tick()
  assert.equal(l.describe(c).partner, d.p.name)
  send(c, 'accept')
  send(d, 'cancel')
  assert.ok(l.describe(c).waiting && !d.ticket && !a.ticket.pair)
  g.now += 4000
  send(d, 'join', { randomPartner: true })
  l.tick()
  for (const q of [a, b, c, d]) send(q, 'accept')
  assert.ok(a.match.league.teams.some((team) => team.includes(c) && team.includes(d)))
  assert.ok(!c.p.team && !d.p.team)
})
test('Arena · Zufallspartner respektiert Nur Menschen, 1 vs 1 bleibt getrennt', () => {
  for (const human of [true, false]) {
    const {
      g,
      send,
      all: [s, ...bots],
      l,
    } = solos()
    send(s, 'join', { n: 1, randomPartner: true })
    assert.ok(!s.ticket)
    send(s, 'join', { human, randomPartner: true })
    send(bots[0], 'join', { n: 1 })
    l.tick()
    assert.ok(!s.ticket.pair)
    send(bots[0], 'cancel')
    for (const q of bots) q.p.automated = true
    for (const delta of [9000, 2000, 550]) {
      g.now += delta
      l.tick()
      if (delta === 9000) assert.ok(bots.every((q) => !q.ticket))
    }
    assert.equal(!!s.ticket.pair, !human)
    if (!human) {
      send(s, 'accept')
      assert.equal(s.match.players.size, 4)
    }
  }
})
test('Arena · getrennte Reiter für Antreten, Wertung und Titel', () => {
  const {
    all: [s],
    send,
  } = setup()
  send(s, 'read')
  const data = s.out.find((m) => m.leagueBoard).leagueBoard
  const show = (tab) => leagueView({ me: s.p }, { data, n: 1, playSize: 2, category: 'all', tab })
  assert.match(show('play'), /Zufälliger Partner/)
  try {
    for (const [lang, text] of [['en', 'For this round only'], ['fr', 'Pour cette manche'], ['es', 'Solo para esta ronda']]) {
      setLanguage(lang)
      assert.ok(show('play').includes(text))
    }
  } finally {
    setLanguage('de')
  }
  assert.match(show('play'), /data-action="join"[^>]*>Partner suchen/)
  assert.doesNotMatch(show('play'), /data-action="filter"|Kronenmarken/)
  assert.match(show('ranking'), /data-action="filter"/)
  assert.doesNotMatch(show('ranking'), /data-action="join"|Kronenmarken/)
  assert.match(show('prizes'), /Kronenmarken/)
  assert.doesNotMatch(show('prizes'), /data-action="join"|data-action="filter"/)
})

test('Arena · Sperrliste, Teamwechsel und Zusagefrist bei der Partnersuche', () => {
  const {
    g,
    all: [a, b, c, d],
    send,
    l,
  } = solos()
  a.p.contacts = { blocked: [b.p.id] }
  for (const s of [a, b, c, d]) send(s, 'join', { randomPartner: true, human: true })
  l.tick()
  assert.ok(l.describe(a).partner)
  assert.notEqual(l.describe(a).partner, b.p.name)
  for (const s of [a, b, c]) send(s, 'accept')
  g.now += 21000
  l.tick()
  assert.equal(d.ticket, undefined)
  assert.ok([a, b, c].every((s) => l.describe(s).waiting))
  a.p.team = 'Other'
  g.now += 600
  l.tick()
  assert.equal(a.ticket, undefined)
  assert.ok([b, c].every((s) => l.describe(s).waiting && !s.match))
})
