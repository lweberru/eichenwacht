import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { stoneCost } from '../client/heraldry.js'
import { layout, week } from '../client/estate.js'
import { playerCard } from '../client/cooperation.js'
import { guildPanel } from '../client/guilds.js'
import { houseInterior } from '../client/models.js'
import { sleep } from '../server/survival.js'
import { groupTargets } from '../server/combat.js'

function realm(db = { spawns: [] }) {
  const g = new Game(db)
  g.now = Math.max(g.now, ...g.db.homes.map((h) => h.visited))
  function login(name) {
    if (!g.db.players[name]) g.create(name, name)
    const messages = []
    const s = g.login(name, (m) => messages.push(m))
    s.messages = messages
    return s
  }
  const [a, b, c, d] = ['Marlis', 'Hagen', 'Nele', 'Ivar'].map(login)
  function build(s) {
    const h = {
      id: 'h' + s.p.id,
      type: 'house',
      x: 92 + g.db.homes.length * 20,
      z: -90,
      owner: s.p.id,
      r: 3,
      size: 0,
      style: 0,
      decor: 0,
      guests: [],
      sleepers: [],
      wear: 0,
      visited: g.now,
      bag: { gold: 500 },
      items: { stove: 1, bed: 1 },
      center: 2200 + 100 * g.db.homes.length,
    }
    g.db.homes.push(h)
    Object.assign(s.p.bag, stoneCost)
    enter(s, h)
    return h
  }
  function enter(s, h) {
    Object.assign(s.p, { x: h.x, z: h.z + 4 })
    op(s, { op: 'enter', item: h.id })
  }
  const op = (s, m) => {
    g.now += 1600
    g.handle(s, m)
  }
  const guild = (s, action, options = {}) =>
    op(s, { op: 'guild', action, guild: s.p.guild || a.p.guild, ...options })
  const book = (s) => g.guilds.book(s.p)
  const create = (s = a, name = 'Die Morgenwacht') => {
    const h = build(s)
    guild(s, 'create', { name, crest: 7 })
    return h
  }
  const join = (s, lead = a) => {
    guild(s, 'apply', { guild: lead.p.guild })
    guild(lead, 'approve', { id: book(s).inbox[0].id })
  }
  return { g, a, b, c, d, op, guild, enter, build, book, create, join }
}
test('Only the owner can build one paid stone from inside. Directory is public, hall and roster private.', () => {
  const { g, a, b, c, enter, build, guild, book, op } = realm()
  const args = { name: 'Die Morgenwacht', crest: 7 }
  guild(a, 'create', args)
  assert.equal(a.p.guild, undefined)
  const h = build(a)
  h.guests.push(b.p.id)
  enter(b, h)
  Object.assign(b.p.bag, stoneCost)
  guild(b, 'create', args)
  assert.ok(!b.p.guild)
  for (const change of [{ name: '<b>Test' }, { crest: 36 }, { crest: null }, { crest: 2.4 }]) {
    guild(a, 'create', { ...args, ...change })
    assert.equal(a.p.bag.gold, stoneCost.gold)
  }
  a.p.bag.ore--
  guild(a, 'create', args)
  assert.ok(!h.stone)
  a.p.bag.ore++
  guild(a, 'create', args)
  assert.equal(a.p.guildRank, 4)
  assert.equal(a.p.bag.gold, undefined)
  assert.deepEqual(h.stone, { id: a.p.guild, ...args })
  assert.equal(g.snapshot(c).homes[0].stone, undefined)
  assert.equal(book(c).mine, undefined)
  assert.equal(book(c).directory[0].master, a.p.name)
  assert.equal(book(c).directory[0].count, 1)
  const stone = layout(a.p.room).find((o) => o.type === 'guildstone')
  Object.assign(a.p, { x: stone.x - 1, z: 0 })
  op(a, { op: 'act', key: 0, id: 'guildstone' })
  assert.equal(a.messages.at(-1).panel, 'guilds')
  assert.ok(
    houseInterior(a.p.room).children.every((part) => part.position.toArray().every(Number.isFinite)),
  )
  const v = build(c)
  guild(c, 'create', { ...args, name: ' DIE   morgenwacht ' })
  assert.ok(!v.stone)
  assert.equal(c.p.bag.gold, stoneCost.gold)
})
test('Invitations require the named player and survive restart. Decline, expiry and demotion invalidate them.', () => {
  const first = realm()
  first.create()
  first.guild(first.a, 'invite', { name: 'hagen' })
  const { g, guild, a, b, c, d, book, join } = realm(structuredClone(first.g.db))
  const { id } = book(b).inbox[0]
  assert.ok(!b.p.guild)
  guild(c, 'accept', { id })
  guild(a, 'approve', { id })
  assert.ok(!c.p.guild && !b.p.guild)
  guild(b, 'decline', { id })
  guild(b, 'accept', { id })
  assert.ok(!b.p.guild)
  guild(a, 'invite', { id: b.p.id })
  const stale = book(b).inbox[0].id
  g.now += week
  guild(b, 'accept', { id: stale })
  assert.ok(!b.p.guild)
  guild(a, 'invite', { id: b.p.id })
  guild(b, 'accept', { id: book(b).inbox[0].id })
  assert.equal(b.p.guild, a.p.guild)
  assert.equal(b.p.guildRank, 1)
  guild(a, 'rank', { id: b.p.id, rank: 3 })
  guild(b, 'invite', { name: d.p.name })
  const ticket = book(d).inbox[0].id
  guild(a, 'rank', { id: b.p.id, rank: 1 })
  guild(d, 'accept', { id: ticket })
  assert.ok(!d.p.guild)
  join(c)
  assert.equal(book(a).mine.count, 3)
})
test('Applicants can withdraw. Only officers can approve. Only one master can set ranks or hand over.', () => {
  const { guild, a, b, c, d, book, join, create } = realm()
  const h = create()
  join(b)
  guild(c, 'apply')
  const id = book(c).inbox[0].id
  guild(b, 'approve', { id })
  guild(c, 'accept', { id })
  assert.ok(!c.p.guild)
  guild(c, 'cancel', { id })
  guild(a, 'approve', { id })
  assert.ok(!c.p.guild)
  guild(c, 'apply')
  const fresh = book(c).inbox[0].id
  for (const rank of [0, 4, 99, 1.2, '3']) guild(a, 'rank', { rank, id: b.p.id })
  assert.equal(b.p.guildRank, 1)
  guild(a, 'rank', { rank: 2, id: b.p.id })
  guild(b, 'approve', { id: fresh })
  assert.ok(!c.p.guild)
  assert.ok(!book(b).mine.requests)
  guild(a, 'rank', { rank: 3, id: b.p.id })
  guild(b, 'approve', { id: fresh })
  assert.equal(c.p.guild, a.p.guild)
  guild(b, 'rank', { rank: 3, id: c.p.id })
  guild(b, 'remove', { id: c.p.id })
  guild(b, 'transfer', { id: c.p.id })
  assert.equal(c.p.guildRank, 1)
  guild(a, 'transfer', { id: d.p.id })
  guild(a, 'leave')
  assert.equal(a.p.guildRank, 4)
  guild(a, 'transfer', { id: b.p.id })
  assert.deepEqual(
    book(b).mine.members.map((q) => q.rank),
    [4, 3, 1],
  )
  guild(a, 'transfer', { id: c.p.id })
  assert.equal(b.p.guildRank, 4)
  assert.equal(h.owner, a.p.id)
  assert.equal(book(d).directory[0].master, b.p.name)
  guild(d, 'apply')
  guild(a, 'reject', { id: book(d).inbox[0].id })
  assert.equal(book(d).inbox.length, 0)
})
test('Two guilds remain isolated. Guild chats do not reach the public feed, history, old members or another guild.', () => {
  const { g, guild, op, a, b, c, d, book, create, join } = realm()
  create()
  create(c, 'Boten')
  guild(b, 'apply', { guild: c.p.guild })
  join(b)
  assert.deepEqual(book(c).mine.requests, [])
  guild(d, 'apply', { guild: c.p.guild })
  guild(a, 'approve', { guild: c.p.guild, id: book(d).inbox[0].id })
  assert.ok(!d.p.guild)
  guild(c, 'approve', { guild: c.p.guild, id: book(d).inbox[0].id })
  const message = { op: 'guildChat', guild: a.p.guild, text: 'Sammeln um Mitternacht' }
  for (const s of [a, b, c, d]) s.messages.length = 0
  op(c, message)
  op(a, message)
  for (const s of [a, b])
    assert.deepEqual(s.messages, [{ guildChat: message.text, guild: a.p.guild, name: a.p.name }])
  for (const s of [c, d]) assert.deepEqual(s.messages, [])
  assert.ok(!JSON.stringify(g.db).includes(message.text))
  guild(a, 'remove', { id: b.p.id })
  op(a, message)
  op(b, message)
  assert.equal(b.messages.filter((m) => m.guildChat).length, 1)
  assert.equal(a.messages.filter((m) => m.guildChat).length, 2)
  op(b, { op: 'chat', text: 'Guten Tag' })
  assert.equal(c.messages.at(-1).chat, 'Guten Tag')
})
test('Notices are member-only, escaped and editable from rank two', () => {
  const { g, guild, a, b, c, book, create, join } = realm()
  create()
  join(b)
  const text = '<img src=x onerror=alert()>'
  guild(b, 'notice', { text })
  assert.ok(!book(a).mine.notice)
  guild(a, 'rank', { rank: 2, id: b.p.id })
  guild(b, 'notice', { text })
  assert.ok(!JSON.stringify(book(c)).includes(text))
  const html = guildPanel(g.snapshot(a), book(a), 'mine')
  assert.match(html, /&lt;img/)
  assert.doesNotMatch(html, /<img/)
  assert.doesNotMatch(guildPanel(g.snapshot(b), book(b), 'mine'), /data-guild="transfer"/)
})
test('Guild protection prevents PvP, theft and damage. Healing and rescue work without sharing team spells or loot.', () => {
  const { g, a, b, c, create, join, op, guild } = realm()
  const home = create()
  join(b)
  g.housing.leave(a.p, home)
  for (const [i, s] of [a, b, c].entries()) Object.assign(s.p, { x: 2 + i, z: -25 })
  assert.ok(g.canPvP(a.p, c.p))
  assert.ok(!g.canPvP(a.p, b.p) && !g.canPvP(b.p, a.p))
  assert.equal(g.enemy(a.p, b.p.id, 10), undefined)
  g.hit(a.p, b.p, 500)
  g.hurt(b.p, 500, a.p)
  op(a, { op: 'steal', id: b.p.id })
  op(a, { op: 'act', key: 1, id: b.p.id })
  a.p.weapon = 'magic'
  op(a, { op: 'cast', spell: 'fire', id: b.p.id })
  assert.equal(b.p.hp, 100)
  assert.equal(b.p.bag.gold, 10)
  b.p.hp = 50
  const frame = g.snapshot(a)
  const card = playerCard(
    frame,
    frame.entities.find((q) => q.id === b.p.id),
    true,
  )
  assert.doesNotMatch(card, /data-choice="(risk|attack|steal)"/)
  assert.match(card, /data-choice="heal"/)
  assert.match(card, /data-action="invite"/)
  assert.deepEqual(groupTargets(g, a.p, 'chorus'), [])
  op(a, { op: 'cast', spell: 'heal', id: b.p.id })
  assert.ok(b.p.hp > 50)
  g.teams.reward(a.p, { x: 2, z: -25 }, { gold: 30 })
  assert.equal(b.p.bag.gold, 10)
  const rescue = () => {
    const loot = { id: 'drop', bag: { wood: 17 }, ownerId: b.p.id }
    assert.ok(g.teams.rescue(a.p, loot))
    assert.ok(!a.p.bag.wood)
  }
  rescue()
  op(a, { op: 'team', action: 'returnPack', id: 'drop' })
  assert.equal(b.p.bag.wood, 17)
  rescue()
  guild(b, 'leave')
  assert.equal(b.p.bag.wood, 34)
  assert.ok(!a.p.rescued?.length)
  assert.ok(g.canPvP(a.p, b.p))
})
test('Guild access allows cooking and sleep, keeps storage private, and revokes even offline beds. Personal keys survive.', () => {
  const { g, create, join, guild, enter, op, a, b, c, d } = realm()
  const h = create()
  join(b)
  join(c)
  enter(d, h)
  assert.ok(!d.p.room)
  enter(b, h)
  assert.equal(b.p.room.stone.id, a.p.guild)
  assert.ok(!g.snapshot(b).homes[0].bag)
  op(b, { op: 'stash', item: 'gold', out: true })
  assert.equal(h.bag.gold, 500)
  Object.assign(b.p.bag, { wood: 1, fish: 1 })
  op(b, { op: 'cook' })
  assert.equal(b.p.bag.bread, 3)
  assert.equal(sleep(g, b), true)
  g.leave(b, true)
  enter(c, h)
  assert.equal(sleep(g, c), false)
  guild(a, 'remove', { id: b.p.id })
  assert.ok(!b.p.room)
  assert.deepEqual(h.sleepers, [])
  op(a, { op: 'grant', item: c.p.name })
  op(a, { op: 'revoke', item: c.p.id })
  assert.ok(c.p.room)
  op(a, { op: 'grant', item: c.p.name })
  guild(c, 'leave')
  assert.ok(c.p.room)
  op(a, { op: 'revoke', item: c.p.id })
  assert.ok(!c.p.room)
})
test('The stone can be moved after succession and a departing house owner keeps their home. Dissolution requires confirmation.', () => {
  const { g, create, build, join, guild, enter, a, b, c, d, book } = realm()
  const old = create()
  join(b)
  join(c)
  const other = build(b)
  enter(c, old)
  guild(a, 'transfer', { id: b.p.id })
  guild(a, 'leave')
  assert.ok(!old.stone && !c.p.room)
  assert.equal(old.owner, a.p.id)
  assert.ok(!book(c).mine.hall)
  guild(b, 'move')
  assert.equal(other.stone.id, c.p.guild)
  enter(c, other)
  guild(d, 'apply', { guild: b.p.guild })
  guild(c, 'disband', { name: 'Die Morgenwacht' })
  guild(b, 'disband', { name: 'falsch' })
  assert.ok(c.p.guild)
  guild(b, 'disband', { name: 'Die Morgenwacht' })
  assert.ok(!other.stone && !c.p.guild && !b.p.guild && !c.p.room)
  assert.ok(b.p.room)
  assert.deepEqual(book(d).inbox, [])
  assert.equal(g.db.guilds.length, 0)
})
test('Heralds can repair a closed guild hall at the door with personal materials, but cannot renovate a different house', () => {
  const { g, guild, create, a, b, c, join, op } = realm()
  const h = create()
  join(b)
  const other = create(c, 'Haus der Ferne')
  h.wear = other.wear = 4
  Object.assign(b.p.bag, { wood: 64, ore: 24 })
  const repair = (target) => op(b, { op: 'repair', item: target.id })
  Object.assign(b.p, { x: h.x, z: h.z + 4 })
  repair(h)
  assert.equal(h.wear, 4)
  guild(a, 'rank', { id: b.p.id, rank: 2 })
  repair(h)
  assert.equal(h.wear, 3)
  assert.equal(b.p.bag.wood, 32)
  Object.assign(b.p, { x: other.x, z: other.z + 4 })
  repair(other)
  repair(h)
  assert.equal(other.wear, 4)
  assert.equal(h.wear, 3)
  assert.equal(b.p.bag.ore, 12)
  assert.equal(g.snapshot(b).homes.find((v) => v.id === other.id).stone, undefined)
})
