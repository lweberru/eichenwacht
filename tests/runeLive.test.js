import { assign, binding, shortcut } from '../client/bindings.js'
import { betaStart } from '../server/beta.js'
import { testProfile, endTest } from '../server/testProfile.js'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { gear, activeStone, runePower, prepare, bonuses, matching } from '../client/gear.js'
import { runeItems, stoneId, smiths } from '../client/runeLore.js'
import { socketPlan, socketKey } from '../client/runeSockets.js'
import { markets, travelSpeed, spells } from '../client/world.js'
import { attackFactor, onStrike, boostDuration, hinder } from '../server/runeCombat.js'
import { activeEnchants, spellMana } from '../client/enchanting.js'
import { maxima, sprintCost } from '../client/progression.js'
import { healingPower, regeneration } from '../client/vitals.js'
import { critChance } from '../client/combat.js'
import { currentArt, combatEffects } from '../client/martialRack.js'
import { arts } from '../client/martial.js'
import { workshop } from '../client/runeWorkshop.js'
import { contents } from '../client/loadout.js'
import { art } from '../client/itemArt.js'
import { characterSheet } from '../client/character.js'
const setup = (db = { spawns: [] }) => {
  const g = new Game(db, { martial: true, runecraft: true })
  const p = g.db.players.test || g.create('test', 'Lara')
  const s = g.login('test', () => {})
  const send = (m, who = s) => {
    g.now += 1000
    g.handle(who, m)
  }
  const move = (o) => Object.assign(p, { x: o.x, z: o.z + 1 })
  move(smiths[0])
  const order = (action, item, stone) => {
    const plan = socketPlan(p, smiths[0], action, item, stone)
    assert.ok(plan, action + ' ' + item + ' ' + stone)
    return {
      op: 'forge',
      action,
      item,
      stone,
      shop: 'tharion',
      revision: p.forgeRevision || 0,
      confirmed: true,
      gold: plan.gold,
      dust: plan.dust,
    }
  }
  return { g, p, s, send, order, move }
}
function dress(p, kind, item, tier = 4) {
  const id = socketKey(item, stoneId(kind, tier))
  assert.ok(id)
  for (const k of ['blade', 'magic', 'archery', 'armoring', 'resist']) p.skills[k] = 100
  p.bag[id] = 1
  assert.ok(prepare(p, gear[id], true))
  return id
}
const ember = stoneId('ember', 0),
  frost = stoneId('frost', 0),
  bound = socketKey('sword', ember)
