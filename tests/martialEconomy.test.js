import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { markets, names, price, recipes } from '../client/world.js'
import { arts, martialItems } from '../client/martial.js'
import { catalog, manuals } from '../client/martialEconomy.js'
import { craftingQuantity } from '../client/equipment.js'
import { contents, fillPack, inventory } from '../client/loadout.js'
import { isTradeable } from '../client/tradeRules.js'

const supplies = Object.entries(catalog(true).recipes).filter(([, r]) => r.martial)
function setup(martial = true) {
  const g = new Game({ spawns: [] }, { martial })
  const at = markets[0]
  function player(name) {
    const p = g.create(name, name)
    const s = g.login(name, () => true)
    Object.assign(p, { x: at.x, z: at.z + 2 })
    p.bag.gold = 1000
    return s
  }
  const a = player('Alva')
  function act(op, item, extra = {}, s = a) {
    g.now += 1200
    g.handle(s, { op, item, ...extra })
  }
  return { g, a, p: a.p, player, act }
}

test('Two parallel worlds keep distinct merchants, item validation and recipe tables', () => {
  const trial = setup(), ordinary = setup(false)
  const stock = trial.g.snapshot(trial.a).shopStock
  const ordinaryStock = ordinary.g.snapshot(ordinary.a).shopStock
  assert.equal(supplies.length, 11)
  assert.equal(Object.keys(manuals).length, 20)
  for (const key of Object.keys(martialItems)) {
    assert.equal(names[key], undefined)
    assert.equal(recipes[key], undefined)
    assert.equal(price[key], undefined)
    assert.equal(ordinaryStock[key], undefined)
    assert.ok(isTradeable(key, catalog(true).names))
    assert.ok(!isTradeable(key))
    if (manuals[key]) assert.equal(stock[key], undefined)
    else assert.ok(stock[key] > 0)
  }
  Object.assign(ordinary.p.bag, { ore: 1, resin: 1 })
  ordinary.act('craft', 'fireTip')
  ordinary.act('buy', 'fireTip')
  assert.equal(ordinary.p.bag.gold, 1000)
  assert.equal(ordinary.p.bag.fireTip, undefined)
  assert.equal(ordinary.p.bag.ore, 1)
})

test('All eleven crafts check both ingredients and skill before charging. Runesteel also yields batches', () => {
  const { p, act } = setup()
  for (const [k, r] of supplies) {
    const [first, second] = Object.keys(r.cost)
    assert.ok(names[first] || first === 'leather')
    assert.ok(names[second])
    delete p.bag[k]
    p.bag[first] = 1
    delete p.bag[second]
    p.skills[r.skill] = 100
    act('craft', k)
    assert.equal(p.bag[first], 1)
    assert.equal(p.bag[k], undefined)
    p.bag[second] = r.cost[second]
    if (r.level) {
      p.skills[r.skill] = r.level - 1
      act('craft', k)
      assert.equal(p.bag[k], undefined)
      assert.equal(p.bag[second], r.cost[second])
    }
    p.skills[r.skill] = r.level
    act('craft', k)
    assert.equal(p.bag[k], Math.max(4, r.qty + (r.level >= 25 ? 1 : 0)), k)
    assert.equal(p.bag[first], undefined)
    assert.equal(p.bag[second], undefined)
  }
})

test('Extra yield at 25/60/90 is not cumulative. Arrows have their own production tiers', () => {
  const p = { skills: {} }
  for (const [, r] of supplies) {
    for (const [rank, bonus] of [[24, 0], [25, 1], [59, 1], [60, 2], [89, 2], [90, 3], [100, 3]]) {
      p.skills[r.skill] = rank
      assert.equal(craftingQuantity(p, r), Math.max(4, r.qty + bonus))
    }
  }
  assert.equal(catalog(true).recipes.arrow, recipes.arrow)
  for (const [rank, expected] of [[0, 12], [25, 15], [60, 15], [90, 20]]) {
    p.skills.fletcher = rank
    assert.equal(craftingQuantity(p, recipes.arrow), expected)
  }
})

test('Maximum trade and production cannot create gold from purchased inputs, including arrows', () => {
  const { price, recipes, sellPrice } = catalog(true)
  const p = { skills: { trade: 100 } }
  for (const [item, r] of [...supplies, ...Object.entries(recipes).filter(([, recipe]) => recipe.batches)]) {
    p.skills[r.skill] = 100
    assert.ok(sellPrice(p, item) < price[item])
    const batch = Object.entries(r.cost).reduce((sum, [k, n]) => sum + price[k] * n, 0)
    if (!Number.isFinite(batch)) continue // at least one ingredient must be gathered
    assert.ok(craftingQuantity(p, r) * sellPrice(p, item) <= batch, item)
  }
  for (const item of ['runeSteel', 'masterTip']) {
    assert.equal(sellPrice({ skills: { trade: 0 } }, item), 2)
    assert.equal(sellPrice(p, item), 3)
  }
})

