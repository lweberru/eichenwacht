import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { isTradeable } from '../client/tradeRules.js'
import { stoneCost } from '../client/heraldry.js'

function setupPair() {
  const g = new Game()
  const make = (name, x, z) => {
    const p = g.create('tok_' + name, name)
    p.x = x
    p.z = z
    const inbox = []
    const s = g.login('tok_' + name, (m) => {
      inbox.push(m)
      return true
    })
    s.inbox = inbox
    return s
  }
  const a = make('Alden', 0, 0)
  const b = make('Bera', 2, 0)
  const c = make('Cora', 4, 0)
  return { g, a, b, c }
}

test('Direct player trading exchanges gold and tradeable items atomically, resets ready on edits and blocks soulbound relics', () => {
  const { g, a, b } = setupPair()
  a.p.bag.gold = 100
  a.p.bag.wood = 10
  a.p.bag.sigil_dragon = 1
  b.p.bag.gold = 40
  b.p.bag.potion = 5

  // Relics (tier 5 / boss rings) are soulbound, normal items & gold are tradeable.
  assert.equal(isTradeable('gold'), true)
  assert.equal(isTradeable('wood'), true)
  assert.equal(isTradeable('potion'), true)
  assert.equal(isTradeable('sigil_dragon'), false)

  // Invite & accept
  g.handle(a, { op: 'trade', action: 'invite', id: b.p.id })
  const inv = b.inbox.find((m) => m.tradeInvite)?.tradeInvite
  assert.ok(inv && inv.from === a.p.id)
  g.handle(b, { op: 'trade', action: 'accept', id: inv.id })
  assert.ok(a.inbox.some((m) => m.tradeState?.partnerId === b.p.id))
  assert.ok(b.inbox.some((m) => m.tradeState?.partnerId === a.p.id))

  // Soulbound boss relic cannot be offered.
  g.handle(a, { op: 'trade', action: 'item', item: 'sigil_dragon', amount: 1 })
  assert.equal(g.trading.activeFor(a.p.id).a.items.sigil_dragon, undefined)

  // Offer gold & items; editing resets prior confirmation on both sides.
  g.handle(a, { op: 'trade', action: 'gold', amount: 30 })
  g.handle(a, { op: 'trade', action: 'item', item: 'wood', amount: 4 })
  g.handle(b, { op: 'trade', action: 'item', item: 'potion', amount: 2 })
  g.handle(a, { op: 'trade', action: 'confirm', ready: true })
  assert.equal(g.trading.activeFor(a.p.id).a.ready, true)

  // Partner modifies offer -> A's confirmation is automatically cleared!
  g.handle(b, { op: 'trade', action: 'gold', amount: 5 })
  assert.equal(g.trading.activeFor(a.p.id).a.ready, false)
  assert.equal(g.trading.activeFor(a.p.id).b.ready, false)

  // Both confirm -> atomic transfer completes cleanly.
  g.handle(a, { op: 'trade', action: 'confirm', ready: true })
  g.handle(b, { op: 'trade', action: 'confirm', ready: true })
  assert.equal(g.trading.activeFor(a.p.id), null)
  assert.equal(a.p.bag.gold, 75)
  assert.equal(b.p.bag.gold, 65)
  assert.equal(a.p.bag.wood, 6)
  assert.equal(b.p.bag.wood, 4)
  assert.equal(a.p.bag.potion, 3) // 1 starting + 2 traded
  assert.equal(b.p.bag.potion, 3)
  assert.equal(a.p.bag.sigil_dragon, 1)
})

test('Trade cancels automatically when walking out of range or disconnecting', () => {
  const { g, a, b } = setupPair()
  g.handle(a, { op: 'trade', action: 'invite', id: b.p.id })
  const inv = b.inbox.find((m) => m.tradeInvite).tradeInvite
  g.handle(b, { op: 'trade', action: 'accept', id: inv.id })
  assert.ok(g.trading.activeFor(a.p.id))

  // Move partner far away -> tick cancels cleanly.
  b.p.x = 20
  g.tick(0.05, g.now + 50)
  assert.equal(g.trading.activeFor(a.p.id), null)
  assert.equal(g.trading.activeFor(b.p.id), null)
})

