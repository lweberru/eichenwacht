import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { fragmentDrop } from '../server/fragments.js'
import { visitSmith, runeOrder, runeQuarry } from '../server/agentRunes.js'
import { syncMyth, mythTick, mythDefense, mythStrike } from '../server/mythicCombat.js'
import { activeMyth, prepare, gear } from '../client/gear.js'
import { markTrader } from '../client/bossShop.js'
import { maxima } from '../client/progression.js'
import { myths, byBoss } from '../client/mythic.js'
import { runeItems, smiths, forgePlan, wordMatches } from '../client/runeLore.js'
import { socketKey } from '../client/runeSockets.js'
import { workshop } from '../client/runeWorkshop.js'
import { cycleRunes, updateRunes } from '../client/quality.js'
import { socketEffect } from '../client/runeEffects.js'
import { Group } from '../client/vendor/three.module.min.js'

function setup(db = { spawns: [] }) {
  const g = new Game(db, { martial: true, runecraft: true })
  const p = g.db.players.hero || g.create('hero', 'Enna')
  const out = []
  const s = g.login('hero', (msg) => out.push(msg))
  function go(where) {
    Object.assign(p, { x: where.x, z: where.z + 1 })
  }
  go(smiths[0])
  function send(msg) {
    g.now += 1000
    g.handle(s, msg)
  }
  return { g, p, s, out, go, send }
}
const ritual = (m) => ({
  op: 'forge',
  action: 'ritual',
  inputs: [m.base],
  output: m.id,
  confirmed: true,
  gold: 2500,
  dust: 500,
  shop: 'tharion',
  revision: 0,
})
const pieces = ['sword4', 'armor4', 'bracers4', 'boots4', 'amulet4']

test('Eight independent recipes, regular fusion cannot bypass the ritual, only legendary gear takes grade VI', () => {
  assert.equal(myths.length, 8)
  const { p } = setup()
  for (const m of myths) {
    const piece = pieces[runeItems[m.id].slot]
    const job = ritual(m)
    const quote = (shop = smiths[0], output = job.output) => forgePlan(p, shop, 'ritual', job.inputs, output)
    p.bag = { gold: 2500, [m.base]: 3, [m.id]: 3 }
    p.runeDust = 500
    p.fragments = { [m.boss]: 4 }
    assert.ok(!quote().affordable)
    p.fragments[m.boss]++
    assert.ok(quote().affordable)
    assert.ok(!quote(smiths[1]))
    assert.ok(!quote(smiths[0], m.base))
    assert.ok(!forgePlan(p, smiths[0], 'merge', Array(3).fill(m.base)))
    assert.ok(!forgePlan(p, smiths[0], 'grind', [m.id]))
    assert.ok(!forgePlan(p, smiths[0], 'reshape', Array(3).fill(m.id), m.id))
    assert.ok(!socketKey(piece.replace('4', '3'), m.id))
    assert.ok(socketKey(piece, m.id))
    p.lockedRunes = [m.base]
    assert.ok(!quote())
    p.lockedRunes = []
    const w = workshop()
    w.click('select', m.id, p)
    assert.doesNotMatch(w.render(p), /undefined|NaN/)
    w.click('select', m.base, p)
    assert.match(w.render(p), /data-forge="review"/)
  }
})

test('Bound fragments have separate pity per character and boss, full credit guarantees ninth kill, reload and reset', () => {
  const { g, p } = setup()
  const miss = () => 0.99
  for (let i = 0; i < 8; i++) assert.equal(fragmentDrop(p, 'bear', 1, miss), false)
  assert.ok(!fragmentDrop(p, 'bear', 0.5, miss))
  const q = setup(structuredClone(g.db)).p
  assert.ok(!fragmentDrop(q, 'dragon', 1, miss))
  assert.ok(!fragmentDrop({}, 'bear', 1, miss))
  assert.ok(fragmentDrop(q, 'bear', 1, miss))
  assert.equal(q.fragmentMisses.bear, 0)
  assert.equal(q.fragments.bear, 1)
  assert.equal(q.fragmentMisses.dragon, 1)
  assert.ok(fragmentDrop(q, 'dragon', 1, () => 0.249999))
  assert.ok(!fragmentDrop(q, 'dragon', 1, () => 0.25))
  assert.ok(!fragmentDrop(q, '__proto__', 1, () => 0))
  assert.ok(!Object.keys(q.bag).some((id) => /fragment/.test(id)))
})

