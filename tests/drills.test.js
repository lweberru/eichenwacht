import { paths } from '../client/masteries.js'
import { duels } from '../client/duels.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { drills, challenges } from '../client/drills.js'
import { drillPanel } from '../client/drillPanel.js'
import { combatRooms, rooms, roomAt, fits, inBrook, yardRoom } from '../client/arenaRooms.js'
import { rangeVisit } from '../server/agentMartial.js'
import { runeWords } from '../client/runeWords.js'
import { words } from '../client/runeLore.js'
function setup() {
  const g = new Game({ spawns: [] }, { martial: true, runecraft: true })
  const messages = []
  const p = g.create('one', 'Saline')
  const s = g.login('one', (m) => messages.push(m))
  function send(action, more = {}) {
    g.handle(s, { op: 'duel', action, id: s.match?.id || s.lobby?.id, ...more })
  }
  function start(type, more = {}) {
    g.now += 2000
    send('train', { type, ...more })
    assert.ok(s.match?.drill)
    const m = s.match
    m.arena.attackRoll = () => 0.35
    m.arena.projectiles.sidestep = () => 0
    g.now = m.start
    g.duels.tick(0.05)
    return m
  }
  return { s, g, p, send, start, messages }
}
test('Academy · requests obey entry checks, and leaving or resetting discards all equipment, costs and learned actions', () => {
  const { s, g, p, send, start, messages } = setup()
  const saved = structuredClone(p)
  for (const plan of [{ light: 100 }, { light: -10 }, { bad: 10 }, { flame: 80, light: 35 }]) {
    send('train', { type: 'dummy', plan })
    assert.ok(!s.match)
  }
  s.ticket = {}
  send('train', { type: 'dummy' })
  assert.ok(!s.match)
  delete s.ticket
  const m = start('dummy', {
    loan: true,
    weapon: 'magic',
    kit: 2,
    plan: { flame: 75, light: 25 },
    word: words[0].id,
    mana: true,
    fast: true,
  })
  const actor = m.drill.actor
  assert.equal(runeWords(actor).active.id, words[0].id)
  assert.equal(actor.mastery.plan.light, 25)
  assert.equal(actor.skills.magic, 100)
  assert.ok(g.snapshot(s).entities.some((v) => v.wooden))
  const id = m.drill.foes[0].fighter.p.id
  g.handle(s, { op: 'cast', spell: 'fire', id })
  g.now += 1000
  g.duels.tick(0.05)
  assert.ok(m.drill.damage > 0)
  assert.equal(m.drill.damage, m.drill.burst)
  assert.deepEqual(actor.cooldowns, {})
  send('reset')
  assert.equal(g.duels.active.size, 1)
  assert.equal(s.match.drill.damage, 0)
  assert.notEqual(s.match, m)
  send('leave')
  assert.equal(messages.at(-1).drillResult.reason, 'Beendet')
  assert.equal(g.duels.active.size, 0)
  assert.deepEqual(p, saved)
})
test('Academy · moving targets, aid, crowds, attack packs, armour and boss simulations stay private', () => {
  const { s, g, start, send } = setup()
  for (const type of Object.keys(drills)) {
    const m = start(type)
    assert.equal(m.drill.foes.length, type === 'trio' ? 3 : type === 'crowd' ? 5 : type === 'pack' ? 2 : 1)
    const f = g.snapshot(s)
    assert.equal(f.duel.drill.type, type)
    assert.ok(!m.league)
    assert.equal(roomAt(f.me), yardRoom)
    assert.ok(!fits(yardRoom, { x: yardRoom.x + 17, z: yardRoom.z }))
    if (type === 'aid') assert.equal(m.drill.allies.length, 1)
    if (type === 'boss') assert.ok(f.entities.some((e) => e.drillModel === 'golem'))
    send('leave')
  }
})
test('Academy · four unranked battlefields and the courtyard use autonomous duel opponents', () => {
  const { g, s, p, start, send } = setup()
  assert.equal(rooms.length, 4)
  for (const room of combatRooms) {
    const m = start('spar', {
      court: room.id,
      enemy: 'sniper',
      mix: 'trapper',
      level: 2,
      style: 0,
      enemyKit: 2,
    })
    assert.equal(m.arena.leagueRoom, room)
    const foe = m.drill.foes[0].fighter.p
    const x = foe.x
    assert.equal(foe.mastery.plan.trapper, 50)
    for (let i = 0; i < 60 && s.match; i++) {
      g.now += 50
      g.duels.tick(0.05)
    }
    assert.ok(foe.x !== x || foe.lastAttack || m.drill.foes[0].fighter.art || foe.cooldowns)
    if (s.match) send('leave')
    assert.equal(p.hp, 100)
  }
  assert.equal(g.duels.active.size, 0)
})
test('Academy · unranked teams require new consent for a rematch and allow eliminated fighters to watch', () => {
  const { g, s, send } = setup()
  const join = (name) => {
    g.create(name, name)
    return g.login(name, () => {})
  }
  const b = join('Alpha'),
    c = join('Bravo'),
    d = join('Charly')
  send('create', { mode: 'sides', court: 1 })
  for (const q of [b, c, d]) send('invite', { target: q.p.id, side: q === b ? 0 : 1 })
  for (const q of [b, c, d]) g.handle(q, { op: 'duel', action: 'accept', id: s.lobby.id })
  send('start')
  const m = s.match
  assert.ok(m.practice && !m.league)
  g.now = m.start
  m.players.get(s).fighter.p.hp = 0
  g.duels.tick(0.05)
  assert.equal(g.snapshot(s).duel.watching, 'Alpha')
  m.players.get(b).fighter.p.hp = 0
  g.duels.tick(0.05)
  assert.ok(!s.match)
  send('rematch', { id: m.id })
  assert.equal(s.lobby.entries.size, 4)
  send('start')
  assert.ok(!s.match)
  assert.equal(s.lobby.entries.get(d).ok, false)
})
test('Academy · a free AI practises using the public target and leaves it for a team assignment', () => {
  const { g, s, p } = setup()
  Object.assign(p, { x: -16.65, z: -26, automated: true, weapon: 'blade' })
  const r = { s, rangeVisit: null }
  g.now += 1000
  g.attackRoll = () => 0.35
  s.next = 0
  const dummy = g.snapshot(s).entities.find((v) => v.id === 'dummy')
  assert.ok(dummy)
  const unblocked = () => true
  const actor = { ...r }
  return import('../client/martialGrounds.js').then(({ practiceTargets }) => {
    actor.rangeVisit = { target: practiceTargets[0], end: g.now + 22000, hits: 0 }
    assert.ok(rangeVisit(g, actor, unblocked))
    assert.equal(p.artPractice?.dummy.tries, 1)
    p.team = 'group'
    assert.equal(rangeVisit(g, actor, unblocked), false)
  })
})
test('Academy · training menu selects a lesson and keeps A/B settings separate', () => {
  const ui = drillPanel(),
    out = [],
    send = (m) => out.push(m)
  ui.configure('loan', true)
  ui.configure('path0', 'light')
  ui.change('copy', {}, send)
  ui.configure('path0', 'frost')
  ui.change('start', {}, send)
  assert.equal(out[0].plan.frost, 100)
  ui.change('A', {}, send)
  ui.change('start', {}, send)
  assert.equal(out[1].plan.light, 100)
  ui.change('lesson-F12', {}, send)
  assert.match(ui.panel({}, ''), /Meisterschuss/)
  ui.change('start', {}, send)
  assert.equal(out.at(-1).weapon, 'archery')
})

