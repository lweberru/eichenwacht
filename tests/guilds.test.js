import { guildOrders, thresholds, guildPurse, objectiveNames } from '../client/guildOrders.js'
import { record } from '../server/journeys.js'
import { depths } from '../client/depths.js'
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
test('Guild name suggestions are private to the requesting officer and include offline characters', () => {
  const { g, a, b, c, d, guild, create, join, book } = realm()
  create()
  join(b)
  create(c, 'Andere Gilde')
  const query = { guild: a.p.guild, search: 41, query: 'iv' }
  for (const s of [b, c, d]) {
    guild(s, 'suggest', query)
    assert.ok(!s.messages.some((m) => m.guildSuggestions))
  }
  assert.doesNotMatch(guildPanel(g.snapshot(b), book(b), 'mine'), /guild-invite/)
  guild(a, 'rank', { id: b.p.id, rank: 3 })
  const html = guildPanel(g.snapshot(b), book(b), 'mine')
  assert.match(html, /id="guild-invite" role="combobox"/)
  assert.match(html, /data-guild="invite"[^>]+disabled/)
  g.leave(d, true)
  guild(b, 'suggest', query)
  assert.deepEqual(b.messages.at(-1).guildSuggestions, {
    search: 41,
    matches: [{ id: d.p.id, name: 'Ivar' }],
  })
  assert.ok(!a.messages.some((m) => m.guildSuggestions))
  assert.equal(book(a).mine.requests.length, 0)
  g.handle(b, { op: 'guild', action: 'invite', guild: a.p.guild, id: d.p.id })
  assert.equal(book(d).inbox[0].by, b.p.name)
  assert.equal(d.p.guild, undefined)
})
test('Guild search ranks exact and prefix matches first, supports umlauts and limits replies', () => {
  const { g, a, guild, create } = realm()
  create()
  const matches = (query) => {
    guild(a, 'suggest', { search: 7, query })
    return a.messages.at(-1).guildSuggestions.matches.map((q) => q.name)
  }
  for (const name of ['Anna von See', 'Annabel', 'Hanna', 'Anna', 'Jörg Weiß', 'Annika', 'Annerose'])
    g.create(name, name)
  assert.deepEqual(matches('  aNNa '), ['Anna', 'Anna von See', 'Annabel', 'Hanna'])
  assert.equal(matches('ann').length, 5)
  for (const text of ['Jörg', 'joerg', 'jorg', 'weiss', 'JO\u0308RG    WEI'])
    assert.deepEqual(matches(text), ['Jörg Weiß'])
  for (const text of ['', ' ', null, {}, 'x'.repeat(19)]) assert.deepEqual(matches(text), [])
})
test('The guild picker excludes members, applications and live invitations, and rechecks on send', () => {
  const { g, a, b, c, d, guild, create, book } = realm()
  create()
  const find = (name) => {
    guild(a, 'suggest', { search: 9, query: name })
    return a.messages.at(-1).guildSuggestions.matches
  }
  assert.deepEqual(find(a.p.name), [])
  const [picked] = find(c.p.name)
  create(c, 'Südwacht')
  assert.deepEqual(find(c.p.name), [])
  guild(a, 'invite', { id: picked.id })
  assert.equal(book(a).mine.requests.length, 0)
  guild(b, 'apply')
  guild(a, 'invite', { id: d.p.id })
  assert.deepEqual(find(b.p.name), [])
  assert.deepEqual(find(d.p.name), [])
  g.now += week
  assert.equal(find(b.p.name)[0].id, b.p.id)
  assert.equal(find(d.p.name)[0].id, d.p.id)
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
    assert.deepEqual(s.messages, [{ guildChat: message.text, guild: a.p.guild, name: a.p.name, id: a.p.id }])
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
test('Guild protection prevents PvP, theft and damage. Group spells include nearby guildmates while single-target heals require a team.', () => {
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
  assert.doesNotMatch(card, /data-choice="(risk|attack|steal|heal|lifeflow|ward)"/)
  assert.match(card, /data-action="invite"/)
  // Group spells reach nearby guildmates; single-target heal does not
  assert.deepEqual(
    groupTargets(g, a.p, 'chorus').map((q) => q.id),
    [a.p.id, b.p.id],
  )
  op(a, { op: 'cast', spell: 'heal', id: b.p.id })
  assert.equal(b.p.hp, 50)
  a.p.book.push('chorus')
  a.p.skills.magic = 30
  a.p.bag.herb = 3
  a.p.bag.lifeEssence = 3
  a.p.mp = 100
  op(a, { op: 'cast', spell: 'chorus' })
  assert.ok(b.p.hp > 50)
  const before = a.p.bag.gold || 0
  g.hit(a.p, { x: 2, z: -25, type: 'wolf', hp: 1, seconds: 10 }, 2)
  assert.equal(a.p.bag.gold, before + 9)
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

test('Guild missions require officer approval, unlock by renown and cannot be replaced or cancelled with stale tokens', () => {
  const { a, b, c, create, guild, join, book, g } = realm()
  create()
  join(b)
  assert.equal(book(a).mine.level, 1)
  for (const id of ['patrol', 'siege', 'unknown', '__proto__', null]) {
    guild(a, 'startOrder', { id })
    assert.equal(book(a).mine.order, undefined)
  }
  guild(b, 'startOrder', { id: 'bridge' })
  guild(c, 'startOrder', { id: 'bridge', guild: a.p.guild })
  assert.equal(book(a).mine.order, undefined)
  guild(a, 'rank', { id: b.p.id, rank: 3 })
  guild(b, 'startOrder', { id: 'bridge' })
  const { token } = book(b).mine.order
  guild(a, 'startOrder', { id: 'lanterns' })
  guild(b, 'stopOrder', { id: token })
  assert.equal(book(a).mine.order.id, 'bridge')
  guild(a, 'stopOrder', { id: token })
  guild(a, 'startOrder', { id: 'bridge' })
  guild(a, 'stopOrder', { id: token })
  assert.notEqual(book(a).mine.order.token, token)
  const html = guildPanel(g.snapshot(b), book(b), 'orders')
  assert.doesNotMatch(html, /data-guild="stopOrder"/)
  assert.match(html, /Holz gewinnen/)
  assert.equal(book(c).mine, undefined)
  assert.equal(book(c).directory[0].level, 1)
  assert.equal(book(c).directory[0].order, undefined)
})

test('Crafted items from two guild members add up after restart. Shares are private and credited once, including offline.', () => {
  const first = realm()
  first.create()
  first.join(first.b)
  first.join(first.c)
  Object.assign(first.a.p.bag, { torch: 100, wood: 8, resin: 8 })
  first.guild(first.a, 'startOrder', { id: 'lanterns' })
  first.guild(first.b, 'contribute', { id: 'lanterns', value: 100 })
  assert.deepEqual(first.book(first.a).mine.order.done, {})
  for (let i = 0; i < 7; i++) first.op(first.a, { op: 'craft', item: 'torch' })
  assert.equal(first.a.p.bag.torch, 114)
  const { a, b, c, d, op, g, book } = realm(structuredClone(first.g.db))
  assert.deepEqual(book(b).mine.order.done, { torch: 12 })
  assert.equal(book(a).mine.order.own, 1)
  assert.equal(book(b).mine.order.own, 0)
  g.leave(a, true)
  d.p.bag.herb = 8
  op(d, { op: 'craft', item: 'bandage' })
  assert.equal(book(c).mine.order.done.bandage, undefined)
  b.p.bag.herb = 10
  for (let i = 0; i < 5; i++) op(b, { op: 'craft', item: 'bandage' })
  assert.equal(book(c).mine.order, undefined)
  assert.equal(book(c).mine.renown, 60)
  assert.equal(a.p.bag.gold, 30)
  assert.equal(b.p.bag.gold, 40)
  assert.equal(c.p.bag.gold, 10)
  assert.equal(book(c).mine.history[0].own, 0)
  assert.equal(book(b).mine.history[0].own, 30)
  assert.ok(!book(c).mine.history[0].payout)
  assert.equal(book(d).directory[0].history, undefined)
  const again = realm(structuredClone(g.db))
  again.guild(again.a, 'startOrder', { id: 'lanterns' })
  assert.ok(!again.book(again.a).mine.order)
  assert.equal(again.a.p.bag.gold, 30)
  assert.match(
    guildPanel(again.g.snapshot(again.a), again.book(again.a), 'orders'),
    /Dein Anteil 30 Gold/,
  )
})

test('A guild kill counts only once. Overworld kills do not count for dungeon orders, characters cannot forge progress', () => {
  const { a, b, c, guild, op, create, join, g, book } = realm()
  create()
  join(b)
  const group = g.guilds.find(a.p.guild)
  group.renown = 360
  guild(a, 'startOrder', { id: 'patrol' })
  op(a, { op: 'guild', action: 'progress', guild: a.p.guild, amount: 8, id: 'orcs' })
  assert.deepEqual(book(a).mine.order.done, {})
  const enemy = (type, x = 70) => ({ id: 'mob', type, x, z: 2, hp: 3, seconds: 60 })
  const m = enemy('orc')
  g.hit(b.p, m, 5)
  g.hit(b.p, m, 5)
  g.hit(c.p, enemy('orcChief'), 5)
  assert.deepEqual(book(a).mine.order.done, { orcs: 1 })
  guild(a, 'stopOrder', { id: group.order.token })
  guild(a, 'startOrder', { id: 'depths' })
  g.hit(b.p, enemy('skeleton'), 5)
  assert.deepEqual(book(b).mine.order.done, {})
  g.hit(b.p, enemy('skeleton', depths[0].x), 5)
  assert.equal(book(a).mine.order.done.underground, 1)
})

test('Capped contributions, earned shares after leaving, levels, order rotation and eight-entry log', () => {
  const { a, b, c, create, join, guild, book, g } = realm()
  create()
  join(b)
  join(c)
  const goods = (s, item, n) => g.quests.collect(s.p, item, n)
  guild(a, 'startOrder', { id: 'bridge' })
  goods(b, 'wood', 12)
  guild(b, 'leave')
  goods(b, 'ore', 50)
  assert.ok(!book(a).mine.order.done.ore)
  goods(a, 'wood', 999)
  goods(c, 'ore', 12)
  assert.equal(a.p.bag.gold, 16)
  assert.equal(b.p.bag.gold, 26)
  assert.equal(c.p.bag.gold, 42)
  assert.equal(book(a).mine.renown, 60)
  guild(a, 'startOrder', { id: 'ferry' })
  goods(a, 'fish', 12)
  goods(c, 'bread', 6)
  assert.equal(book(b).directory[0].level, 2)
  guild(a, 'startOrder', { id: 'patrol' })
  assert.equal(book(c).mine.order.id, 'patrol')
  guild(a, 'stopOrder', { id: book(a).mine.order.token })
  for (let i = 0; i < 10; i++) {
    const id = i % 2 ? 'ferry' : 'bridge'
    guild(a, 'startOrder', { id })
    for (const [item, n] of Object.entries(i % 2 ? { fish: 12, bread: 6 } : { wood: 24, ore: 12 }))
      goods(a, item, n)
    if (!i) assert.equal(book(a).mine.history[0].gold, 67)
  }
  assert.equal(book(a).mine.history.length, 8)
  assert.equal(book(a).mine.level, 3)
})
test('All eight contracts accept their advertised server events and split exactly the purse at the unlocked level', () => {
  const { g, create, join, guild, book, a, b, c } = realm()
  create()
  join(b)
  join(c)
  const group = g.guilds.find(a.p.guild)
  assert.equal(guildOrders.length, 8)
  for (const job of guildOrders) {
    group.renown = thresholds[job.level - 1]
    const gold = () => [a, b, c].reduce((n, s) => n + (s.p.bag.gold || 0), 0)
    const before = gold()
    guild(a, 'startOrder', { id: job.id })
    assert.equal(book(a).mine.order.id, job.id)
    for (const [key, n] of Object.entries(job.goals)) {
      assert.ok(objectiveNames[key])
      for (let i = 0; i < n; i++) {
        const p = [a, b, c][i % 3].p
        if (key === 'orcs') record(g, p, 'victory', { type: 'orcChief', x: 80, z: 10 })
        else if (key === 'underground')
          record(g, p, 'victory', { type: 'skeleton', x: depths[0].x, z: 4 })
        else if (key === 'errands') record(g, p, 'order', 'mira')
        else g.quests.collect(p, key, 1)
      }
    }
    assert.equal(book(b).mine.order, undefined)
    const latest = book(c).mine.history[0]
    assert.equal(latest.id, job.id)
    assert.equal(latest.renown, job.renown * 1.25)
    assert.equal(latest.gold, guildPurse(job, job.level))
    assert.equal(gold() - before, latest.gold)
    assert.equal(
      latest.gold,
      [a, b, c].reduce((sum, s) => sum + book(s).mine.history[0].own, 0),
    )
  }
  assert.equal(book(a).mine.level, 5)
  assert.match(guildPanel(g.snapshot(a), book(a), 'orders'), /20 % mehr Auftragsgold/)
})