test('Real boss reward grants independent personal fragments only on the boss channel', () => {
  const { g, p } = setup()
  const mob = { type: 'dragon', elite: 'boss', id: 'boss' }
  g.runeRoll = () => 0
  g.teams.contributions.finish = () => [{ p, weight: 1, items: {} }]
  g.teams.reward(mob, {}, 'champion')
  assert.equal(p.fragments, undefined)
  g.teams.reward(mob, {}, 'boss')
  assert.equal(p.fragments.dragon, 1)
})

test('Taron, Tharion, quoted ritual, resubmission, persistence and extraction use the real server', () => {
  const { g, p, send, go, out } = setup()
  const m = byBoss.get('dragon')
  p.bossMarks = 10
  p.fragments = { dragon: 4 }
  const buy = { op: 'redeemMarks', fragment: 'dragon', balance: 10 }
  send(buy)
  assert.equal(p.bossMarks, 10)
  go(markTrader)
  send({ ...buy, fragment: '__proto__' })
  send({ ...buy, balance: 11 })
  assert.equal(p.bossMarks, 10)
  send(buy)
  send(buy)
  assert.equal(p.bossMarks, 0)
  assert.equal(p.fragments.dragon, 5)
  p.bag = { gold: 4000, sword4: 1, [m.base]: 1 }
  p.skills.inscription = 0
  p.runeDust = 800
  const job = ritual(m)
  send(job)
  go(smiths[0])
  for (const bad of [
    { confirmed: false },
    { gold: 0 },
    { dust: 0 },
    { revision: 1 },
    { inputs: [] },
    { output: byBoss.get('bear').id },
  ])
    send({ ...job, ...bad })
  assert.equal(p.bag.gold, 4000)
  assert.equal(out.filter((m) => m.fusion).length, 0)
  const w = workshop()
  w.click('select', m.base, p)
  w.click('review', '', p)
  assert.ok(w.render(p).includes('data-forge="commit"'))
  w.click('commit', '', p, send)
  send(job)
  assert.equal(out.filter((m) => m.fusion).length, 1)
  assert.equal(p.fragments.dragon, 0)
  assert.equal(p.bag[m.id], 1)
  assert.equal(p.bag[m.base], undefined)
  const insert = { ...job, item: 'sword4', action: 'insert', revision: 1, stone: m.id, gold: 1000, dust: 200 }
  send(insert)
  const next = setup(structuredClone(g.db))
  assert.equal(next.p.bag[socketKey('sword4', m.id)], 1)
  assert.equal(next.p.fragments.dragon, 0)
  next.send({ ...insert, action: 'extract', revision: 2, gold: 500, dust: 100 })
  assert.equal(next.p.bag.sword4, 1)
  assert.equal(next.p.bag[m.id], 1)
  assert.equal(next.p.bag.gold, 0)
  assert.equal(next.p.runeDust, 0)
})

function combat(boss) {
  const { g, p } = setup()
  Object.assign(p, { x: 0, z: -27, hp: 100 })
  g.attackRoll = () => 0.99
  const m = { x: 0, z: -28, type: 'wolf', hp: 300, max: 300, id: 'm' }
  const q = { ...m, x: 1, id: 'q' }
  g.mobs = [m, q]
  const wear = (id) => {
    const r = runeItems[byBoss.get(id).id]
    p.runeTrial ??= {}
    p.runeTrial[r.slot] = r.id
    syncMyth(p)
  }
  wear(boss)
  const hit = () => g.hit(p, m, 40, false, false, false, 'blade', p.runeTrial[0], { crit: true })
  return { g, p, m, q, hit, wear }
}