for (const task of Object.keys(challenges))
  test('Academy · earn ' + task + ' with real skill actions, without assists', () => {
    const { s, g, p, start } = setup()
    const m = start(null, {
      task,
      loan: true,
      weapon: task === 'shot' ? 'archery' : 'magic',
      plan: { flame: 50, light: 25, storm: 25 },
      kit: 2,
      mana: true,
      fast: true,
    })
    const d = m.drill,
      actor = m.players.get(s).fighter
    assert.equal(d.config.mana, false)
    assert.equal(d.config.fast, false)

    for (let i = 0; i < 1300 && s.match; i++) {
      g.now += 50
      g.duels.tick(0.05)
      if (g.now < m.start || !s.match) continue
      const foe = d.foes.find((v) => v.fighter.p.hp > 0)?.fighter
      if (!foe) continue
      const id = foe.p.id
      let cmd

      if (task === 'space' && d.damage && i % 3 === 0) {
        const a = Math.atan2(actor.p.x - 4400, actor.p.z - 300) + 0.35
        g.handle(s, {
          op: 'move',
          run: true,
          dx: Math.sin(a) * 12 - (actor.p.x - 4400),
          dz: Math.cos(a) * 12 - (actor.p.z - 300),
          a,
        })
      }
      if (actor.art || actor.next > g.now || (task === 'space' && d.damage)) continue
      switch (task) {
        case 'will':
          if (actor.p.stunnedUntil > g.now) cmd = { op: 'will' }
          break
        case 'stop':
          if (foe.art?.id === 'heal') {
            const art = !(actor.p.cooldowns?.bolt > g.now)
            if (art) cmd = { op: 'cast', spell: 'bolt', id }
          }
          break
        case 'shot':
          if (!(actor.p.cooldowns?.F12 > g.now)) cmd = { op: 'art', art: 'F12', id }
          break
        case 'mix':
        case 'flame':
        case 'save':
        case 'space': {
          const q = task === 'save' && d.allies.find((p) => !d.helped.has(p))
          const spell = (
            q
              ? ['spring', 'chorus', 'heal']
              : task === 'mix'
                ? ['ray', 'bolt', 'fire']
                : task === 'space'
                  ? ['ice']
                  : ['meteors', 'meteor', 'blizzard', 'hail', 'burst', 'firewall', 'frostfield']
          ).find((k) => !(actor.p.cooldowns?.[k] > g.now))
          if (spell && i % 5 === 0) cmd = { op: 'cast', spell, id: q?.id || id }
        }
      }
      if (cmd) g.handle(s, cmd)
    }

    assert.deepEqual(p.academyMedals, [task])
    assert.equal(g.duels.active.size, 0)
  })

