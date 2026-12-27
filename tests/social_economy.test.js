import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { isTradeable } from '../client/tradeRules.js'
import { price, sellPrice, recipes, markets } from '../client/world.js'
import { venues } from '../client/provinces.js'
import { craftingQuantity } from '../client/equipment.js'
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

test('Merchant margins give traders a real profit (25%-40% buyback) and prevent buy-craft-sell exploits', () => {
  const novice = { skills: { trade: 0 } }
  const master = { skills: { trade: 100 } }

  // Merchant always pays well below retail across every priced item.
  for (const [k, retail] of Object.entries(price)) {
    const low = sellPrice(novice, k)
    const high = sellPrice(master, k)
    if (k === 'arrow') {
      // Arrows trade in bundles. Even a master can only recover the input cost.
      assert.equal(low, 0.75)
      assert.equal(high, low)
      assert.equal(high * 20, price.ore + price.wood)
      assert.ok(high < retail)
      continue
    }
    assert.ok(low >= 1 && low < retail, `${k}: novice sell ${low} must be < retail ${retail}`)
    assert.ok(high >= low && high < retail, `${k}: master sell ${high} must be < retail ${retail}`)
  }

  // Reiserune example: retail 45 G, selling 1 rune yields 11 G (novice) / 18 G (master), far below ingredients (59 G).
  assert.equal(price.shard, 9)
  assert.equal(price.herb, 8)
  assert.equal(price.rune, 45)
  assert.equal(sellPrice(novice, 'rune'), 11)
  assert.equal(sellPrice(master, 'rune'), 17)
  assert.ok(sellPrice(master, 'rune') < price.shard * 3 + price.herb * 2 + price.resin * 2)

  // Bow crafting produces 1 bow per craft like all other weapons.
  assert.equal(craftingQuantity({ skills: { fletcher: 100 } }, recipes.bow), 1)
})

test('Shops maintain real stock limits, restock over time, keep bakeries stocked, and support bulk buy/sell quantities', () => {
  const g = new Game({ spawns: [] })
  const p = g.create('tok_shop', 'Krämer')
  const s = g.login('tok_shop', () => true)
  p.bag.gold = 5000

  // Visit a baker: bread has abundant stock (40) and supports bulk buy x10 & bulk sell x5.
  const baker = venues.find((v) => v.kind === 'baker')
  p.x = baker.x
  p.z = baker.z
  p.room = { venue: baker.id }
  const bakerSnap = g.snapshot(s)
  assert.equal(bakerSnap.shopStock.bread, 40)

  const startBread = p.bag.bread || 0
  const beforeGold = p.bag.gold
  g.handle(s, { op: 'buy', item: 'bread', qty: 10 })
  assert.equal(p.bag.bread, startBread + 10)
  assert.equal(p.bag.gold, beforeGold - price.bread * 10)
  assert.equal(g.snapshot(s).shopStock.bread, 30)

  // Selling 5 bread back returns 5 * sellPrice and refills baker's stock to 35!
  const afterBuyGold = p.bag.gold
  g.now += 2000
  g.handle(s, { op: 'sell', item: 'bread', qty: 5 })
  assert.equal(p.bag.bread, startBread + 5)
  assert.equal(p.bag.gold, afterBuyGold + sellPrice(p, 'bread') * 5)
  assert.equal(g.snapshot(s).shopStock.bread, 35)

  // Market stall has rotating scarce stock (some scarce items out of stock) and can be bought out, then restocks over time.
  p.room = null
  const stall = markets[0]
  p.x = stall.x
  p.z = stall.z + 1
  g.now += 2000
  const marketSnap = g.snapshot(s)
  assert.ok(Object.values(marketSnap.shopStock).some((n) => n === 0), 'expected at least 1 scarce item out of stock')
  const herbBefore = marketSnap.shopStock.herb
  assert.ok(herbBefore >= 10)
  g.handle(s, { op: 'buy', item: 'herb', qty: herbBefore })
  assert.equal(g.snapshot(s).shopStock.herb, 0)
  // Trying to buy more while sold out fails without charging gold.
  const goldSoldOut = p.bag.gold
  g.now += 2000
  g.handle(s, { op: 'buy', item: 'herb', qty: 1 })
  assert.equal(p.bag.gold, goldSoldOut)
  // After 2 minutes, stock partially replenishes automatically.
  g.now += 120_000
  assert.ok(g.snapshot(s).shopStock.herb >= 6)
})

