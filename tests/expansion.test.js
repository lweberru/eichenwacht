import { finishFlights } from './flights.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { gear, armament, slots, equipped, required, craftingQuantity } from '../client/equipment.js'
import { spellDamage } from '../client/vitals.js'
import { treasure, spoils } from '../server/rewards.js'
import { rollScroll } from '../server/magic.js'
import { mounts } from '../client/mounts.js'
import {
  spells,
  objects,
  price,
  recipes,
  names,
  travelSpeed,
  river,
  nearby,
  clear,
} from '../client/world.js'
import { train, statExercises } from '../client/progression.js'
import { herbs, elixirs } from '../client/arcana.js'
import { chartFor, indexAt, seen, visibility, darkness } from '../client/exploration.js'
import { hero } from '../client/models.js'
import { biome } from '../client/land.js'

function setup(db) {
  const g = new Game(db)
  g.attackRoll = () => 0 // This fixture checks the effects of successful hits.
  g.now = 24 * 60000 * 1200
  const p = g.db.players.one || g.create('one', 'Marlis')
  const messages = []
  const s = g.login('one', (m) => messages.push(m))
  function op(op, data = {}) {
    g.now += 4000
    g.handle(s, { op, ...data })
  }
  return { g, p, s, op, messages }
}
test('All 18 equipment families improve with tier. Equipped items check every requirement at every hit.', () => {
  const { g, p, s, op } = setup()
  assert.equal(Object.keys(gear).length, 98)
  for (const [slot, items] of Object.entries(slots)) {
    assert.equal(items.length, 5)
    let previous = 0
    for (const id of items) {
      const piece = gear[id]
      assert.ok(names[id])
      const stat = piece.value
      assert.ok(stat > previous)
      previous = stat
      p.bag[id] = 1
      if (required(piece)) {
        for (const key of piece.needs) if (key !== 'combat') p.skills[key] = required(piece)
        for (const key of piece.needs) {
          if (key === 'combat') continue
          p.skills[key]--
          op('equip', { item: id })
          assert.notEqual(equipped(p, slot)?.id, id)
          p.skills[key]++
        }
      }
      op('equip', { item: id })
      assert.equal(equipped(p, slot).id, id)
      if (piece.tier) assert.equal(price[id], undefined)
    }
  }
  assert.equal(armament(p, g.now).guard, 28)
  assert.equal(g.damage(p, 30), 2)
  op('equip', { item: 'bow4' })
  assert.notEqual(p.weapon, 'archery')
  op('weapon', { item: 'archery', group: 'ranged' })
  assert.equal(p.weapon, 'archery')
  const wolf = g.mobs.find((o) => o.type === 'wolf')
  Object.assign(p, { x: 1, z: -25 })
  Object.assign(wolf, { x: 4, z: -25, hp: 500 })
  p.bag.arrow = 3
  const d = armament(p, g.now)
  op('act', { key: 1, id: wolf.id })
  assert.equal(s.next, g.now + d.delay)
  finishFlights(g)
  assert.equal(wolf.hp, 500 - d.damage)
  p.skills.archery = 0
  assert.equal(armament(p, g.now).weapon, undefined)
  op('equip', { item: 'bow' })
  assert.equal(p.equipment.ranged, 'bow4')
  g.now += 12000
  op('equip', { item: 'bow' })
  assert.equal(armament(p, g.now).weapon.id, 'bow')
  delete p.bag.bow
  g.tick(0.05, g.now + 50)
  assert.equal(p.weapon, 'mace')
  g.die(p)
  op('revive', { id: p.death.id, choice: 'drop' })
  assert.equal(armament(p, g.now).guard, 0)
  assert.equal(g.db.loot.at(-1).bag.bow4, 1)
})