test('Academy · free-for-all spawns are dry, clear and unique on every court', () => {
  const { g, s } = setup()
  const people = [s]
  for (let i = 1; i < 8; i++) {
    const name = 'Duellant' + i
    g.create(name, name)
    people.push(g.login(name, () => {}))
  }
  for (const room of combatRooms)
    for (let n = 2; n <= 8; n++) {
      g.duels.start(
        { mode: 'solo', id: 'spawn', host: s, practiceRoom: room },
        people.slice(0, n).map((player) => [player, { side: null }]),
      )
      const m = s.match,
        spots = new Set()
      for (const {
        fighter: { p },
      } of m.players.values()) {
        assert.ok(fits(room, p, 0.8) && !inBrook(p))
        spots.add(p.x + ',' + p.z)
      }
      assert.equal(spots.size, n)
      g.duels.finish(m, false)
    }
})

test('Guest AI · 4v4 fills both sides, fights and leaves no people or loadouts in the world', () => {
  const { g, s, p, send } = setup()
  const saved = structuredClone(p)
  send('create', { mode: 'sides', court: 4 })
  send('addGuest', { side: 0, path: 'frost', level: 0 })
  send('fillGuests', { size: 4, level: 2 })
  const members = g.duels.describe(s).entries
  assert.equal(members.length, 8)
  assert.equal(members[1].guest.path, 'frost')
  assert.equal(members[1].guest.level, 0)
  assert.equal(members.filter((q) => q.guest?.path === 'light').length, 2)
  g.now += 50
  g.duels.tick(0.05)
  send('start')
  const m = s.match
  assert.ok(m.practice && !m.league)
  assert.equal(m.players.size, 8)
  assert.equal(m.arena.online.size, 8)
  assert.deepEqual(
    Object.values(m.arena.db.teams).map((t) => t.length),
    [4, 4],
  )
  const guests = members.slice(1).map((q) => m.arena.online.get(q.id).p)
  assert.deepEqual(guests[0].mastery.plan, { frost: 40 })
  assert.equal(guests[0].equipment.magic, 'wand1')
  assert.ok(guests.some((q) => q.equipment.ranged === 'bow4'))
  assert.ok(
    guests.every((q) => q.automated && q.id !== p.id && !g.online.has(q.id) && !g.teams.characters.has(q.id)),
  )
  m.arena.attackRoll = () => 0.3
  for (let i = 0; i < 320 && s.match && !guests.some((q) => q.lastHit); i++) {
    g.now += 50
    g.duels.tick(0.05)
  }
  assert.ok(guests.some((q) => q.lastHit))
  send('leave')
  assert.equal(g.duels.active.size, 0)
  assert.equal(g.online.size, 1)
  assert.deepEqual(Object.keys(g.db.players), ['one'])
  assert.deepEqual(p, saved)
})
test('Guest AI · only the host controls temporary slots, changes reset consent and a rematch creates fresh guests', () => {
  const { g, s, send, p } = setup()
  const q = g.create('friend', 'Arda')
  const friend = g.login('friend', () => {})
  send('create', { mode: 'sides', court: 1 })
  const id = s.lobby.id
  const other = (action, more = {}) => g.handle(friend, { op: 'duel', action, id, ...more })
  send('invite', { target: q.id, side: 1 })
  other('accept')
  other('fillGuests', { size: 4, level: 1 })
  send('removeGuest', { target: q.id })
  for (const path of ['unknown', '__proto__', null, []]) send('addGuest', { side: 1, path, level: 0 })
  send('addGuest', { path: 'light', level: 3, side: 1 })
  send('fillGuests', { size: 5, level: 1 })
  assert.equal(s.lobby.entries.size, 2)
  assert.equal(s.lobby.entries.get(friend).ok, true)
  send('addGuest', { path: 'sniper', level: 2, side: 0 })
  const guest = g.duels.describe(s).entries[2]
  assert.equal(s.lobby.entries.get(friend).ok, false)
  other('accept')
  other('removeGuest', { target: guest.id })
  assert.equal(s.lobby.entries.size, 3)
  send('removeGuest', { target: guest.id })
  assert.equal(s.lobby.entries.get(friend).ok, false)
  send('fillGuests', { size: 2, level: 1 })
  send('start')
  assert.ok(!s.match)
  other('accept')
  const before = g.duels.describe(s)
  assert.match(duels(g.snapshot(s)), /removeGuest/)
  assert.doesNotMatch(duels(g.snapshot(friend)), /removeGuest|fillGuests|addGuest/)
  assert.doesNotMatch(duels(g.snapshot(s)), /data-hero-profile="guest-/)
  send('start')
  const m = s.match
  for (const v of m.players.values()) if (v.side === 'Rot') v.fighter.p.hp = 0
  g.now = m.start
  g.duels.tick(0.05)
  send('rematch', { id: m.id })
  const after = g.duels.describe(s)
  assert.deepEqual(
    after.entries.map((q) => q.guest),
    before.entries.map((q) => q.guest),
  )
  assert.notEqual(after.entries[2].id, before.entries[2].id)
  assert.equal(s.lobby.entries.get(friend).ok, false)
  assert.equal(g.online.size, 2)
  assert.equal(s.lobby.host.p, p)
})
test('Guest AI · every path works, expired lobbies and free-for-all slots stay private', () => {
  const { g, s, send } = setup()
  for (const [id, path] of Object.entries(paths)) {
    send('create', { mode: 'solo', court: 0 })
    send('addGuest', { path: id, level: 1 })
    send('fillGuests', { size: 4, level: 1 })
    assert.equal(s.lobby.entries.size, 2)
    send('start')
    const m = s.match
    const other = [...m.players.values()][1].fighter.p
    assert.deepEqual(other.mastery.plan, { [id]: 75 })
    assert.ok(other.equipment[path[1]])
    assert.equal(other.team, undefined)
    send('leave')
  }
  send('create', { mode: 'sides', court: 2 })
  for (let i = 0; i < 9; i++) send('addGuest', { path: 'guard', level: 2, side: 0 })
  assert.equal(s.lobby.entries.size, 4)
  send('fillGuests', { size: 2, level: 1 })
  assert.equal(s.lobby.entries.size, 4)
  g.now = s.lobby.until
  g.duels.tick(0.05)
  assert.ok(!s.lobby)
  assert.equal(g.duels.active.size, 0)
  assert.equal(g.duels.lobbies.size, 0)
  assert.equal(g.online.size, 1)
})

test('Akademie · Absteigen, Kampfende und Voraussetzungen aktualisieren sich bei offener Platzwahl', async () => {
  const { accessKey, accessHint } = await import('../client/arenaAccess.js')
  const { g, s, p, send, messages } = setup()
  const draft = { court: 0 }
  Object.assign(p, { mount: 'skywing', lastHit: g.now - 3500, x: 138, z: -306 })
  const mounted = g.snapshot(s)
  assert.match(duels(mounted, draft), /Steige vom Reittier ab.*data-combat-seconds>9</)
  send('create', { mode: 'sides', court: 0 })
  assert.ok(!s.lobby)
  assert.equal(messages.at(-1).log, mounted.arenaBlock)
  delete p.mount
  const combat = g.snapshot(s)
  assert.notDeepEqual(accessKey(mounted), accessKey(combat))
  g.now += 4000
  assert.deepEqual(accessKey(combat), accessKey(g.snapshot(s)))
  assert.match(duels(g.snapshot(s), draft), /data-combat-seconds>5</)
  g.now += 4500
  const ready = g.snapshot(s)
  assert.notDeepEqual(accessKey(combat), accessKey(ready))
  assert.match(duels(ready, draft), /value="0" selected.*data-action="create"/)
  assert.equal(accessHint(ready, 'practice'), '')
  p.ward = g.now + 500
  assert.match(accessHint(g.snapshot(s), 'practice'), /Kampfeffekte/)
  assert.equal(accessHint(g.snapshot(s)), '')
  g.now += 600
  p.rescued = ['bag']
  assert.match(g.duels.reason(s), /Gepäck/)
  delete p.rescued
  p.exposed = true
  assert.match(accessHint(g.snapshot(s), 'queue'), /Ortschaft/)
  assert.equal(accessHint(g.snapshot(s)), '')
  delete p.exposed
  s.work = { kind: 'herb', until: g.now + 1000 }
  assert.equal(accessHint(g.snapshot(s), 'queue'), '')
  s.work.kind = 'craft'
  assert.match(accessHint(g.snapshot(s), 'queue'), /Arbeit/)
  g.now += 1500
  assert.equal(accessHint(g.snapshot(s), 'queue'), '')
  send('create', { mode: 'sides', court: 0 })
  send('leave')
  assert.match(duels(g.snapshot(s)), /nächsten Einladung/)
  assert.equal(accessHint(g.snapshot(s), 'practice'), '')
  g.now += 3000
  assert.match(duels(g.snapshot(s)), /data-action="create"/)
})

test('Frostlanze · ab 25 Frost friert der Treffer genau ein Ziel ein, Willenskraft löst die Eishülle', async () => {
  const { catalog, preview } = await import('../client/practiceCatalog.js')
  const ice = catalog.find(q => q.id === 'ice')
  for (const frost of [20, 25, 100]) {
    const { g, s, start } = setup()
    const m = start('trio', { loan: true, weapon: 'magic', kit: 2, plan: { frost } })
    const a = m.arena
    const [target, other] = m.drill.foes.map(v => v.fighter.p)
    const view = () => g.snapshot(s).entities.find(q => q.id === target.id)
    g.handle(s, { op: 'cast', spell: 'ice', id: target.id })
    g.now += 1000
    g.duels.tick(0.05)
    assert.ok(m.drill.damage > 0)
    assert.ok(view().frostUntil > g.now)
    assert.equal(preview(ice, frost).stun, frost >= 25 ? 1600 : 0)
    assert.ok(!other.stunnedUntil)
    if (frost < 25) {
      assert.ok(!view().iceLockUntil && !target.stunnedUntil)
      continue
    }
    assert.equal(target.stunnedUntil, a.now + 1000)
    assert.equal(view().iceLockUntil, target.stunnedUntil)
    a.war.release(target, true)
    assert.ok(!target.stunnedUntil && !view().iceLockUntil && !view().frostUntil)
    assert.equal(a.war.stun('ice', m.drill.actor, target, 1000), false)
  }
})

test('Frostlanze · gewöhnliche Monster, Elite und Bosse folgen den üblichen Betäubungsregeln', () => {
  const { g, p } = setup()
  p.weapon = 'magic'
  p.skills.magic = 100
  Object.assign(p, { x: 138, z: -306 })
  p.mastery = { plan: { frost: 25 } }
  for (const [elite, duration] of [[undefined, 1600], ['champion', 800], ['boss', 0]]) {
    const wolf = { id: 'wolf', type: 'wolf', max: 600, hp: 600, elite, x: p.x + 5, z: p.z, base: { x: p.x + 5, z: p.z } }
    g.mobs = [wolf]
    g.spellImpact(p, 'ice', wolf, 20, 20)
    assert.ok(wolf.hp < 600)
    assert.equal(wolf.stunnedUntil, duration ? g.now + duration : undefined)
  }
})