test('Live migration, one rare choice and one matching free setting survive reload', () => {
  const old = setup()
  delete old.p.runeVersion
  old.p.enchants = { wand: 'focus', armor: 'ward', fake: 'ward' }
  Object.assign(old.p.bag, { rune: 4, wand2: 1, gold: 0 })
  const { g, p, order, send } = setup(structuredClone(old.g.db))
  assert.equal(p.runeDust, 100)
  assert.equal(p.enchants, undefined)
  const rare = stoneId('frost', 2)
  const w = workshop()
  assert.match(w.render(p), /Brief von Tharion/)
  w.click('gift', rare, p, send)
  assert.match(w.render(p), /Verbindlich bestätigen/)
  w.click('accept', '', p, send)
  assert.equal(p.bag[rare], 1)
  assert.equal(socketPlan(p, smiths[0], 'gift', null, rare), undefined)
  const req = order('insert', 'wand2', rare)
  assert.equal(req.gold + req.dust, 0)
  send(req)
  assert.equal(p.bag[socketKey('wand2', rare)], 1)
  assert.equal(p.runeGift.freeInsert, false)
  const restored = setup(structuredClone(g.db))
  restored.send(req)
  assert.equal(restored.p.runeDust, 100)
  assert.equal(restored.p.bag.rune, 4)
  assert.deepEqual(restored.p.bag, p.bag)
  assert.equal(restored.p.runeGift.rare, false)
  restored.p.skills.inscription = 100
  restored.p.bag.wand = 1
  restored.p.bag.shard = 10
  restored.send({ op: 'enchant', item: 'wand', rune: 'focus' })
  assert.equal(restored.p.enchants, undefined)
})
test('Quotation is authoritative and stale/double/remote or locked orders cost nothing', () => {
  const { p, g, order, send, move } = setup()
  Object.assign(p.bag, { sword: 2, [ember]: 2, gold: 100 })
  p.runeDust = 20
  const req = order('insert', 'sword', ember)
  const before = structuredClone(p.bag)
  for (const diff of [
    { confirmed: false },
    { gold: 0 },
    { dust: 0 },
    { item: bound },
    { item: 'shield' },
    { stone: 'bad' },
    { stone: stoneId('life', 0) },
    { action: 'extract' },
    { shop: 'sivra' },
    { revision: 1 },
  ]) {
    send({ ...req, ...diff })
  }
  move(markets[0])
  send(req)
  move(smiths[0])
  p.watchUntil = g.now + 2000
  send(req)
  p.lockedRunes = [ember]
  send(req)
  delete p.lockedRunes
  p.runeDust = 1
  send(req)
  p.runeDust = 20
  assert.deepEqual(p.bag, before)
  send(req)
  send(req)
  assert.equal(p.bag[bound], 1)
  assert.equal(p.bag.gold, 90)
  assert.equal(p.runeDust, 18)
  assert.equal(socketKey(bound, ember), undefined)
  assert.equal(socketPlan(p, smiths[1], 'insert', 'sword4', stoneId('ember', 4)), undefined)
})
test('Two weapons separate, retain signature, condition and worn slot, extraction never duplicates', () => {
  const { p, send, order, g } = setup()
  Object.assign(p.bag, { sword: 2, gold: 100, [ember]: 1, [frost]: 1 })
  p.skills.inscription = 100
  p.runeDust = 20
  p.wear = { sword: 17 }
  p.makers = { sword: 'Mira' }
  send({ op: 'equip', item: 'sword', activate: true })
  assert.ok(assign(p, 7, 'sword'))
  send(order('insert', 'sword', ember))
  send(order('insert', 'sword', frost))
  assert.equal(binding(p, 7), bound)
  assert.ok(assign(p, 8, bound))
  assert.equal(shortcut(p, binding(p, 8)).item, bound)
  assert.equal(shortcut(p, binding(p, 8)).active, true)
  assert.equal(p.equipment.melee, bound)
  assert.equal(p.wear[bound], 17)
  assert.equal(p.makers[bound], 'Mira')
  assert.equal(p.runeMakers[bound], p.name)
  assert.equal(p.makers[socketKey('sword', frost)], undefined)
  assert.equal(p.bag.sword, undefined)
  assert.equal(activeStone(p, 0).id, ember)
  assert.ok(matching(p, 'blade').stone)
  assert.match(art(bound), /glyph_ember_0/)
  assert.match(characterSheet(p, g.now, { item: bound }), /Glutrune/)
  assert.deepEqual(contents(p, g.now, { group: 'Runen', search: 'Glut' }), [bound])
  const req = order('extract', 'sword', ember)
  send(req)
  send(req)
  assert.equal(p.bag[ember], 1)
  assert.equal(p.bag[socketKey('sword', frost)], 1)
  assert.equal(p.equipment.melee, 'sword')
  assert.equal(binding(p, 7), 'sword')
  assert.equal(binding(p, 8), 'sword')
  assert.equal(p.wear.sword, 17)
  assert.equal(p.makers.sword, 'Mira')
  assert.equal(p.runeMakers.sword, undefined)
  assert.equal(activeStone(p, 0), undefined)
})
test('Storage, market, death, rescue and trade carry the exact rune and wear', () => {
  const { g, p, send, move } = setup()
  p.runeDust = 77
  p.bag[bound] = 1
  p.wear = { [bound]: 42 }
  p.makers = { [bound]: 'Tilo' }
  const home = {
    id: 'h',
    owner: p.id,
    x: p.x,
    z: p.z,
    bag: {},
    items: {},
    guests: [],
    sleepers: [],
    wear: 2,
    size: 0,
  }
  g.db.homes.push(home)
  send({ op: 'stash', item: bound, house: home.id })
  assert.equal(home.bag[bound], 1)
  assert.equal(home.wear, 2)
  assert.equal(home.stockDetails.wear[bound], 42)
  send({ op: 'stash', item: bound, house: home.id, out: true })
  move(markets[0])
  send({ op: 'offer', item: bound, gold: 15 })
  assert.equal(g.db.offers[0].wear[bound], 42)
  send({ op: 'take', id: g.db.offers[0].id })
  g.die(p)
  send({ op: 'revive', choice: 'keep', id: p.death.id })
  assert.equal(p.wear[bound], 42)
  g.die(p)
  send({ op: 'revive', choice: 'drop', id: p.death.id })
  assert.equal(p.runeDust, 77)
  const bag = g.db.loot.pop()
  assert.equal(bag.bag[bound], 1)
  assert.equal(bag.wear[bound], 42)
  const q = g.create('B', 'Tilo'),
    other = g.login('B', () => {})
  Object.assign(q, { x: p.x, z: p.z + 0.5 })
  p.team = q.team = 'T'
  assert.ok(g.teams.rescue(q, bag))
  g.teams.deliver(q, q.rescued[0], p)
  assert.equal(p.wear[bound], 42)
  const trade = (who, action, data) => send({ op: 'trade', action, ...data }, who)
  trade(undefined, 'invite', { id: q.id })
  trade(other, 'accept')
  trade(undefined, 'item', { item: bound, amount: 1 })
  trade(undefined, 'confirm')
  trade(other, 'confirm')
  assert.equal(q.bag[bound], 1)
  assert.equal(q.wear[bound], 42)
  assert.equal(q.makers[bound], 'Tilo')
  assert.equal(p.bag[bound], undefined)
  const restored = setup(structuredClone(g.db)).g.db.players.B
  assert.equal(restored.bag[bound], 1)
  assert.equal(restored.wear[bound], 42)
})
test('All regular grades, weapon switching, rank check and equipment sets', () => {
  const { p } = setup()
  for (const r of Object.values(runeItems)) {
    dress(p, r.kind, ['sword4', 'armor4', 'bracers4', 'boots4', 'amulet4'][r.slot], r.tier)
    assert.equal(runePower(p, r.kind), r.power / 100)
  }
  assert.equal(
    Object.keys(gear).some((k) => k.includes('~')),
    false,
  )
  dress(p, 'blood', 'wand4')
  assert.equal(runePower(p, 'split'), 0)
  p.weapon = 'blade'
  assert.equal(runePower(p, 'blood'), 0)
  p.skills.blade = 0
  assert.equal(runePower(p, 'split'), 0)
  p.skills.blade = 100
  p.bag.cloak4 = 1
  prepare(p, gear.cloak4)
  assert.ok(bonuses(p).sets.some((s) => s.name === 'Sternenlicht'))
})
test('Vital pools, spell cost and healing, team duration, regeneration, travel and control', () => {
  const { g, p } = setup()
  const base = maxima(p),
    cost = sprintCost(p),
    pace = travelSpeed(p, false, false, g.now),
    regen = regeneration(p)
  dress(p, 'life', 'armor4')
  dress(p, 'stamina', 'boots4')
  dress(p, 'mind', 'amulet4')
  assert.deepEqual(maxima(p), {
    hp: Math.round(base.hp * 1.08),
    sp: Math.round(base.sp * 1.1),
    mp: Math.round(base.mp * 1.1),
  })
  dress(p, 'wind', 'boots4')
  assert.ok(travelSpeed(p, false, false, g.now) > pace)
  p.engagedUntil = g.now + 1000
  assert.equal(travelSpeed(p, false, false, g.now), pace)
  dress(p, 'travel', 'boots4')
  assert.equal(sprintCost(p), cost * 0.85)
  dress(p, 'freedom', 'boots4')
  assert.equal(hinder(p, 1000), 900)
  assert.equal(hinder(p, 1000, false), 800)
  dress(p, 'focus', 'amulet4')
  assert.ok(spellMana(spells.heal, activeEnchants(p)) < spells.heal.mana)
  const heal = healingPower(p, 'heal')
  dress(p, 'healing', 'amulet4')
  assert.ok(healingPower(p, 'heal') > heal)
  dress(p, 'community', 'amulet4')
  p.team = 'F'
  assert.equal(boostDuration(p, { team: p.team }, 10000), 11000)
  assert.equal(boostDuration(p, p, 10000), 10000)
  dress(p, 'renewal', 'amulet4')
  assert.ok(regeneration(p).sp > regen.sp)
  dress(p, 'power', 'bracers4')
  assert.ok(currentArt({ me: p }, 'N01').sp < arts.N01.sp)
})
test('Damage, critical chance, finishing, protection, shield timer and no reflection loop', () => {
  const { p, g } = setup()
  const foe = { hp: 20, max: 100, type: 'wolf', x: 0, z: -28, id: 'm' }
  dress(p, 'precision', 'bracers4')
  const crit = critChance(p)
  dress(p, 'rage', 'bracers4')
  assert.ok(critChance(p) < crit)
  p.hp = 30
  assert.equal(attackFactor(p, foe), 1.1)
  assert.equal(attackFactor(p, { name: 'Enemy' }), 1.05)
  dress(p, 'hunt', 'bracers4')
  assert.equal(attackFactor(p, foe), 1.08)
  assert.equal(attackFactor(p, { name: 'Enemy' }), 1)
  dress(p, 'iron', 'armor4')
  const physical = g.damage(p, 100),
    magic = g.damage(p, 100, true)
  dress(p, 'mirror', 'armor4')
  assert.ok(g.damage(p, 100) > physical)
  assert.ok(g.damage(p, 100, true) < magic)
  dress(p, 'guardian', 'armor4')
  g.receive(p, 10, foe, [])
  assert.equal(p.guardianReady, g.now + 90000)
  assert.ok(combatEffects({ me: p, now: g.now }).some((o) => o.id === 'guardian'))
  g.receive(p, 5, foe, [])
  assert.equal(p.hp, 20)
  g.now += 9000
  g.receive(p, 5, foe, [])
  assert.equal(p.hp, 15)
  Object.assign(p, { x: 0, z: -27, hp: 100 })
  dress(p, 'thorns', 'armor4')
  foe.tameGrace = new WeakMap([[p, g.now + 12000]])
  g.hurt(p, 1, foe)
  assert.equal(foe.hp, 20)
  g.now += 12000
  g.hurt(p, 50, foe)
  assert.ok(foe.hp < 20)
  const left = foe.hp
  g.hurt(p, 50, foe, false, 0, true)
  assert.equal(foe.hp, left)
})
test('Only primary direct impact triggers, no dummy healing, overkill, chaining or boss control', () => {
  const { p, g } = setup()
  Object.assign(p, { x: 0, z: -27, hp: 50 })
  const m = { x: 0, z: -28, type: 'wolf', hp: 200, max: 200, id: 'm' },
    q = { ...m, id: 'q', x: 1 }
  g.mobs = [m, q]
  g.attackRoll = () => 0
  dress(p, 'blood', 'sword4')
  const hit = () => g.hit(p, m, 40, false, false, false, 'blade', activeStone(p, 0).id)
  hit()
  assert.equal(p.hp, 52)
  g.hit(p, m, 40, false, false, true)
  onStrike(g, p, { type: 'dummy' }, 40, activeStone(p, 0).id)
  assert.equal(p.hp, 52)
  dress(p, 'storm', 'sword4')
  const spared = { ...q, id: 'spared', x: 0.5, tameGrace: new WeakMap([[p, g.now + 12000]]) }
  g.mobs.push(spared)
  hit()
  assert.equal(spared.hp, 200)
  assert.ok(q.hp < 200)
  const left = q.hp
  hit()
  assert.equal(q.hp, left)
  g.now += 5000
  dress(p, 'frost', 'sword4')
  m.elite = 'boss'
  onStrike(g, p, m, 20, activeStone(p, 0).id)
  assert.ok(!m.slow)
  delete m.elite
  onStrike(g, p, m, 20, activeStone(p, 0).id)
  assert.equal(m.slow, g.now + 1500)
  g.now += 5000
  dress(p, 'ember', 'sword4')
  onStrike(g, p, m, 20, activeStone(p, 0).id)
  assert.equal(m.burn.until, g.now + 4000)
  dress(p, 'split', 'sword4')
  assert.ok(g.duelDamage(p, 100, false, false, p) >= g.duelDamage(p, 100, false))
  assert.equal(attackFactor(p, m), 1.05)
})