test('Mythic fire and frost affect only nearby allowed monsters, never recurse, shatter or apply dummy procs', () => {
  for (const key of ['dragon', 'drake']) {
    const { g, p, m, q, hit } = combat(key)
    const pet = { ...q, id: 'pet', pet: true }
    const far = { ...q, id: 'far', x: 10 }
    const spared = { ...q, id: 'spared', tameGrace: new WeakMap([[p, g.now + 12000]]) }
    g.mobs.push(pet, far, spared)
    g.hit(p, m, 5, false, false, true)
    assert.equal(p.mythReady, undefined)
    hit()
    hit()
    assert.equal(spared.hp, 300)
    assert.ok(!spared.slow)
    assert.equal(pet.hp, 300)
    assert.equal(far.hp, 300)
    assert.ok(!pet.slow && !far.slow)
    if (key === 'dragon') assert.equal(q.hp, 292)
    else {
      assert.equal(q.hp, 300)
      assert.ok(q.slow > g.now)
      assert.equal(g.fields.active.length, 1)
      assert.equal(g.fields.iceOverlap(p).length, 0)
      q.elite = 'boss'
      delete q.slow
      g.now += 500
      g.fields.tick()
      assert.ok(!q.slow)
      g.now += 2500
      g.fields.tick()
      assert.equal(g.fields.active.length, 0)
    }
  }
})

test('Low-health hit, single boss power and gear swap with persistent cooldown', () => {
  const { p, m, hit, wear } = combat('bear')
  p.hp = 10
  hit()
  assert.equal(m.hp, 250)
  hit()
  assert.equal(m.hp, 210)
  wear('dragon')
  assert.equal(activeMyth(p).boss, 'dragon')
  delete p.runeTrial[0]
  syncMyth(p)
  hit()
  assert.equal(m.hp, 170)
})

test('Oak recovery, oath after heavy hit, stationary protection, veil on stealth exit and cooldown', () => {
  for (const key of ['treant', 'troll', 'golem', 'wyrm']) {
    const { g, p, m } = combat(key)
    const defend = (d) => mythDefense(g, p, d, m)
    if (key === 'treant') {
      p.hp = maxima(p).hp * 0.3
      g.receive(p, 2, m)
      const hp = p.hp
      assert.equal(defend(100), 85)
      for (let i = 0; i < 5; i++) {
        g.now += 1000
        mythTick(g, p)
      }
      assert.ok(p.hp > hp)
      assert.equal(defend(100), 100)
    } else if (key === 'troll') {
      p.hp = maxima(p).hp
      const amount = Math.ceil(p.hp * 0.2)
      assert.equal(defend(amount), amount)
      assert.equal(defend(10), 8)
      g.now += 5000
      assert.equal(defend(amount), amount)
      assert.equal(defend(10), 10)
    } else if (key === 'golem') {
      p.lastHit = g.now
      mythTick(g, p)
      g.now += 5000
      mythTick(g, p)
      assert.equal(defend(100), 90)
      p.x += 0.1
      mythTick(g, p)
      assert.equal(defend(100), 100)
    } else {
      p.hidden = g.now + 500
      mythTick(g, p)
      g.now += 501
      mythTick(g, p)
      assert.equal(defend(100), 82)
      assert.equal(mythDefense(g, p, 100, { name: 'PvP' }), 91)
    }
  }
})

test('Call of the Horde gives stamina to a nearby teammate only on a critical hit', () => {
  const { p, g, m } = combat('orcChief')
  const q = g.create('friend', 'Fiona')
  g.login('friend', () => {})
  Object.assign(q, { x: p.x, z: p.z, sp: 1 })
  g.teams.groups.red = [q.id, p.id]
  q.team = p.team = 'red'
  const strike = (crit) => mythStrike(g, p, m, 1, undefined, { crit })
  strike(false)
  assert.equal(q.sp, 1)
  strike(true)
  strike(true)
  assert.equal(q.sp, 7)
  q.x += 12
  g.now += 11000
  strike(true)
  assert.equal(q.sp, 7)
})

