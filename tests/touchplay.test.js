import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { actionsForPlayer, playerCard, partyPanel, partyKey } from '../client/cooperation.js'
import { actionMenu, pageKeys } from '../client/actions.js'
import { spellEntry } from '../client/grimoire.js'
import { spells } from '../client/world.js'

function setup(count = 3) {
  const g = new Game()
  // Keep the 40 m invitation and 25 m town protection fixtures visible even during real-time night.
  g.now = Math.floor(g.now / 1440000) * 1440000 + 720000
  const sessions = Array.from({ length: count }, (_, i) => {
    const key = 'Spieler' + i
    g.create(key, key)
    const s = g.login(key, () => {})
    Object.assign(s.p, { x: 2 + i, z: -25 })
    return s
  })
  const team = (s, action, id) => g.handle(s, { op: 'team', action, id })
  const [a, b, c] = sessions
  const scene = (s = a, other = b) => {
    const state = g.snapshot(s)
    const q = state.entities.find((o) => o.id === other.p.id)
    return { state, q, card: q && playerCard(state, q) }
  }
  return { g, a, b, c, team, scene, sessions }
}
test('A tap can invite by character ID from the card or list, including before a team exists', () => {
  const { a, b, c, team, scene } = setup()
  const first = scene()
  const invite = 'data-action="invite" data-item="' + b.p.id + '"'
  assert.ok(first.card.includes(invite))
  assert.ok(partyPanel(first.state).includes(invite))
  const key = partyKey(first.state)
  team(a, 'invite', b.p.id)
  assert.ok(a.p.team)
  assert.ok(!b.p.team)
  assert.notDeepEqual(partyKey(scene().state), key)
  assert.match(scene().card, /Eingeladen/)
  assert.ok(!scene(c, b).q.invited)
  const id = b.invite.id
  assert.ok(partyPanel(scene(b, a).state).includes('data-action="accept" data-item="' + id + '"'))
  team(b, 'accept', id)
  team(b, 'accept', id)
  assert.equal(a.p.team, b.p.team)
  assert.deepEqual(
    scene().state.party.members.map((q) => q.id),
    [a.p.id, b.p.id],
  )
  assert.doesNotMatch(scene(b, c).card, /data-action="invite"/)
  team(b, 'invite', c.p.id)
  assert.equal(c.invite, undefined)
})
test('Invalid, duplicate and out-of-range direct invitations never create a team or replace an offer', () => {
  const { g, a, b, c, team, scene } = setup()
  team(a, 'invite', a.p.id)
  team(a, 'invite', 'unknown')
  b.p.x = a.p.x + 40.1
  assert.doesNotMatch(scene().card, /data-action="invite"/)
  team(a, 'invite', b.p.id)
  b.p.x = a.p.x + 40
  b.away = true
  team(a, 'invite', b.p.id)
  b.away = false
  assert.deepEqual(g.db.teams, {})
  team(a, 'invite', b.p.id)
  const invite = b.invite
  assert.equal(invite.until - g.now, 45000)
  team(c, 'invite', b.p.id)
  assert.ok(!c.p.team)
  assert.equal(b.invite, invite)
  team(b, 'decline', 'invalid')
  assert.equal(b.invite, invite)
  team(b, 'decline', invite.id)
  assert.ok(!b.invite)
  team(a, 'invite', b.p.id)
  assert.ok(!b.invite)
  g.now += 1700
  team(a, 'invite', b.p.id)
  const id = b.invite.id
  team(b, 'decline', invite.id)
  assert.equal(b.invite.id, id)
  g.now += 45000
  assert.ok(!g.snapshot(b).party)
  team(b, 'accept', id)
  assert.ok(!b.p.team)
})
test('Missing leader, occupied target and team size constraints still apply to touch invitations', () => {
  const { g, a, b, c, team, scene, sessions } = setup(6)
  team(a, 'invite', b.p.id)
  a.away = true
  team(b, 'accept', b.invite.id)
  assert.ok(!b.p.team)
  a.away = false
  for (const other of sessions.slice(1, 5)) {
    g.now += 1600
    team(a, 'invite', other.p.id)
    team(other, 'accept', other.invite.id)
  }
  const last = sessions[5]
  assert.doesNotMatch(scene(last, c).card, /data-action="invite"/)
  assert.doesNotMatch(scene(a, last).card, /data-action="invite"/)
  g.now += 1600
  team(a, 'invite', last.p.id)
  assert.ok(!last.invite)
  assert.equal(g.teams.members(a.p).length, 5)
})
test('Player selection stays peaceful. PvP needs an extra choice and never targets allies or protected players', () => {
  const { g, a, b, scene, team } = setup()
  const options = () => {
    const { state, q } = scene()
    return playerCard(state, q, true)
  }
  assert.match(scene().card, /data-choice="risk"/)
  assert.doesNotMatch(scene().card, /data-choice="(attack|steal)"/)
  assert.match(options(), /data-choice="steal"/)
  b.p.x += 3
  assert.match(options(), /data-choice="attack"/)
  assert.doesNotMatch(options(), /data-choice="steal"/)
  const peace = () => assert.doesNotMatch(options(), /data-choice="(attack|risk|steal)"/)
  g.rules.pvp = false
  peace()
  g.rules.pvp = true
  b.p.z = 0
  peace()
  b.p.z = a.p.z
  team(a, 'invite', b.p.id)
  team(b, 'accept', b.invite.id)
  a.p.book.push('lifeflow')
  assert.equal(b.p.hp, 100)
  assert.match(scene().card, /data-choice="heal"/)
  assert.match(scene().card, /data-choice="lifeflow"/)
  b.p.lifeflow = { caster: a.p.id, power: 3, next: g.now + 1000, until: g.now + 20000 }
  assert.ok(scene().q.lifeflowUntil > g.now)
  assert.match(scene().card, /data-choice="lifeflow"/)
  b.p.hp -= 30
  peace()
  assert.match(scene().card, /data-choice="heal"/)
  const { state, q } = scene()
  assert.equal(actionsForPlayer(state, q).canFight, false)
})
test('Every keyboard panel, basic action and learned spell remains reachable with a custom touch bar', () => {
  const { g, a } = setup()
  const p = a.p
  p.quick = Object.fromEntries(Array.from({ length: 8 }, (_, i) => [i + 1, 'fire']))
  p.book = Object.keys(spells)
  p.weapon = 'magic'
  const state = g.snapshot(a)
  const html = actionMenu(state, (k) => k, {})
  for (const page of Object.values(pageKeys)) assert.ok(html.includes('data-go="' + page + '"'), page)
  for (const action of [0, 1, 4, 5, 6, 7, 8]) assert.ok(html.includes('data-act="' + action + '"'))
  for (const op of ['ride', 'torch', 'chat']) assert.ok(html.includes('data-direct="' + op + '"'))
  p.mount = 'pinto'
  p.litUntil = g.now + 60000
  const changed = actionMenu(state, (k) => k, {})
  assert.match(changed, /Absteigen/)
  assert.match(changed, /Fackel aus/)
  for (const key of p.book) {
    const entry = spellEntry(state, key, true)
    assert.equal(entry.action, 'Wirken · ' + spells[key].name)
    assert.equal(Object.hasOwn(entry, 'field'), false)
    assert.ok(entry.description)
    assert.ok(entry.title.endsWith('Rang ' + spells[key].level))
  }
})