test('Real area manoeuvre applies one steal and the displayed cooldown, not one steal per monster', () => {
  const { p, g, send } = setup()
  Object.assign(p, { x: 0, z: -28, hp: 30 })
  dress(p, 'blood', 'sword4')
  dress(p, 'skill', 'bracers4')
  const m = { x: 0, z: -29, type: 'wolf', id: 'w1', hp: 1000, max: 1000 },
    q = { ...m, id: 'w2', x: 0.5 }
  g.mobs = [m, q]
  g.attackRoll = () => 0
  g.statusRoll = () => 1
  send({ op: 'act', key: 1, id: m.id, special: 2 })
  assert.ok(m.hp < 1000 && q.hp < 1000)
  assert.equal(p.hp, 30 + (1000 - m.hp) * 0.05)
  assert.equal(p.cooldowns.maneuver2, g.now + 9300)
})

test('Staff spell, mana, cost of a paid combat art and actual regeneration on a teammate', () => {
  const { p, s, g, send } = setup()
  Object.assign(p, { x: 0, z: -28, hp: 55, book: Object.keys(spells) })
  for (const k of Object.keys(spells.lifeflow.cost)) p.bag[k] = 9
  dress(p, 'blood', 'wand4')
  dress(p, 'focus', 'amulet4')
  const m = { x: 0, z: -30, type: 'wolf', id: 'w1', hp: 2000, max: 2000 }
  g.mobs = [m]
  for (const k of Object.keys(spells.fire.cost)) p.bag[k] = 9
  g.attackRoll = () => 0
  g.statusRoll = () => 1
  g.projectiles.launch = (caster, fx, target, motion, apply) => apply(target)
  const cost = spellMana(spells.fire, activeEnchants(p))
  p.a = Math.PI
  send({ op: 'cast', spell: 'fire', id: m.id })
  assert.equal(p.mp, 125 - cost)
  assert.ok(m.hp < 2000 && p.hp > 55)
  const q = g.create('B', 'Tilo')
  g.login('B', () => {})
  Object.assign(q, { x: p.x, z: p.z + 0.5, hp: 20 })
  p.team = q.team = 'T'
  dress(p, 'community', 'amulet4')
  send({ op: 'cast', spell: 'lifeflow', id: q.id })
  assert.equal(q.lifeflow.until, g.now + spells.lifeflow.duration * 1100)
  g.tick(0.05, g.now + 1001)
  assert.ok(q.hp > 21)
  dress(p, 'power', 'bracers4')
  dress(p, 'blood', 'sword4')
  p.sp = currentArt({ me: p }, 'N01').sp
  Object.assign(p.bag, arts.N01.cost)
  s.next = 0
  send({ op: 'art', art: 'N01', id: m.id })
  g.tick(0.01, g.now + arts.N01.windup + 20)
  assert.ok(p.sp < 1)
})