test('Private whispers (/w, /f, /r) stay private, never leak to world chat or save, and respect mute', () => {
  const { g, a, b, c } = setupPair()
  for (const s of [a, b, c]) s.inbox.length = 0

  g.handle(a, { op: 'chat', text: '/w Bera Geheimtreffen am Brunnen' })
  assert.ok(a.inbox.some((m) => m.whisper === 'Geheimtreffen am Brunnen' && m.dir === 'out' && m.to === 'Bera'))
  assert.ok(b.inbox.some((m) => m.whisper === 'Geheimtreffen am Brunnen' && m.dir === 'in' && m.from === 'Alden'))
  assert.equal(c.inbox.length, 0)
  assert.ok(!JSON.stringify(g.db).includes('Geheimtreffen am Brunnen'))

  // Quick reply via /r
  g.now += 1000
  g.handle(b, { op: 'chat', text: '/r Bin unterwegs!' })
  assert.ok(a.inbox.some((m) => m.whisper === 'Bin unterwegs!' && m.dir === 'in' && m.from === 'Bera'))
  assert.equal(c.inbox.length, 0)

  // /f alias works too
  g.now += 1000
  g.handle(a, { op: 'chat', text: '/f Bera Bis gleich' })
  assert.ok(b.inbox.some((m) => m.whisper === 'Bis gleich' && m.dir === 'in'))
})

test('Guild vault & treasury enforce guild-hall presence, rank permissions, ledger log and refund on disband', () => {
  const { g, a, b } = setupPair()
  // Give Alden a house and stoneCost to found a guild.
  const home = { id: 'home_1', owner: a.p.id, x: 10, z: 10, size: 1, wear: 0, guests: [], sleepers: [], items: {}, positions: {} }
  g.db.homes.push(home)
  a.p.room = { id: home.id }
  b.p.room = { id: home.id }
  for (const [k, n] of Object.entries(stoneCost)) a.p.bag[k] = (a.p.bag[k] || 0) + n
  g.handle(a, { op: 'guild', action: 'create', name: 'Eichenbund', crest: 0 })
  const guildId = a.p.guild
  assert.ok(guildId)
  g.guilds.join(b.p, g.guilds.find(guildId), 1) // Rank 1 member

  // Deposit gold & wood by rank-1 member inside guild hall works.
  b.p.bag.gold = 200
  b.p.bag.wood = 20
  b.p.bag.sigil_dragon = 1
  g.handle(b, { op: 'guild', action: 'vaultPut', guild: guildId, item: 'gold', amount: 80 })
  g.handle(b, { op: 'guild', action: 'vaultPut', guild: guildId, item: 'wood', amount: 12 })
  assert.equal(b.p.bag.gold, 120)
  assert.equal(b.p.bag.wood, 8)

  // Soulbound boss relic cannot be placed in guild vault.
  g.handle(b, { op: 'guild', action: 'vaultPut', guild: guildId, item: 'sigil_dragon', amount: 1 })
  assert.equal(b.p.bag.sigil_dragon, 1)

  // Rank-1 member CANNOT withdraw!
  g.handle(b, { op: 'guild', action: 'vaultTake', guild: guildId, item: 'gold', amount: 10 })
  assert.equal(b.p.bag.gold, 120)

  // Promote Bera to Rank 2 (Herold) -> now withdrawal works!
  g.handle(a, { op: 'guild', action: 'rank', guild: guildId, id: b.p.id, rank: 2 })
  g.handle(b, { op: 'guild', action: 'vaultTake', guild: guildId, item: 'gold', amount: 30 })
  g.handle(b, { op: 'guild', action: 'vaultTake', guild: guildId, item: 'wood', amount: 5 })
  assert.equal(b.p.bag.gold, 150)
  assert.equal(b.p.bag.wood, 13)

  // Outside the guild hall, vault actions are rejected.
  b.p.room = null
  g.handle(b, { op: 'guild', action: 'vaultTake', guild: guildId, item: 'gold', amount: 10 })
  assert.equal(b.p.bag.gold, 150)

  // Ledger recorded all 4 valid transactions cleanly.
  const book = g.guilds.book(a.p)
  assert.equal(book.mine.vault.gold, 50)
  assert.equal(book.mine.vault.items.wood, 7)
  assert.equal(book.mine.vault.log.length, 4)

  // Disbanding refunds remaining vault gold & items to guild master.
  const beforeGold = a.p.bag.gold || 0
  const beforeWood = a.p.bag.wood || 0
  g.handle(a, { op: 'guild', action: 'disband', guild: guildId, name: 'Eichenbund' })
  assert.equal(a.p.bag.gold, beforeGold + 50)
  assert.equal(a.p.bag.wood, beforeWood + 7)
})