test('Arrow sales require a bundle and pay whole gold. Ready-made salts are finite shop stock.', () => {
  const { p, g, a, act } = setup()
  p.bag.arrow = 24
  act('sell', 'arrow')
  assert.equal(p.bag.arrow, 24)
  assert.equal(p.bag.gold, 1000)
  act('sell', 'arrow', { qty: 3 })
  assert.equal(p.bag.gold, 1002)
  assert.equal(p.bag.arrow, 21)
  const stock = g.snapshot(a).shopStock.emberSalt
  assert.ok(stock > 0)
  act('buy', 'emberSalt')
  assert.equal(p.bag.gold, 998)
  assert.equal(g.snapshot(a).shopStock.emberSalt, stock - 1)
})

test('Market buys and sells leather and supplies from stock. Bound reserves stay out of trade', () => {
  const { p, g, a, act } = setup()
  assert.equal(g.snapshot(a).shopStock.leather, 18)
  act('buy', 'leather', { qty: 2 })
  assert.equal(g.snapshot(a).shopStock.leather, 16)
  assert.equal(p.bag.gold, 988)
  assert.equal(p.bag.leather, 2)
  act('buy', 'leather', { qty: 17 })
  assert.equal(p.bag.leather, 2)
  act('buy', 'weaponOil', { qty: 2 })
  assert.equal(p.bag.gold, 978)
  act('sell', 'weaponOil', { qty: 3 })
  assert.equal(p.bag.gold, 978)
  act('sell', 'weaponOil', { qty: 2 })
  assert.equal(p.bag.gold, 980)
  assert.equal(p.bag.weaponOil, undefined)
  assert.equal(p.artSupplies.weaponOil, 15)
  act('offer', 'weaponOil', { gold: 9 })
  assert.equal(g.db.offers.length, 0)
})

test('A specific manual can be listed for players but never bought from or sold to an NPC', () => {
  const { g, p, player, act } = setup()
  const b = player('Bero')
  const item = 'manualN25'
  p.bag[item] = 1
  act('sell', item)
  act('buy', item, {}, b)
  assert.equal(p.bag[item], 1)
  assert.equal(b.p.bag[item], undefined)
  act('offer', item, { gold: 79 })
  assert.equal(p.bag[item], undefined)
  act('take', null, { id: g.db.offers[0].id }, b)
  assert.equal(p.bag.gold, 1079)
  assert.equal(b.p.bag.gold, 921)
  assert.equal(b.p.bag[item], 1)
})

test('A confirmed one-sided trade gives both manual types to the recipient without touching reserves', () => {
  const { p, player, act } = setup()
  const b = player('Bero')
  act('trade', null, { action: 'invite', id: b.p.id })
  act('trade', null, { action: 'accept' }, b)
  for (const item of ['manualN12', 'masterManual']) {
    p.bag[item] = 1
    act('trade', item, { action: 'item', amount: 1 })
  }
  act('trade', 'fireTip', { action: 'item', amount: 1 })
  act('trade', null, { action: 'confirm' })
  act('trade', null, { action: 'confirm' }, b)
  for (const item of ['manualN12', 'masterManual']) {
    assert.equal(p.bag[item], undefined)
    assert.equal(b.p.bag[item], 1)
  }
  assert.equal(b.p.bag.fireTip, undefined)
  assert.equal(p.artSupplies.fireTip, 5)
})

test('Guild vault stores all 20 individual manuals but rejects bound material', () => {
  const { g, p, act } = setup()
  const guild = { id: 'guild', name: 'Wacht', requests: [] }
  g.guilds.groups.push(guild)
  g.db.homes.push({ id: 'hall', owner: p.id, stone: guild })
  Object.assign(p, { guild: guild.id, guildRank: 4, room: { id: 'hall' } })
  const vault = (item, action) => act('guild', item, { action, amount: 1, guild: guild.id })
  for (const [item, id] of Object.entries(manuals)) {
    assert.equal(arts[id].learn[item], 1)
    p.bag[item] = 1
    vault(item, 'vaultPut')
    assert.equal(p.bag[item], undefined)
  }
  vault('fireTip', 'vaultPut')
  assert.equal(Object.keys(guild.vault.items).length, 20)
  assert.equal(p.artSupplies.fireTip, 5)
  vault('manualF25', 'vaultTake')
  assert.equal(p.bag.manualF25, 1)
})

test('Inventory separates raw leather, both schools’ manuals and ordinary tradable supplies', () => {
  const { p, g } = setup()
  Object.assign(p.bag, { manualF10: 1, manualN25: 1, leather: 1, fireTip: 3 })
  const list = group => contents(p, g.now, { group })
  assert.ok(list('Rohstoffe').includes('leather'))
  assert.deepEqual(list('Kampfmittel'), ['fireTip'])
  assert.deepEqual(list('Lehrbücher').sort(), ['manualF10', 'manualN25'])
  const html = inventory(p, g.now, {})
  assert.match(html, /Kampfvorrat/)
  assert.match(html, /Brandspitze × 5/)
  assert.match(html, /data-group="Lehrbücher"/)
  const view = { querySelector: () => ({}), querySelectorAll: () => [] }
  const commands = []
  fillPack(view, p, g.now, { group: 'Lehrbücher', selected: 'manualN25' }, {
    tags: {},
    button(label, op, id) {
      commands.push([label, op, id])
      return ''
    },
  })
  assert.deepEqual(commands, [['Kriegerbuch', 'readArt', 'N25']])
})