test('Merchant rejects unlisted goods. Player trade transfers one actual rare piece, crafting requires rank and resources', () => {
  const { g, p, op } = setup()
  Object.assign(p, { x: 6, z: -2 })
  const funds = p.bag.gold
  for (const item of ['sword4', 'core', 'scroll_meteor', 'armor1', 'bow3']) {
    op('buy', { item })
    assert.equal(p.bag[item], undefined)
    assert.equal(p.bag.gold, funds)
  }
  for (const item of ['bow1', 'mace2', 'shield3']) {
    const { level, skill, cost } = recipes[item]
    Object.assign(p.bag, cost)
    p.skills[skill] = level - 1
    const before = structuredClone(p.bag)
    op('craft', { item })
    assert.deepEqual(p.bag, before)
    p.skills[skill]++
    op('craft', { item })
    assert.equal(p.bag[item], 1)
    assert.ok(Object.keys(cost).every((k) => !p.bag[k]))
  }
  p.bag.sword4 = 1
  op('offer', { item: 'sword4', gold: 10 })
  const b = g.create('two', 'Kuno')
  Object.assign(b, { x: 6, z: -2 })
  const buyer = g.login('two', () => {})
  const id = g.db.offers[0].id
  g.handle(buyer, { op: 'take', id })
  assert.equal(p.bag.sword4, undefined)
  assert.equal(b.bag.sword4, 1)
  assert.equal(equipped(b, 'blade'), undefined)
  assert.equal(p.bag.gold, funds + 10)
})
test('Only the boss reward table rolls legendary pieces, cores and master scrolls are obtainable', () => {
  const bag = {}
  for (const source of ['wild', 'dungeon', 'chest', 'elite'])
    assert.ok(treasure(bag, source, () => 0).tier < 4)
  assert.equal(treasure(bag, 'warden', () => 0.00099).tier, 4)
  assert.equal(treasure(bag, 'warden', () => 0.001).tier, 3)
  assert.equal(
    treasure(bag, 'wild', () => 0.98),
    undefined,
  )
  spoils(bag, { type: 'warden' }, true, () => 0)
  assert.equal(bag.core, 1)
  const found = new Set()
  for (const source of ['chest', 'depth', 'elite', 'crown']) {
    for (let i = 0; i < 30; i++) {
      let n = 0
      const scroll = rollScroll(bag, source, () => (n++ ? i / 30 : 0))
      if (source !== 'crown') assert.notEqual(scroll, 'scroll_meteor')
      found.add(scroll)
    }
  }
  assert.deepEqual(
    found,
    new Set(
      Object.values(spells)
        .map((v) => v.scroll)
        .filter(Boolean),
    ),
  )
})
test('The roaming herds are rare and persist through admin edits. Taming and riding have separate requirements', () => {
  const { g, p, op, s } = setup()
  for (const [id, v] of Object.entries(mounts)) {
    const herd = g.mobs.filter((o) => o.type === id)
    assert.equal(herd.length, v.spots)
    const horse = herd[0]
    assert.equal(biome(horse.x, horse.z), v.habitat)
    assert.ok(clear(horse, nearby(horse)))
    Object.assign(p, { x: horse.x, z: horse.z })
    p.bag[v.food] = v.amount
    p.skills.tame = v.need - 1
    op('act', { key: 7, id: horse.id })
    assert.equal(p.bag[v.food], v.amount)
    assert.ok(!p.steeds.includes(id))
    p.skills.tame++
    g.tameRoll = () => 0
    op('act', { key: 7, id: horse.id })
    assert.ok(!p.steeds.includes(id))
    g.tick(0.05, g.snapshot(s).taming.until)
    op('adopt', { item: g.snapshot(s).animal.token })
    assert.equal(horse.hp, 0)
    assert.ok(p.steeds.includes(id))
    assert.equal(p.bag[v.food], undefined)
    if (v.ride) {
      p.skills.ride = v.ride - 1
      op('ride', { item: id })
      assert.ok(!p.mount)
      p.skills.ride++
    }
    const pace = travelSpeed(p, false, false, g.now)
    op('ride', { item: id })
    assert.ok(!p.mount && s.saddle)
    g.tick(0.05, s.saddle.until)
    assert.equal(p.mount, id)
    assert.ok(travelSpeed(p, false, false, g.now) > pace)
    assert.equal(g.snapshot(s).entities.find((q) => q.id === p.id).mount, id)
    const model = hero('hero', 0, 'blade', '', {
      mount: id,
      lit: true,
      armorTier: 3,
      shieldTier: 1,
      weaponTier: 4,
    })
    model.animate(1, 0.7, 0, 0, 0, 0.8, 1)
    model.updateMatrixWorld(true)
    model.traverse((o) => assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
    Object.assign(p, { x: river(0), z: 0 })
    g.tick(0.05, g.now + 50)
    assert.ok(!p.mount)
    op('ride', { item: id })
    assert.ok(!p.mount)
  }
  g.db.spawns = g.db.spawns.filter((o) => o.type !== 'frostmare')
  const { g: loaded, p: q } = setup(structuredClone(g.db))
  assert.deepEqual(q.steeds, p.steeds)
  assert.equal(loaded.mobs.filter((m) => m.type === 'frostmare').length, 0)
})
test('Successful practice raises tempo alongside the primary attribute and speeds attacks and movement', () => {
  const { p, g } = setup()
  const pace = travelSpeed(p, false, false, g.now),
    d = armament(p, g.now)
  for (let i = 0; i < statExercises(25); i++) train(p, 'focus')
  assert.equal(p.stats.agi, 26)
  assert.equal(p.stats.dex, 26)
  assert.ok(travelSpeed(p, false, false, g.now) > pace)
  assert.ok(armament(p, g.now).delay < d.delay)
  const quantity = craftingQuantity(p, recipes.potion)
  for (let i = 0; i < 271; i++) train(p, 'alchemy')
  assert.ok(craftingQuantity(p, recipes.potion) > quantity)
  assert.equal(p.stats.int, 27)
})
test('Fog is private per character and plane, survives reconnect, respects dungeon walls and does not reveal travel routes', () => {
  const { g, p, s } = setup()
  const view = () => g.snapshot(s).survey
  const contains = (a, x, z) => seen(Buffer.from(a.mask, 'base64'), indexAt(chartFor(p), x, z))
  const first = view()
  assert.ok(contains(first, 0, 0) && !contains(first, 110, 56))
  assert.equal(view(), undefined)
  p.x = 112
  const moved = view()
  assert.ok(contains(moved, 112, 0) && !contains(moved, 56, 0) && contains(moved, 0, 0))
  const a = g.create('two', 'Elin')
  const q = g.login('two', () => {})
  assert.ok(!contains(g.snapshot(q).survey, 112, 0))
  assert.ok(!JSON.stringify(g.snapshot(q)).includes(moved.mask))
  assert.equal(a.book.length, 2)
  Object.assign(p, { x: 500, z: 24, litUntil: g.now + 100000 })
  const dungeon = view()
  assert.equal(dungeon.zone, '500')
  assert.ok(contains(dungeon, 500, 24))
  assert.ok(!contains(dungeon, 506, 14))
  Object.assign(p, { x: 700, z: 24 })
  assert.equal(view().zone, '700')
  Object.assign(p, { x: 0, z: 0 })
  const after = setup(structuredClone(g.db))
  assert.ok(contains(after.g.snapshot(after.s).survey, 112, 0))
})
test('A complete day has 18 bright hours, four dark hours and two continuous transitions', () => {
  const { g, p } = setup({ spawns: [] })
  const at = (hour) => darkness(g.now + hour * 60000)
  assert.deepEqual([0, 2, 2.5, 3, 12, 21, 21.5, 22, 24].map(at), [1, 1, 0.5, 0, 0, 0, 0.5, 1, 1])
  const samples = Array.from({ length: 1440 }, (_, minute) => at((minute + 0.5) / 60))
  assert.equal(samples.filter((d) => d === 0).length, 1080)
  assert.equal(samples.filter((d) => d === 1).length, 240)
  assert.equal(visibility(p, g.now + 3 * 60000), visibility(p, g.now + 12 * 60000))
})
test('Automatic weather has 80% dry intervals and manual overrides keep working', () => {
  const { g, s } = setup({ spawns: [] })
  const origin = g.now,
    counts = {}
  for (let i = 0; i < 20; i++) {
    g.now = origin + i * 120000
    counts[g.weather] = (counts[g.weather] || 0) + 1
    assert.equal(g.snapshot(s).weather, g.weather)
  }
  assert.deepEqual(counts, { sun: 13, wind: 3, rain: 3, storm: 1 })
  g.now = origin + 40 * 60000
  for (const key of Object.keys(counts)) {
    g.rules.weather = key
    assert.equal(g.snapshot(s).weather, key)
  }
  g.rules.weather = 'auto'
  assert.equal(g.weather, 'sun')
})
test('Night, torch, extinguishing, fuel, expiry and cartography affect vision', () => {
  const { g, p, s, op } = setup()
  assert.equal(darkness(g.now), 1)
  const night = visibility(p, g.now)
  assert.ok(visibility(p, g.now + 720000) > night)
  p.bag.torch = 2
  op('torch')
  assert.equal(p.bag.torch, 1)
  assert.ok(visibility(p, g.now) > night)
  op('torch')
  const left = p.torchLeft
  assert.ok(left > 0 && left < 360000)
  op('torch')
  assert.equal(p.bag.torch, 1)
  assert.equal(p.litUntil, g.now + left)
  Object.assign(p, { x: river(0), z: 0 })
  g.tick(0.05, g.now + 50)
  assert.ok(!p.litUntil && p.torchLeft)
  Object.assign(p, { x: 500, z: 24 })
  op('torch')
  assert.ok(visibility(p, g.now) >= 15)
  g.tick(0.05, p.litUntil + 1)
  assert.equal(visibility(p, g.now), 6)
  p.skills.map = 100
  assert.ok(visibility(p, g.now) > 6)
  assert.equal(g.snapshot(s).weather, 'cave')
})
test('All plants are harvestable in the real world and all eight potion recipes have real effects', () => {
  const { p, op, g } = setup()
  g.gatherRoll = () => 0
  for (const k of Object.keys(herbs)) {
    const o = objects.find((o) => o.plant === k)
    assert.ok(o?.title === names[k], k)
    Object.assign(p, { x: o.x, z: o.z })
    const n = p.bag[k] || 0
    op('act', { key: 0, id: o.id })
    assert.equal(p.bag[k] || 0, n)
    op('act', { key: 0, id: o.id })
    assert.equal(p.bag[k], n + 9)
  }
  for (const [id, v] of Object.entries(elixirs)) {
    p.bag = { ...v.cost }
    p.skills.alchemy = v.level - 1
    if (v.level) {
      op('craft', { item: id })
      assert.deepEqual(p.bag, v.cost)
    }
    p.skills.alchemy = v.level
    op('craft', { item: id })
    const n = p.bag[id]
    assert.ok(n > 0, id)
    p.sp = p.mp = p.hp = 5
    op('drink', { item: id })
    assert.equal(p.bag[id] || 0, n - 1)
    if (id === 'mana') assert.ok(p.mp > 5)
    else if (id === 'energy') assert.ok(p.sp > 5)
    else {
      assert.ok(p[id] > g.now, id)
      if (id === 'swiftness') assert.ok(travelSpeed(p, false, false, g.now) > 6)
      if (id === 'ironhide') assert.equal(g.damage(p, 21), 16)
      op('drink', { item: id })
      assert.equal(p.bag[id] || 0, n - 1)
    }
  }
  assert.equal(armament(p, g.now).damage, 22)
  g.tick(0.1, g.now + 100)
  assert.ok(p.hp > 5)
  assert.equal(armament(p, g.now + 100000).damage, 14)
  g.now += 100000
  assert.equal(g.damage(p, 21), 21)
  p.bag = { herb: 2 }
  p.skills.alchemy = 0
  op('craft', { item: 'potion' })
  const hp = p.hp
  op('act', { key: 8 })
  assert.ok(p.hp > hp)
  assert.ok(!p.bag.potion)
})
test('Alrik checks rank, proximity, actual scroll or gold, duplicate learning and casting after reload', () => {
  const { g, p, op } = setup()
  const master = g.quests.people.find((n) => n.id === 'alrik')
  assert.deepEqual(p.book, ['fire', 'heal'])
  for (const [spell, v] of Object.entries(spells)) {
    if (!v.level) continue
    p.skills.magic = v.level
    p.bag = { gold: 100, ...(v.scroll ? { [v.scroll]: 1 } : {}) }
    const before = structuredClone(p.bag)
    Object.assign(p, { x: 40, z: 4 })
    op('learn', { spell })
    assert.deepEqual(p.bag, before)
    Object.assign(p, { x: master.x, z: master.z })
    p.skills.magic--
    op('learn', { spell })
    assert.deepEqual(p.bag, before)
    assert.ok(!p.book.includes(spell))
    p.skills.magic++
    p.bag = {}
    op('learn', { spell, scroll: v.scroll, gold: 100 })
    assert.equal(p.book.includes(spell),v.fee===0)
    p.bag = before
    op('learn', { spell })
    assert.ok(p.book.includes(spell))
    assert.equal(p.bag.gold ?? 0, 100 - (v.fee || 0))
    assert.ok(!p.bag[v.scroll])
    const paid = structuredClone(p.bag)
    op('learn', { spell })
    assert.deepEqual(p.bag, paid)
  }
  const saved = setup(structuredClone(g.db))
  assert.deepEqual(saved.p.book, p.book)
  saved.p.skills.magic = 0
  saved.p.bag = { ...spells.ward.cost }
  saved.op('weapon', { item: 'magic' })
  saved.op('cast', { spell: 'ward' })
  assert.deepEqual(saved.p.bag, spells.ward.cost)
  assert.ok(!saved.p.ward)
  delete g.db.players.one.book
  const legacy = setup(structuredClone(g.db))
  assert.equal(legacy.p.book.length, 7)
  assert.ok(!legacy.p.book.includes('meteor'))
})
test('Chain lightning damages hostile monsters only and drinking the spell elixir increases damage', () => {
  const { g, p, op } = setup()
  const wolves = g.mobs.filter((m) => m.type === 'wolf').slice(0, 5)
  g.mobs = [...wolves, g.mobs.find((o) => o.type === 'fox')]
  Object.assign(p, {
    x: 0,
    z: -25,
    weapon: 'magic',
    skills: { magic: 60 },
    bag: { ...spells.chain.cost, insight: 1 },
    litUntil: g.now + 100000,
  })
  g.mobs.forEach((m, i) => Object.assign(m, { x: 1 + i * 0.7, z: -25, hp: 200 }))
  const q = g.create('two', 'Kero')
  g.login('two', () => {})
  Object.assign(q, { x: 2, z: -25 })
  op('cast', { spell: 'chain', id: wolves[0].id })
  assert.equal(wolves[0].hp, 200)
  p.book.push('chain')
  op('drink', { item: 'insight' })
  op('cast', { spell: 'chain', id: wolves[0].id })
  finishFlights(g)
  const hit = spellDamage(p, spells.chain, g.now)
  assert.equal(wolves[0].hp, 200 - hit)
  assert.equal(wolves[1].hp, 200 - Math.floor(hit * 0.75))
  assert.equal(wolves.filter((m) => m.hp < 200).length, 4)
  assert.equal(q.hp, 100)
  assert.equal(g.mobs.at(-1).hp, 200)
})