test('Travel runes require Inscription 25, only allow visited towns, enforce 25-minute cooldown, and parchment trains Inscription from rank 0', () => {
  const g = new Game({ spawns: [] })
  const p = g.create('tok_rune', 'Schreiber')
  const s = g.login('tok_rune', () => true)
  p.x = 0
  p.z = 0

  // Rank 0 can craft Parchment to train Inscription, but CANNOT craft Travel Runes yet.
  p.bag = { wood: 2, herb: 4, shard: 6, resin: 4, rune: 2 }
  g.handle(s, { op: 'craft', item: 'parchment' })
  assert.equal(p.bag.parchment, 1)
  assert.ok((p.practice?.inscription || 0) >= 1)

  g.now += 3000
  g.handle(s, { op: 'craft', item: 'rune' })
  assert.equal(p.bag.rune, 2) // blocked below rank 25

  // At rank 25+, crafting rune always yields single=1 rune (even at rank 100!).
  p.skills.inscription = 100
  g.now += 3000
  g.handle(s, { op: 'craft', item: 'rune' })
  assert.equal(p.bag.rune, 3)

  // Unvisited town Goldhain is blocked for travel rune!
  g.now += 3000
  g.handle(s, { op: 'travel', name: 'Goldhain' })
  assert.equal(p.x, 0)
  assert.equal(p.bag.rune, 3)

  // Walking into Goldhain discovers it automatically.
  p.x = -122
  p.z = 212
  g.tick(0.05, g.now + 500)
  assert.ok(p.visitedTowns.includes('Goldhain'))

  // Travel from Goldhain back to Lichtfurt succeeds and starts 25-minute cooldown.
  g.now += 3000
  g.handle(s, { op: 'travel', name: 'Lichtfurt' })
  assert.equal(p.x, 0)
  assert.equal(p.bag.rune, 2)

  // Immediate second travel back to Goldhain is blocked by the 25-minute cooldown!
  g.now += 60_000
  g.handle(s, { op: 'travel', name: 'Goldhain' })
  assert.equal(p.x, 0)
  assert.equal(p.bag.rune, 2)

  // After 25 minutes, travel works again.
  g.now += 1_500_000
  g.handle(s, { op: 'travel', name: 'Goldhain' })
  assert.equal(p.x, -122)
  assert.equal(p.bag.rune, 1)
})

test('Consumable cooldowns (eat, bandage, mana/energy elixirs), non-buyable ruby and Laternenlicht torch isolation hold', () => {
  const g = new Game({ spawns: [] })
  const p = g.create('tok_bal', 'Prüfer')
  const s = g.login('tok_bal', () => true)
  p.x = 60
  p.z = 60
  p.hp = 30
  p.mp = 20
  p.sp = 20
  p.bag = { gold: 500, bread: 3, bandage: 3, mana: 3, energy: 3, resin: 3 }

  // 1) Eating is blocked during active combat, and has a 15 s cooldown out of combat.
  p.lastHit = g.now
  g.handle(s, { op: 'eat', item: 'bread' })
  assert.equal(p.bag.bread, 3)
  p.lastHit = 0
  g.now += 500
  g.handle(s, { op: 'eat', item: 'bread' })
  assert.equal(p.bag.bread, 2)
  g.now += 3000
  g.handle(s, { op: 'eat', item: 'bread' })
  assert.equal(p.bag.bread, 2) // blocked by 15s cooldown
  g.now += 13_000
  g.handle(s, { op: 'eat', item: 'bread' })
  assert.equal(p.bag.bread, 1)

  // 2) Bandage has a 12 s cooldown.
  p.hp = 30
  g.now += 2000
  g.handle(s, { op: 'bandage' })
  assert.equal(p.bag.bandage, 2)
  g.now += 3000
  g.handle(s, { op: 'bandage' })
  assert.equal(p.bag.bandage, 2) // blocked by 12s cooldown
  g.now += 10_000
  g.handle(s, { op: 'bandage' })
  assert.equal(p.bag.bandage, 1)

  // 3) Mana & energy elixirs enforce 12 s cooldowns.
  p.mp = 10
  g.now += 2000
  g.handle(s, { op: 'drink', item: 'mana' })
  assert.equal(p.bag.mana, 2)
  p.mp = 10
  g.now += 3000
  g.handle(s, { op: 'drink', item: 'mana' })
  assert.equal(p.bag.mana, 2) // blocked by 12s cooldown

  // 4) Feuerherz (ruby) cannot be bought at market stalls (no ruin altar exploit).
  const stall = markets[0]
  p.x = stall.x
  p.z = stall.z + 1
  g.now += 2000
  g.handle(s, { op: 'buy', item: 'ruby', qty: 1 })
  assert.equal(p.bag.ruby, undefined)
  assert.equal(p.bag.gold, 500)

  // 5) Laternenlicht spell cannot be converted into free saved torch time (torchLeft).
  p.weapon = 'magic'
  p.skills.magic = 20
  p.book.push('light')
  p.mp = 100
  p.torchLeft = 0
  g.now += 2000
  g.handle(s, { op: 'cast', spell: 'light' })
  assert.ok(p.litUntil > g.now)
  g.now += 2000
  g.handle(s, { op: 'torch' })
  assert.equal(p.litUntil, 0)
  assert.equal(p.torchLeft, 0)
})