test('Admin can switch all 133 trial bonuses without generating goods, stacking or persisting them', () => {
  const { g, p, send } = setup()
  const w = workshop()
  const use = (stone) => send({ op: 'forge', action: 'trial', stone, revision: p.forgeRevision || 0 })
  use(ember)
  assert.equal(p.runeTrial, undefined)
  dress(p, 'frost', 'sword4')
  const bag = structuredClone(p.bag)
  const dust = p.runeDust
  testProfile(g, p, 100)
  assert.match(w.render(p), /Test-Runen/)
  w.click('trialOpen', '', p, send)
  assert.match(w.render(p), /glyph_ember_4/)
  w.click('trialTier', '0', p, send)
  assert.match(w.render(p), /glyph_ember_0/)
  w.click('trial', ember, p, send)
  assert.equal(runePower(p, 'frost'), 0)
  assert.ok(runePower(p, 'ember'))
  p.watchUntil = g.now + 2000
  use(frost)
  assert.ok(runePower(p, 'ember'))
  use(ember)
  assert.ok(runePower(p, 'frost'))
  use('__proto__')
  for (const r of Object.values(runeItems)) {
    use(r.id)
    assert.equal(activeStone(p, r.slot), r)
  }
  assert.equal(Object.keys(p.runeTrial).length, 5)
  assert.deepEqual(p.bag, bag)
  assert.equal(p.runeDust, dust)
  assert.equal(setup(structuredClone(g.db)).p.runeTrial, undefined)
  use('')
  assert.deepEqual(p.runeTrial, {})
  use(ember)
  endTest(g, p)
  assert.equal(p.runeTrial, undefined)
  assert.equal(activeStone(p, 0).id, stoneId('frost', 4))
  assert.deepEqual(p.bag, bag)
})
test('Existing Beta 50 and upgraded 75 choose once per slot, with exactly enough for real fees', () => {
  const old = setup()
  const rare = stoneId('ember', 2)
  assert.equal(socketPlan(old.p, smiths[0], 'beta', null, rare), undefined)
  assert.equal(betaStart(old.g, old.p, '50'), undefined)
  const { g, p, send, order, move } = setup(structuredClone(old.g.db))
  const w = workshop()
  for (const tier of [2, 3]) {
    if (tier === 3) assert.equal(betaStart(g, p, '75'), undefined)
    const shop = smiths[tier === 2 ? 1 : 0]
    move(shop)
    p.bag.gold = 0
    p.runeDust = 0
    assert.match(w.render(p), /Beta (50|75)/)
    const wrong = stoneId('ember', tier === 2 ? 3 : 2)
    assert.equal(socketPlan(p, smiths[0], 'beta', null, wrong), undefined)
    for (const [slot, item] of ['sword', 'armor', 'bracers', 'boots', 'amulet'].entries()) {
      const id = item + tier
      const stone = Object.values(runeItems).find((r) => r.slot === slot && r.tier === tier).id
      const req = order('beta', null, stone)
      send({ ...req, confirmed: false, shop: shop.id })
      assert.equal(p.bag[stone], undefined)
      if (tier === 3) {
        move(smiths[1])
        send({ ...req, shop: smiths[1].id })
        assert.equal(p.bag[stone], undefined)
        move(shop)
      }
      w.click('beta', stone, p, send)
      assert.match(w.render(p), /\+\d+ Gold/)
      w.click('accept', '', p, send)
      assert.equal(p.bag[stone], 1)
      assert.match(w.render(p), /Rune einsetzen/)
      send({ ...req, revision: p.forgeRevision, shop: shop.id })
      assert.equal(p.bag[stone], 1)
      assert.equal(socketPlan(p, shop, 'beta', null, stone), undefined)
      send({ ...order('insert', id, stone), shop: shop.id })
      assert.equal(p.bag[socketKey(id, stone)], 1)
      send({ ...order('extract', id, stone), shop: shop.id })
      assert.equal(p.bag[stone], 1)
      assert.equal(p.bag.gold, 0)
      assert.equal(p.runeDust, 0)
    }
    assert.doesNotMatch(w.render(p), /Beta (50|75)/)
    const reloaded = setup(structuredClone(g.db))
    assert.equal(socketPlan(reloaded.p, shop, 'beta', null, stoneId('frost', tier)), undefined)
  }
})