test('An AI character pays the same bill at the workshop, respects locks, danger and food reserve', () => {
  const { g, p, s } = setup()
  p.automated = true
  p.bag = { gold: 100, sword: 1, glyph_ember_0: 1 }
  p.weapon = 'blade'
  assert.ok(prepare(p, gear.sword))
  p.runeDust = 10
  p.lockedRunes = ['glyph_ember_0']
  assert.equal(runeOrder(p, smiths[0]), undefined)
  p.lockedRunes = []
  p.bag.gold = 55
  assert.equal(runeOrder(p, smiths[0]), undefined)
  p.bag.gold = 100
  const r = { s }
  p.watchUntil = g.now + 1000
  assert.ok(!visitSmith(g, r, () => true))
  g.now += 2000
  assert.ok(visitSmith(g, r, () => true))
  assert.equal(p.bag.gold, 90)
  assert.equal(p.runeDust, 8)
  assert.equal(p.equipment.melee, 'sword~glyph_ember_0')
})

test('Mythic meshes, manual preview and automatic, low, hidden and high settings are independent', () => {
  for (const m of myths) {
    const r = runeItems[m.id]
    const fx = socketEffect(new Group(), r.id, r.slot)
    fx.show(0.5)
    const near = fx.mesh.geometry
    assert.ok(near.index.count / 3 <= 512)
    for (const a of Object.values(near.attributes)) assert.ok(a.array.every(Number.isFinite))
    cycleRunes()
    updateRunes(fx, 0, 1, false)
    assert.equal(fx.mesh.geometry.index.count, 78)
    cycleRunes()
    updateRunes(fx, 0, 1, false)
    assert.ok(!fx.mesh.visible)
    fx.show(0.5)
    assert.ok(fx.mesh.visible)
    cycleRunes()
    updateRunes(fx, 0, 1, true)
    assert.equal(fx.mesh.geometry, near)
    cycleRunes()
  }
  assert.ok(wordMatches(['glyph_iron_5', 'glyph_power_4', 'glyph_freedom_4']).some((w) => w.tier === 4))
})

import { runeWords } from '../client/runeWords.js'
function runeHunter() {
  const { g, p, s } = setup()
  p.automated = true
  p.weapon = 'blade'
  p.bag = { gold: 500, glyph_frost_2: 1, glyph_ember_3: 1, glyph_precision_2: 1, glyph_wind_1: 3 }
  for (const k of ['blade', 'armoring', 'resist', 'tactics']) p.skills[k] = 100
  for (const id of ['sword4','bracers4','boots4']) {
    p.bag[id] = 1
    assert.ok(prepare(p, gear[id]))
  }
  p.runeDust = 100
  return { g, p, r: { s, profile: {} } }
}
test('KI plant Winterjäger, kombiniert drei Runen und bezahlt alle vier Werkstattschritte', () => {
  const { g, p, r } = runeHunter()
  for (let i = 0; i < 4; i++) {
    g.now += 2000
    assert.ok(visitSmith(g, r, () => true))
    if (i < 3) assert.equal(r.profile.wordGoal, 'winter')
  }
  assert.equal(runeWords(p).active?.id, 'winter')
  assert.equal(r.profile.lastWord, 'winter')
  assert.ok(!r.profile.wordGoal)
  assert.equal(p.bag.glyph_ember_3, 1)
  assert.ok(!p.bag.glyph_wind_1)
  assert.equal(p.bag.gold, 200)
  assert.equal(p.runeDust, 40)
})
test('KI reserviert den letzten Platz, wahrt die Sperre und gibt keine Essensreserve aus', () => {
  const { g, p, r } = runeHunter()
  p.lockedRunes = ['glyph_wind_1']
  p.bag.glyph_shadow_2 = 1
  const order = runeOrder(p, smiths[0], r.profile)
  assert.equal(order.stone, 'glyph_frost_2')
  assert.equal(r.profile.wordGoal, 'winter')
  assert.equal(r.profile.missingRune, 'wind')
  assert.ok(runeQuarry(g,p,r.profile,{x:p.x,z:p.z+1,type:'harpy'}))
  assert.ok(!runeQuarry(g,p,r.profile,{x:p.x,z:p.z+100,type:'harpy'}))
  p.bag.gold = 124
  assert.ok(!runeOrder(p, smiths[0], r.profile))
})