test('spellStatus names the exact missing reagent or mana deficit for icons and mouseover tooltips', async () => {
  const { spellStatus } = await import('../client/spellRack.js')
  const p = { book: ['fire'], skills: { magic: 10 }, mp: 100, bag: { emberSalt: 0 } }
  const noSalt = spellStatus(p, 'fire', 1000)
  assert.match(noSalt.reason, /Fehlt:.*Glutsalz/)
  assert.equal(noSalt.missingId, 'emberSalt')
  assert.equal(noSalt.badge, '')
  const noMana = spellStatus({ ...p, mp: 2, bag: { emberSalt: 5 } }, 'fire', 1000)
  assert.match(noMana.reason, /Zu wenig Mana/)
  assert.equal(noMana.badge, 'MP')
  assert.equal(noMana.missingId, '')
  const ready = spellStatus({ ...p, mp: 100, bag: { emberSalt: 5 } }, 'fire', 1000)
  assert.equal(ready.reason, '')
  assert.equal(ready.badge, '')
  assert.equal(ready.missingId, '')
})

test('Mit Fokusrune reichen in Leiste, Zauberbuch und Spiel elf Mana für Lebensstrom', async () => {
  const { spellStatus } = await import('../client/spellRack.js')
  const { g, a } = setup(1)
  const p = a.p
  p.weapon = 'magic'
  p.skills.magic = 80
  p.book = ['lifeflow']
  p.bag.herb = p.bag.lifeEssence = 2
  p.bag.wand = 1
  p.equipment = { magic: 'wand' }
  p.enchants = { wand: 'focus' }
  p.mp = 11
  const status = spellStatus(p, 'lifeflow', g.now)
  assert.equal(status.mana, 11)
  assert.equal(status.reason, '')
  const entry = spellEntry(g.snapshot(a), 'lifeflow')
  assert.match(entry.timing, /^11 MP/)
  assert.equal(entry.disabled, false)
  g.handle(a, { op: 'cast', spell: 'lifeflow' })
  assert.equal(p.mp, 0)
  assert.ok(p.lifeflow)
})