test('Werkstatt öffnet genau die gewählte Waffe und zeigt nur passende Einsetz- oder Entnahmeangebote', () => {
  const {p,g,move} = setup()
  const w = workshop()
  const id = dress(p,'ember','sword4')
  const other = dress(p,'frost','wand4')
  const stone = stoneId('frost',2)
  Object.assign(p.bag,{sword4:1,wand4:1,[stone]:1})
  assert.ok(characterSheet(p,g.now,{item:id}).includes('data-stone="'+id+'"'))
  w.click('pick',id,p)
  const html = w.render(p)
  assert.ok(html.includes('data-forge="extract" data-item="'+id+'"'))
  assert.ok(!html.includes('data-forge="extract" data-item="'+other+'"'))
  assert.doesNotMatch(html,/data-forge="insert"/)
  w.click('extract',id,p)
  assert.match(w.render(p),/Verbindlich bestätigen/)
  w.click('pick','sword4',p)
  w.click('pick',stone,p)
  assert.match(w.render(p),/data-forge="insert" data-item="sword4"/)
  assert.doesNotMatch(w.render(p),/data-forge="insert" data-item="wand4"|data-forge="extract"/)
  move({x:0,z:0})
  assert.match(w.render(p,true),/data-forge="insert" data-item="sword4" disabled/)
  w.click('slot','0',p)
  assert.ok(w.render(p).includes('data-forge="extract" data-item="'+other+'"'))
})