test('iPad chat clears the software keyboard in a scaled HUD and follows Safari panning', async () => {
  const { chatViewport } = await import('../client/hudChat.js')
  const hud = { top: 0, bottom: 809, height: 809 }
  for (const height of [809, 862, 920, 1011]) {
    const scale = hud.height / height
    for (const offsetTop of [0, 90, 280]) {
      const area = chatViewport(hud, height, { height: 358, offsetTop })
      const bottom = hud.bottom - area.bottom * scale
      assert.ok(bottom < offsetTop + 358 && bottom > offsetTop + 340)
      assert.ok(bottom - area.height * scale >= offsetTop)
      assert.ok(area.height >= 320)
    }
  }
})

test('chat returns to its normal anchor with a hardware keyboard or resized HUD', async () => {
  const { chatViewport } = await import('../client/hudChat.js')
  const hud = { top: 0, bottom: 358, height: 358 }
  assert.equal(chatViewport(hud, 400, { height: 358, offsetTop: 0 }), null)
  assert.equal(chatViewport(hud, 400, { height: 809, offsetTop: 0 }), null)
  assert.equal(chatViewport(hud, 400, { height: 0, offsetTop: 0 }), null)
  assert.equal(chatViewport(hud, 400, undefined), null)
  assert.deepEqual(chatViewport({ top: 25, bottom: 825, height: 800 }, 1000, { height: 360, offsetTop: 65 }),
    { bottom: 510, height: 430 })
})

test('Beitritt über ein lokales Mitglied auf 40 m erfordert die Zustimmung der Leitung', () => {
  const { g, a, b, c, team } = setup()
  team(a, 'invite', b.p.id)
  team(b, 'accept', b.invite.id)
  assert.equal(g.snapshot(c).nearbyTeams.length, 1)
  c.p.x = b.p.x + 40.1
  assert.ok(!g.snapshot(c).nearbyTeams)
  team(c, 'requestJoin', a.p.team)
  assert.ok(!g.snapshot(a).party.requests)
  c.p.x = b.p.x + 40
  const state = g.snapshot(c)
  assert.equal(state.nearbyTeams[0].name, b.p.name)
  assert.equal(state.nearbyTeams[0].leader, false)
  assert.match(partyPanel(state), /Beitritt anfragen/)
  const before = partyKey(g.snapshot(a))
  team(c, 'requestJoin', a.p.team)
  const pending = g.snapshot(c)
  assert.notDeepEqual(partyKey(state), partyKey(pending))
  assert.match(partyPanel(pending), /Anfrage offen.*withdrawJoin/)
  const id = pending.nearbyTeams[0].pending
  assert.ok(id)
  const leader = g.snapshot(a)
  assert.notDeepEqual(before, partyKey(leader))
  assert.match(partyPanel(leader), /Beitrittsanfragen.*approveJoin.*rejectJoin/)
  assert.equal(leader.party.requests[0].id, id)
  assert.ok(!g.snapshot(b).party.requests)
  team(b, 'approveJoin', id)
  team(a, 'approveJoin', 'fake')
  assert.ok(!c.p.team)
  team(a, 'approveJoin', id)
  team(a, 'approveJoin', id)
  assert.equal(c.p.team, a.p.team)
  assert.equal(g.teams.members(a.p).length, 3)
  assert.ok(!g.snapshot(c).nearbyTeams && !g.snapshot(a).party.requests)
})

test('Beitrittsanfragen lassen sich zurückziehen, ablehnen und verfallen nach 45 Sekunden', () => {
  const { g, a, b, c, team } = setup()
  team(a, 'create')
  team(b, 'create')
  const ask = () => {
    team(c, 'requestJoin', a.p.team)
    return g.snapshot(a).party.requests[0].id
  }
  const first = ask()
  g.now += 5000
  team(c, 'requestJoin', b.p.team)
  assert.ok(!g.snapshot(b).party.requests)
  team(c, 'withdrawJoin', first)
  const second = ask()
  team(a, 'approveJoin', first)
  team(a, 'rejectJoin', second)
  team(c, 'requestJoin', a.p.team)
  assert.ok(!g.snapshot(a).party.requests)
  g.now += 5000
  const last = ask()
  g.now += 45000
  team(a, 'approveJoin', last)
  g.teams.expire()
  assert.ok(!c.p.team && !g.snapshot(a).party.requests)
  assert.equal(g.teams.applications.size, 0)
})

test('Beitritt prüft Sichtbarkeit, Raum, Distanz, Leitungswechsel und Wiederanmeldung', () => {
  const { g, a, b, c, team } = setup()
  team(a, 'create')
  for (const fields of [{ hidden: g.now + 5000 }, { invisibleUntil: g.now + 5000 }, { room: { venue: 'inn' } }]) {
    Object.assign(a.p, fields)
    assert.ok(!g.teams.nearbyTeams(c))
    team(c, 'requestJoin', a.p.team)
    assert.equal(g.teams.applications.size, 0)
    for (const k of Object.keys(fields)) delete a.p[k]
  }
  team(a, 'invite', b.p.id)
  team(b, 'accept', b.invite.id)
  const ask = () => {
    g.now += 5000
    team(c, 'requestJoin', a.p.team)
    return g.snapshot(a).party.requests[0].id
  }
  const first = ask()
  c.p.x += 60
  team(a, 'approveJoin', first)
  g.teams.expire()
  c.p.x -= 60
  const second = ask()
  team(a, 'transfer', b.p.id)
  team(b, 'transfer', a.p.id)
  team(a, 'approveJoin', second)
  const last = ask()
  g.leave(c, true, true)
  const back = g.login(c.p.name, () => {})
  team(a, 'approveJoin', last)
  assert.ok(!back.p.team && !g.snapshot(a).party.requests)
})

test('Zwei Anfragen für den letzten Platz überfüllen das Team auch beim erneuten Freiwerden nicht', () => {
  const { g, a, team, sessions } = setup(6)
  for (const q of sessions.slice(1, 4)) {
    g.now += 1500
    team(a, 'invite', q.p.id)
    team(q, 'accept', q.invite.id)
  }
  const [one, two] = sessions.slice(4)
  for (const q of [one, two]) team(q, 'requestJoin', a.p.team)
  const [r, s] = g.snapshot(a).party.requests
  team(a, 'approveJoin', r.id)
  assert.equal(g.teams.members(a.p).length, 5)
  assert.ok(!g.snapshot(two).nearbyTeams)
  team(one, 'leave')
  team(a, 'approveJoin', s.id)
  assert.ok(!two.p.team)
})

test('Regionschat, Einladungen und Gruppensuche teilen die 40-m-Grenze auch bei Nacht', () => {
  const { g, a, b, c, team, scene } = setup()
  b.p.x = a.p.x + 40
  assert.match(scene().card, /data-action="invite"/)
  g.viewRange = () => 13
  assert.equal(scene().q, undefined)
  const find = () => g.snapshot(a).nearbyPlayers?.find(o => o.id === b.p.id)
  assert.equal(find().name, b.p.name)
  assert.ok(!('x' in find()))
  for (const patch of [{hidden:g.now+1000}, {room:{id:'other'}}, {trip:{}}, {jail:{}}, {hp:0}]) {
    const key = Object.keys(patch)[0], old = b.p[key]
    Object.assign(b.p, patch)
    assert.ok(!find())
    team(a,'invite',b.p.id)
    assert.ok(!a.p.team)
    b.p[key] = old
  }
  team(a, 'invite', b.p.id)
  assert.equal(find().invited, true)
  team(b, 'accept', b.invite.id)
  assert.ok(!find())
  assert.match(partyPanel(g.snapshot(c)), /Spieler1/)
  assert.match(scene(c,a).card, /requestJoin/)
  team(c, 'requestJoin', a.p.team)
  team(a, 'approveJoin', g.snapshot(a).party.requests[0].id)
  assert.equal(c.p.team, b.p.team)
})
